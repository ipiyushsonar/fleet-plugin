#!/usr/bin/env node
// Check a guide.json against the diff it describes, then build the tour page.
// Usage: node guide.mjs --guide guide.json --out guide.html --range <base>...<head> [--repo <dir>]
// Exit code 0 = page written (warnings say what was dropped or added), 1 = guide.json or the range is wrong, 2 = usage.
// The range and coverage checks are adapted from T3 Code (MIT, see LICENSE beside this file).
import { readFileSync, writeFileSync, realpathSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const MAX_EXCERPT = 25;     // lines in one excerpt
const MAX_ROWS = 60;        // rows it may show, counting the other side's lines that fall in between
const MAX_WHOLE = 1500;     // lines shown when a whole file is opened, so a lockfile can't swamp the page
const MAX_STOPS = 8;
export const ATTENTION = {
  tradeoff: 'A tradeoff to weigh', contract: 'A contract to check', product: 'A product call',
  risk: 'A risk to judge', accessibility: 'An accessibility call',
};

/* ---------- diff ---------- */

/** Splits a patch into one list of rows per `diff --git` section, in git's order. */
export function parsePatch(patch) {
  const sections = [];
  let section = null, oldLeft = 0, newLeft = 0, o = 0, n = 0;
  for (const raw of patch.split('\n')) {
    // git's note about the row above, as in "\ No newline at end of file"
    if (raw[0] === '\\' && section?.rows.length) { section.rows.at(-1).noEol = true; continue; }
    // Inside a hunk, "diff --git" or "--- " can only be source text, so count lines instead of matching headers.
    if (section && (oldLeft > 0 || newLeft > 0)) {
      const cr = raw.endsWith('\r'), text = raw.slice(1, cr ? -1 : undefined), hunk = section.hunks;
      if (raw[0] === '+') { section.rows.push({ kind: 'add', o: null, n: n++, text, hunk, cr }); newLeft--; }
      else if (raw[0] === '-') { section.rows.push({ kind: 'del', o: o++, n: null, text, hunk, cr }); oldLeft--; }
      else { section.rows.push({ kind: 'ctx', o: o++, n: n++, text, hunk, cr }); oldLeft--; newLeft--; }
      continue;
    }
    if (raw.startsWith('diff --git ')) { sections.push(section = { rows: [], hunks: 0, binary: false, mode: [] }); continue; }
    if (!section) continue;
    const h = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/.exec(raw);
    if (h) { o = +h[1]; oldLeft = h[2] === undefined ? 1 : +h[2]; n = +h[3]; newLeft = h[4] === undefined ? 1 : +h[4]; section.hunks++; }
    else if (raw.startsWith('Binary files ')) section.binary = true;
    else if (/^(old|new) mode /.test(raw)) section.mode.push(raw.slice(9).trim());
  }
  return sections;
}

/** Pairs `git diff --name-status -z` with the patch sections, so no path is ever read from a quoted header. */
export function changedFiles(nameStatus, patch) {
  const sections = parsePatch(patch), fields = nameStatus.split('\0').filter(Boolean), files = [];
  let at = 0;
  for (let i = 0; i < fields.length;) {
    const status = fields[i++][0], from = fields[i++], path = 'RC'.includes(status) ? fields[i++] : from;
    // A type change (file to symlink) is one entry here but a delete plus a create in the patch.
    const parts = sections.slice(at, at += status === 'T' ? 2 : 1), rows = [];
    for (const [k, p] of parts.entries()) rows.push(...p.rows.map(r => ({ ...r, hunk: `${k}.${r.hunk}` })));
    // Line endings only matter where the change mixes them; a file that is CRLF throughout needs no marks.
    const changed = rows.filter(r => r.kind !== 'ctx'), mixed = changed.some(r => r.cr) && changed.some(r => !r.cr);
    for (const r of rows) r.cr = mixed && r.cr;
    files.push({
      path, from: from === path ? null : from, status, rows, binary: parts.some(p => p.binary), mode: parts[0]?.mode.join(' to ') || null,
      adds: rows.filter(r => r.kind === 'add').length, dels: rows.filter(r => r.kind === 'del').length,
    });
  }
  if (at !== sections.length) throw new Error(`git listed ${files.length} files but the patch has ${sections.length} sections`);
  return files;
}

/* ---------- guide.json ---------- */

const str = v => typeof v === 'string' && v.trim() !== '';
const line = v => Number.isInteger(v) && v > 0;
const text = v => v === undefined || typeof v === 'string';

/** Problems the agent has to fix itself: wrong or missing fields. */
export function shapeErrors(guide) {
  const errors = [], need = (ok, msg) => { if (!ok) errors.push(msg); };
  need(str(guide?.title), 'title: missing');
  need(str(guide?.why), 'why: missing; say in one to three sentences what problem the change solves');
  need(guide?.url === undefined || /^https?:\/\//.test(guide.url), 'url: must start with http:// or https://');
  need(text(guide?.author), 'author: must be text');
  need(Array.isArray(guide?.stops) && guide.stops.length > 0, 'stops: needs at least one');
  for (const [i, s] of (Array.isArray(guide?.stops) ? guide.stops : []).entries()) {
    const at = `stops[${i}]`, list = k => (Array.isArray(s?.[k]) ? s[k] : []);
    need(str(s?.title), `${at}.title: missing`);
    need(str(s?.summary), `${at}.summary: missing`);
    need(s?.attention == null || (Object.hasOwn(ATTENTION, s.attention.kind) && str(s.attention.note)), `${at}.attention: null, or {kind, note} with kind one of ${Object.keys(ATTENTION).join(', ')}`);
    for (const k of ['excerpts', 'files', 'notes', 'questions']) need(s?.[k] === undefined || Array.isArray(s[k]), `${at}.${k}: must be a list`);
    for (const [j, e] of list('excerpts').entries()) need(str(e?.path) && ['new', 'old'].includes(e.side) && line(e.start) && line(e.end) && text(e.caption), `${at}.excerpts[${j}]: needs path, side "new" or "old", start and end lines, and a text caption if any`);
    for (const [j, f] of list('files').entries()) need(str(f?.path) && text(f.note), `${at}.files[${j}]: needs path, and a text note if any`);
    for (const [j, n] of list('notes').entries()) need(str(n?.path) && line(n.line) && str(n.title) && text(n.body), `${at}.notes[${j}]: needs path, line and title, and a text body if any`);
    for (const [j, q] of list('questions').entries()) need(str(q?.question) && str(q.answer), `${at}.questions[${j}]: needs question and answer`);
  }
  return errors;
}

/** The diff rows an excerpt covers, or the reason it can't be shown. */
export function excerptRows(file, { side, start, end }) {
  const at = side === 'new' ? 'n' : 'o', inRange = r => r[at] !== null && r[at] >= start && r[at] <= end;
  let first = file.rows.findIndex(inRange);
  if (first === -1) return { rows: [], problem: 'is outside the diff' };
  const last = file.rows.findLastIndex(inRange);
  // Show what the first added line replaced, unless that is a whole block of its own.
  if (side === 'new' && file.rows[first].kind === 'add') {
    let from = first;
    while (from > 0 && file.rows[from - 1].kind === 'del' && file.rows[from - 1].hunk === file.rows[first].hunk) from--;
    if (first - from <= MAX_EXCERPT) first = from;
  }
  const rows = file.rows.slice(first, last + 1);
  return rows.some(r => r.kind !== 'ctx') ? { rows, problem: null } : { rows: [], problem: 'covers only unchanged lines' };
}

/** Fits the guide to the diff: every excerpt and note lands on real lines, and every changed file has one place. */
export function fitGuide(guide, files) {
  // A renamed file also answers to its old name, which is the natural one for an "old" excerpt.
  const warnings = [], byPath = new Map([...files.filter(f => f.from).map(f => [f.from, f]), ...files.map(f => [f.path, f])]);
  if (guide.stops.length > MAX_STOPS) warnings.push(`${guide.stops.length} stops; ${MAX_STOPS} is the most a reader will finish`);

  const calls = guide.stops.filter(s => s.attention).length;
  if (guide.stops.length > 2 && calls > guide.stops.length / 2) warnings.push(`${calls} of ${guide.stops.length} stops ask for attention; keep it for the few real decisions`);

  const stops = guide.stops.map((s, i) => {
    const warn = msg => warnings.push(`stop ${i + 1}: ${msg}`), excerpts = [];
    for (const e of s.excerpts ?? []) {
      const file = byPath.get(e.path), start = Math.min(e.start, e.end);
      let end = Math.max(e.start, e.end);
      const name = `excerpt ${e.path}:${start}-${end} (${e.side})`;
      if (!file) { warn(`dropped ${name}: the file is not in the diff`); continue; }
      if (end - start >= MAX_EXCERPT) { end = start + MAX_EXCERPT - 1; warn(`cut ${name} to ${MAX_EXCERPT} lines`); }
      const { rows, problem } = excerptRows(file, { side: e.side, start, end });
      if (problem) { warn(`dropped ${name}: it ${problem}`); continue; }
      if (rows.length > MAX_ROWS) warn(`cut ${name}: it spans ${rows.length} rows of the diff, so only the first ${MAX_ROWS} show`);
      excerpts.push({ path: file.path, side: e.side, start, end, caption: e.caption ?? '', rows: rows.slice(0, MAX_ROWS), notes: [] });
    }
    for (const n of s.notes ?? []) {
      // The line has to be in the rows shown, not just in the range, which can span a gap between hunks.
      const home = excerpts.find(e => e.path === byPath.get(n.path)?.path && e.start <= n.line && n.line <= e.end && e.rows.some(r => (e.side === 'new' ? r.n : r.o) === n.line));
      if (home) home.notes.push({ line: n.line, title: n.title, body: n.body ?? '' });
      else warn(`dropped note "${n.title}": ${n.path}:${n.line} is not inside one of this stop's excerpts`);
    }
    // Lettered in reading order, whatever order guide.json lists them in.
    let letter = 0;
    for (const e of excerpts) for (const n of e.notes.sort((a, b) => a.line - b.line)) n.mark = String.fromCharCode(65 + (letter++ % 26));
    return { title: s.title, summary: s.summary, attention: s.attention ?? null, excerpts, files: [], questions: s.questions ?? [], lines: 0 };
  });

  const excerpted = new Set(stops.flatMap(s => s.excerpts.map(e => e.path))), listed = new Set();
  guide.stops.forEach((s, i) => {
    for (const f of s.files ?? []) {
      const path = byPath.get(f.path)?.path;
      if (!path) warnings.push(`stop ${i + 1}: dropped file ${f.path}: it is not in the diff`);
      else if (excerpted.has(path) || listed.has(path)) warnings.push(`stop ${i + 1}: dropped file ${path}: another excerpt or files entry already shows it`);
      else { listed.add(path); stops[i].files.push({ path, note: f.note ?? '' }); }
    }
  });
  stops.forEach((s, i) => { if (!s.excerpts.length && !s.files.length) warnings.push(`stop ${i + 1}: shows no code; give it an excerpt or a file, and put background in why`); });
  const missed = files.filter(f => !excerpted.has(f.path) && !listed.has(f.path));
  if (missed.length) {
    warnings.push(`no stop covers ${missed.map(f => f.path).join(', ')}; added an "Other files" stop`);
    stops.push({ title: 'Other files', summary: 'Changed files the tour does not explain.', attention: null, excerpts: [], files: missed.map(f => ({ path: f.path, note: '' })), questions: [], lines: 0 });
  }

  // A file's changed lines count once, at the first stop that shows it, so the map adds up to the whole diff.
  const counted = new Set();
  for (const s of stops) for (const { path } of [...s.excerpts, ...s.files]) {
    if (counted.has(path)) continue;
    counted.add(path);
    const f = byPath.get(path);
    s.lines += f.adds + f.dels;
  }
  return { stops, warnings };
}

/* ---------- page ---------- */

// Characters that reorder the text around them could make code read as something it isn't, so they are spelled out.
const esc = s => String(s).replace(/[\u202a-\u202e\u2066-\u2069]/g, c => `[U+${c.codePointAt(0).toString(16).toUpperCase()}]`).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** Escaped text; `backticks` become code and a blank line starts a new paragraph. */
const inline = s => esc(s).replace(/`([^`\n]+)`/g, (_, c) => `<code${c.length > 20 ? ' class="long"' : ''}>${c}</code>`);
const prose = s => s.trim().split(/\n\s*\n/).map(p => `<p>${inline(p)}</p>`).join('');
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const stat = f => `<span class="stat-lines">${f.binary ? 'binary' : `<span class="safe">+${f.adds}</span> <span class="blocking">-${f.dels}</span>`}${f.mode ? ` mode ${esc(f.mode)}` : ''}</span>`;

/** `comment` gives each line number a button; only excerpts get them. */
function table(rows, { path, notes = [], side = 'new', comment = false } = {}) {
  let hunk = rows[0]?.hunk;
  const body = rows.map(r => {
    // hunk is "<section>.<hunk>"; a second section means the file changed type.
    const why = r.hunk.split('.')[0] === hunk?.split('.')[0] ? 'unchanged lines not shown' : 'the file changed type here';
    const gap = r.hunk === hunk ? '' : `<tr class="diff-hunk"><td class="diff-ln"></td><td class="diff-ln"></td><td class="diff-code">${why}</td></tr>`;
    hunk = r.hunk;
    const rowSide = r.kind === 'del' ? 'old' : 'new', no = r.kind === 'del' ? r.o : r.n;
    const button = `<button type="button" class="ln" tabindex="-1" data-path="${esc(path)}" data-side="${rowSide}" data-line="${no}" aria-label="Comment on ${rowSide === 'old' ? 'removed ' : ''}line ${no}">${no}</button>`;
    const cell = v => (v === null ? '' : comment && v === no ? button : v);
    const marks = notes.filter(n => n.line === (side === 'new' ? r.n : r.o)).map(n => ` <span class="mk" title="${esc(n.title)}">${n.mark}</span>`).join('');
    const eol = r.kind === 'ctx' ? '' : `${r.cr ? '<span class="eol">CR</span>' : ''}${r.noEol ? '<span class="eol">no newline at end of file</span>' : ''}`;
    // The number that isn't commentable stays plain, so a context row has one button, not two.
    return `${gap}<tr class="diff-${r.kind}"><td class="diff-ln">${r.kind === 'del' ? cell(r.o) : r.o ?? ''}</td><td class="diff-ln">${r.kind === 'del' ? '' : cell(r.n)}</td><td class="diff-code">${esc(r.text)}${eol}${marks}</td></tr>`;
  });
  return `<div class="diff-wrap"><table class="diff-table"><tbody>${body.join('')}</tbody></table></div>`;
}

function wholeFile(f) {
  const moved = f.from ? `<p class="meta">Renamed from <code class="long">${esc(f.from)}</code></p>` : '';
  if (f.binary) return `${moved}<p class="meta">Binary file, no text diff.</p>`;
  if (!f.rows.length) return `${moved}<p class="meta">No line changes.</p>`;
  const cut = f.rows.length > MAX_WHOLE ? `<p class="meta">Showing the first ${MAX_WHOLE} of ${f.rows.length} lines.</p>` : '';
  return `${moved}${table(f.rows.slice(0, MAX_WHOLE), { path: f.path })}${cut}`;
}

export function buildPage(guide, fitted, files, { range, head, template, css }) {
  const { stops } = fitted, byPath = new Map(files.map(f => [f.path, f])), id = new Map(files.map((f, i) => [f.path, i]));
  const total = stops.reduce((n, s) => n + s.lines, 0);
  const summary = s => `${plural(new Set([...s.excerpts, ...s.files].map(x => x.path)).size, 'file')}, ${plural(s.lines, 'changed line')}`;

  const map = stops.map((s, i) => `<button type="button" class="seg" data-go="${i}" data-lines="${s.lines}" style="flex-grow:${Math.max(s.lines, 1)}" aria-label="Go to stop ${i + 1}: ${esc(s.title)}, ${summary(s)}" title="${esc(s.title)}">${i + 1}</button>`).join('');
  const rail = stops.map((s, i) => `<li><button type="button" class="hop" data-go="${i}"><span class="no">${i + 1}</span><span class="what">${inline(s.title)}<span class="meta">${summary(s)}</span>${s.attention ? '<span class="judge">Needs your call</span>' : ''}</span></button></li>`).join('');

  const body = stops.map((s, i) => {
    const excerpts = s.excerpts.map(e => {
      const f = byPath.get(e.path), { notes } = e;
      return `<div class="ex">
  <div class="ex-head"><code class="long">${esc(e.path)}</code>${stat(f)}<button type="button" class="small whole" data-file="${id.get(e.path)}" aria-pressed="false">Show whole file diff</button></div>
  ${e.caption.trim() ? `<p class="cap">${inline(e.caption)}</p>` : ''}
  <div class="cut">${table(e.rows, { path: e.path, notes, side: e.side, comment: true })}</div>
  ${notes.length ? `<ol class="notes">${notes.map(n => `<li><span class="mk">${n.mark}</span><div><strong>${inline(n.title)}</strong>${n.body.trim() ? prose(n.body) : ''}</div></li>`).join('')}</ol>` : ''}
</div>`;
    }).join('');
    // With no excerpt to look at, the first file is open.
    const rest = s.files.length ? `<h3>${s.excerpts.length ? 'Also in this stop' : 'Files in this stop'}</h3>${s.files.map((f, j) => `<details class="file"${!s.excerpts.length && j === 0 ? ' open' : ''}><summary><code class="long">${esc(f.path)}</code>${stat(byPath.get(f.path))}${f.note.trim() ? `<span class="why">${inline(f.note)}</span>` : ''}</summary><div class="body">${wholeFile(byPath.get(f.path))}</div></details>`).join('')}` : '';
    const questions = s.questions.length ? `<h3>Questions you may have</h3>${s.questions.map(q => `<details class="ask"><summary>${inline(q.question)}</summary><div class="body">${prose(q.answer)}<button type="button" class="small follow" data-stop="${i + 1}" data-title="${esc(s.title)}" data-question="${esc(q.question)}">Copy as a follow-up for the agent</button></div></details>`).join('')}` : '';
    const next = stops[i + 1];
    return `<article class="stop" id="stop-${i + 1}" tabindex="-1">
<p class="meta">Stop ${i + 1} of ${stops.length}</p>
<h2>${inline(s.title)}</h2>
${prose(s.summary)}
${s.attention ? `<div class="note"><strong>${ATTENTION[s.attention.kind]}</strong>${prose(s.attention.note)}</div>` : ''}
${excerpts}${rest}${questions}
${next ? `<p class="onward"><button type="button" class="primary" data-go="${i + 1}">Next: ${inline(next.title)}</button></p>` : ''}
</article>`;
  }).join('\n');

  const templates = [...new Set(stops.flatMap(s => s.excerpts.map(e => e.path)))].map(p => `<template id="file-${id.get(p)}">${wholeFile(byPath.get(p))}</template>`).join('');
  const adds = files.reduce((n, f) => n + f.adds, 0), dels = files.reduce((n, f) => n + f.dels, 0);
  const slots = {
    CSS: css, TITLE: esc(guide.title), HEADSHA: esc(head), WHY: prose(guide.why), MAP: map, RAIL: rail, STOPS: body, SOLO: stops.length === 1 ? ' solo' : '', FILES: templates, TOTAL: String(total),
    META: [guide.url ? `<a href="${esc(guide.url)}">Open the PR</a>` : '', guide.author ? `by ${esc(guide.author)}` : '', `<code class="long">${esc(range)}</code>`, plural(files.length, 'file'), `<span class="safe">+${adds}</span> <span class="blocking">-${dels}</span>`, `written for commit <code>${esc(head.slice(0, 8))}</code>`].filter(Boolean).join(' <span aria-hidden="true">/</span> '),
  };
  // One pass over the template, so a slot name inside a diff is left alone.
  return template.replace(/\{\{([A-Z]+)\}\}/g, (all, k) => (Object.hasOwn(slots, k) ? slots[k] : all));
}

/* ---------- command line ---------- */

function main(argv) {
  const fail = lines => { for (const l of [lines].flat()) console.error(`error: ${l}`); return 1; };
  const args = {};
  for (let i = 0; i < argv.length; i += 2) if (argv[i].startsWith('--')) args[argv[i].slice(2)] = argv[i + 1];
  if (!args.guide || !args.out || !args.range) {
    console.error('usage: node guide.mjs --guide guide.json --out guide.html --range <base>...<head> [--repo <dir>]');
    return 2;
  }
  const refs = args.range.split('...');
  if (refs.length !== 2 || refs.some(r => !r || r.startsWith('-'))) return fail(`--range must be <base>...<head>, got "${args.range}"`);
  const git = (...a) => execFileSync('git', a, { cwd: args.repo || process.cwd(), encoding: 'utf8', stdio: 'pipe', maxBuffer: 256 * 1024 * 1024 });

  let guide;
  try { guide = JSON.parse(readFileSync(args.guide, 'utf8')); } catch (e) { return fail(`${args.guide}: ${e.message}`); }
  const errors = shapeErrors(guide);
  if (errors.length) return fail(errors);

  // Settings of the user's own that would change the patch are switched off.
  const diff = (...a) => git('-c', 'core.quotePath=false', 'diff', '--no-relative', '--no-color', '--no-ext-diff', '--no-textconv', '--ignore-submodules=none', '--submodule=short', '-M', '--unified=3', '--inter-hunk-context=0', ...a, args.range, '--');
  let head, files;
  try {
    head = git('rev-parse', '--verify', `${refs[1]}^{commit}`).trim();
    files = changedFiles(diff('--name-status', '-z'), diff('--patch'));
  } catch (e) { return fail((e.stderr || e.message).trim()); }
  if (!files.length) return fail(`${args.range} is empty. If a merge commit landed the PR, use <merge commit>^1...<head>`);

  const fitted = fitGuide(guide, files), here = dirname(fileURLToPath(import.meta.url));
  const page = buildPage(guide, fitted, files, {
    range: args.range, head,
    template: readFileSync(join(here, 'page.html'), 'utf8'), css: readFileSync(join(here, '..', 'html', 'diff.css'), 'utf8'),
  });
  try { writeFileSync(args.out, page); } catch (e) { return fail(e.message); }
  for (const w of fitted.warnings) console.log(`warning: ${w}`);
  console.log(`wrote ${args.out}: ${fitted.stops.length} stops, ${files.length} files, ${fitted.warnings.length} warnings`);
  return 0;
}

// realpath, because the skill folder is usually reached through a link.
if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));
