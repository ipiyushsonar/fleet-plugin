#!/usr/bin/env node
// Check an HTML artifact: interactive visuals, static rules, overflow, dark theme. A page that declares a page type follows the house
// design, so its lead element and structure (DESIGN.md §17) are checked too. A page without one has a design of its own.
// Usage: node check.mjs <file.html> [--out <dir>] [--no-shots]
// Exit code 0 = pass, 1 = failures found, 2 = usage or browser error.
import { readFileSync, writeFileSync, mkdirSync, existsSync, mkdtempSync } from 'node:fs';
import { resolve, join, basename, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { findBrowser, headless } from './headless-browser.mjs';

const args = process.argv.slice(2);
const file = args.find(a => !a.startsWith('--'));
if (!file || !existsSync(file)) { console.error('usage: node check.mjs <file.html> [--out <dir>] [--no-shots]'); process.exit(2); }
const outDir = args.includes('--out') ? resolve(args[args.indexOf('--out') + 1]) : null;
const shots = !args.includes('--no-shots');

const browser = findBrowser();
if (!browser) { console.error('No Edge or Chrome found; set BROWSER to its path.'); process.exit(2); }

const src = readFileSync(file, 'utf8');
const failures = [], warnings = [], notes = [];

// Page types (DESIGN.md §17): the lead element that must open the page, whether tabs belong, and the fewest interactive visuals (§14.11).
// Stat strips are optional on every type; check only warns on a 1–2 tile strip.
const TYPES = {
  exploration:     { lead: '.options, .board',                    tabs: false, visuals: 3 },
  plan:            { lead: '.milestones, .timeline',              tabs: true, visuals: 4 },
  review:          { lead: '.findings, .diff, .diff-wrap',        tabs: false, visuals: 1 },
  'pr-writeup':    { lead: '.before-after, .diff, .diff-wrap',    tabs: false, visuals: 2 },
  explainer:       { lead: 'figure svg, .diagram svg, .demo',     tabs: false, visuals: 3 },
  incident:        { lead: '.timeline',                           tabs: false, visuals: 3 },
  status:          { lead: '.stats, .blockers',                   tabs: false, visuals: 3 },
  audit:           { lead: '.board, .matrix, .tbl, table',        tabs: true, visuals: 4 },
  'design-system': { lead: '.swatch, .specimen, .token',          tabs: true, visuals: 0 },
  prototype:       { lead: '.controls input, .controls button',   tabs: false, visuals: 1 },
  diagram:         { lead: 'figure svg',                          tabs: false, visuals: 1 },
  editor:          { lead: '.controls, [draggable="true"], .editor', tabs: false, visuals: 1 },
  deck:            { lead: '.slide',                              tabs: false, visuals: 2 },
};
const pageType = (src.match(/<meta[^>]+name=["']page-type["'][^>]+content=["']([^"']+)/i) || src.match(/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']page-type["']/i) || [])[1];
const type = TYPES[pageType];
if (!pageType) notes.push('no page type: own design, so the house structure is not checked');
else if (!type) failures.push(`unknown page-type "${pageType}"; use one of: ${Object.keys(TYPES).join(', ')}`);

// Static rules (§14, §20).
const scriptSrc = [...src.matchAll(/<script[^>]+src=["']([^"']+)/gi)].map(m => m[1]);
if (scriptSrc.length) failures.push(`external scripts: ${scriptSrc.join(', ')}`);
const links = [...src.matchAll(/<link[^>]+href=["'](https?:[^"']+)/gi)].map(m => m[1]).filter(h => !/fonts\.(googleapis|gstatic)\.com/.test(h));
if (links.length) failures.push(`external links other than Google Fonts: ${links.join(', ')}`);
if (!/<title>[^<]+<\/title>/i.test(src)) failures.push('missing <title>');
if (/<link\b[^>]*\brel=["']?(?:shortcut )?icon\b/i.test(src)) failures.push('remove the <link rel="icon">: the artifact server injects its own favicon (§14.10)');
if (!/name=["']viewport["']/i.test(src)) failures.push('missing viewport meta');
if (!/prefers-color-scheme:\s*dark/i.test(src)) failures.push('no dark theme (prefers-color-scheme: dark)');
const text = src.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, '');
const emoji = [...new Set(text.match(/\p{Extended_Pictographic}/gu) || [])].filter(c => !'©®™↔↕'.includes(c));
if (emoji.length) failures.push(`emoji in content: ${emoji.join(' ')}`);

// Runtime probe (probe.js): every view, every <details> open, light and dark, 400 and 1440 px.
const here = dirname(fileURLToPath(import.meta.url));
const probe = '<script>' + readFileSync(join(here, 'probe.js'), 'utf8') + '</script>';
const leadParam = type ? `&lead=${encodeURIComponent(type.lead)}` : '';
const work = mkdtempSync(join(tmpdir(), 'artifact-check-'));
const withoutFonts = s => s.replace(/<link[^>]+fonts\.(googleapis|gstatic)\.com[^>]*>/gi, '');
// drive.js changes the page as it operates the controls, so it gets its own frame. Its stubs must exist before the page's scripts run.
const drive = '<script>' + readFileSync(join(here, 'drive.js'), 'utf8') + '</script>';
const addDrive = s => /<head[^>]*>/i.test(s) ? s.replace(/<head[^>]*>/i, m => m + drive) : drive + s;
const writePages = s => { writeFileSync(join(work, 'probe.html'), s.replace(/<\/body>/i, () => probe + '</body>')); writeFileSync(join(work, 'drive.html'), addDrive(s)); };
writePages(src);
const frames = [[400, 'light'], [400, 'dark'], [1440, 'light'], [1440, 'dark']];
writeFileSync(join(work, 'wrap.html'), `<html><body><pre id="r"></pre>${frames.map(([w, t]) => `<iframe src="probe.html?t=${t}${leadParam}" width="${w}" height="900"></iframe>`).join('')}<iframe src="drive.html" width="1440" height="900"></iframe>
<script>addEventListener('message',e=>{document.getElementById('r').textContent+=e.data+'\\n'})</script></body></html>`);

// A hung browser must not stall the check or leave headless Edge/Chrome behind: see headless-browser.mjs.
const run = headless(browser, work, ['--allow-file-access-from-files', '--virtual-time-budget=30000']);
const unescape = s => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const probeFrames = () => {
  const dom = run(['--dump-dom', pathToFileURL(join(work, 'wrap.html')).href]);
  return unescape((dom.match(/<pre id="r">([\s\S]*?)<\/pre>/) || [])[1] || '').trim().split('\n').filter(Boolean).map(l => JSON.parse(l));
};
let results;
try { results = probeFrames(); } catch (e) { console.error('browser run failed: ' + e.message); process.exit(2); }
if (results.length <= frames.length) {
  // Usually a stalled Google Fonts request (offline or blocked). Retry once without the font links; the fallback stacks are metrically close.
  writePages(withoutFonts(src));
  try { results = probeFrames(); if (results.length > frames.length) notes.push('probe retried without Google Fonts (request stalled); layout judged on fallback fonts'); } catch (e) { console.error('browser retry failed: ' + e.message); process.exit(2); }
}
const driven = results.find(r => r.drive);
results = results.filter(r => !r.drive);
if (results.length < frames.length) failures.push(`only ${results.length}/${frames.length} probe frames reported even without web fonts: a page script error is stopping probe.js`);

const bgs = {};
for (const { w, t, bg, res } of results) {
  bgs[t] = bg;
  for (const v of res) {
    const at = `${w}px ${t} ${v.view}`;
    if (v.sw > v.cw) failures.push(`${at}: horizontal scroll ${v.sw} > ${v.cw}${v.wide.length ? ' — ' + v.wide.join(', ') : ''}`);
    else if (v.wide.length) failures.push(`${at}: elements past the viewport — ${v.wide.join(', ')}`);
    if (v.crushed.length) failures.push(`${at}: text crushed into a narrow column (a few characters per line) — ${v.crushed.join('; ')}. Often a component's descendant selector (e.g. ".steps li") styling a nested list; use ">"`);
    if (v.stretched.length) failures.push(`${at}: panel stretched far past its content — ${v.stretched.join('; ')}. Set align-items: start on the grid or flex row`);
    if (v.splitCode?.length) failures.push(`${at}: short code split across two lines — ${v.splitCode.join(', ')}. Short tokens don't wrap: the base block gives inline code white-space: nowrap unless it's longer than ~20 characters (class="long")`);
    if (v.unbalanced?.length) failures.push(`${at}: side-by-side columns of very different heights leave a large empty area — ${v.unbalanced.join('; ')}. Stack them, or keep the side column short`);
    for (const s of v.svgIssues || []) failures.push(`${w}px ${v.view}: ${s}`);
    if (v.clipped.length) (w >= 1000 ? failures : warnings).push(`${at}: lines cut off inside a scrolling box — ${v.clipped.join('; ')}. Wrap them (white-space: pre-wrap; overflow-wrap: anywhere) or mark the box .scroll if scrolling is intended`);
  }
}
for (const r of results) if (r.w < 1000 && r.scrolledDiagrams?.length)
  failures.push(`${r.w}px: diagram must be scrolled sideways to read — ${r.scrolledDiagrams.join(', ')}. Add a narrow (vertical) layout shown under 720px`);
// Duplicate messages across light and dark add nothing; keep the first.
for (const list of [failures, warnings]) { const seen = new Set(); for (let i = list.length - 1; i >= 0; i--) { const k = list[i].replace(/ (light|dark) /, ' '); if (seen.has(k)) list.splice(i, 1); else seen.add(k); } }
if (bgs.light && bgs.light === bgs.dark) failures.push(`dark theme doesn't change the body background (${bgs.light}); add a :root[data-theme="dark"] block`);

// Page-type structure, judged on the 1440 px light frame.
const desk = results.find(r => r.w >= 1000 && r.t === 'light');
if (type && desk) {
  const limit = Math.round(desk.h * 1.25);
  if (desk.leadTop === -1) failures.push(`page-type "${pageType}" needs its lead element (${type.lead}); none is visible`);
  else if (desk.leadTop > limit) failures.push(`lead element (${type.lead}) starts at ${desk.leadTop}px, below the first screen (limit ${limit}px); move it directly after the header`);
  if (!type.tabs && desk.tabs >= 2) warnings.push(`${desk.tabs} tabs on a "${pageType}" page; §17 says one page. Stack the sections unless they're genuinely separate views`);
  if (desk.stats > 0 && desk.stats < 3) warnings.push(`only ${desk.stats} stat tile(s); use three or more real numbers, or drop the strip`);
}
// Interactive visuals (§14.11), judged by operating the page: drive.js.
if (!driven) failures.push('the controls could not be tested: a control leaves the page, a script stops drive.js, or operating the page takes too long');
else {
  const { live, still, dead, broken } = driven, quote = l => l.map(s => `"${s}"`).join(', ');
  if (!pageType && !live.length) failures.push('no interactive visual: nothing drawn on the page responds when used');
  else if (type && live.length < type.visuals) failures.push(`${live.length} interactive visual(s); a "${pageType}" page needs at least ${type.visuals}.${live.length ? ` Responds: ${quote(live)}.` : ''}${still.length ? ` Static, nothing on it responds: ${quote(still.slice(0, 5))}.` : ''} Turn the page's main claims into visuals; ready-made parts are in references/visual-parts.html`);
  else if (still.length) warnings.push(`static visual(s), nothing on them responds: ${quote(still.slice(0, 5))}`);
  if (broken.length) failures.push(`visual part(s) that could not be drawn: ${broken.join('; ')}. Correct the table in that figure`);
  if (dead.length) failures.push(`control(s) that change nothing when used: ${quote(dead.slice(0, 6))}. Wire them up or remove them`);
  notes.push(`${live.length} interactive visual(s), ${driven.controls} control(s) operated${driven.untested.length ? `, ${driven.untested.length} more not tested (never shown or enabled, past 60 in one block, or out of time): try those by hand: ${quote([...new Set(driven.untested)].slice(0, 6))}` : ''}`);
}
const views = results[0]?.res.map(v => v.view) || [];

// Full-page screenshots for a human look: every view at 1440, and light + dark at 400.
// They use a copy of the page without the probe, so <details> stay in their default (closed) state.
if (shots) {
  const dir = outDir || join(work, 'shots');
  mkdirSync(dir, { recursive: true });
  const name = basename(file, '.html');
  const cap = h => Math.min(Math.max(h || 900, 900), 16000);
  const pick = `<script>(()=>{const t=new URLSearchParams(location.search);const v=t.get('view'),th=t.get('t');if(th)document.documentElement.dataset.theme=th;if(v){const r=document.getElementById(v);if(r)r.checked=true;}})()</script>`;
  // No transitions: a capture taken mid-fade after the theme switch shows unreadable buttons that aren't in the page.
  writeFileSync(join(work, 'page.html'), src.replace(/<\/body>/i, () => '<style>*,*::before,*::after{transition:none!important}</style>' + pick + '</body>'));
  const files = [];
  // Tall pages are saved as slices so each image stays readable at full resolution (a single 4000px+ image gets downscaled).
  const slice = (label, width, total, frames, sliceH) => {
    const n = Math.max(1, Math.ceil(total / sliceH));
    for (let i = 0; i < n; i++) {
      const top = i * sliceH, h = Math.min(sliceH, total - top);
      const ifr = frames.map(src => `<div style="width:${width}px;height:${h}px;overflow:hidden;flex:none"><iframe src="${src}" width="${width}" height="${total}" style="border:0;display:block;margin-top:-${top}px"></iframe></div>`).join('');
      writeFileSync(join(work, 'slice.html'), `<html><body style="margin:0;display:flex;gap:16px;background:#888">${ifr}</body></html>`);
      const out = join(dir, `${name}-${label}${n > 1 ? '-' + (i + 1) + 'of' + n : ''}.png`);
      run([`--window-size=${frames.length * width + (frames.length - 1) * 16},${h}`, `--screenshot=${out}`, pathToFileURL(join(work, 'slice.html')).href]);
      files.push(out);
    }
  };
  const deskViews = results.find(r => r.w >= 1000 && r.t === 'light')?.res || [{ view: 'page', height: 900 }];
  const deskDefault = results.find(r => r.w >= 1000 && r.t === 'light')?.defaultHeight;
  for (const v of deskViews) slice(v.view === 'page' ? '1440' : '1440-' + v.view, 1440, cap(deskViews.length === 1 && deskDefault ? deskDefault : v.height), [`page.html?view=${encodeURIComponent(v.view)}`], 1600);
  const mh = cap(Math.max(...results.filter(r => r.w < 1000).map(r => r.defaultHeight || r.res[0]?.height || 900), 900));
  slice('400-light-dark', 400, mh, ['page.html?t=light', 'page.html?t=dark'], 1400);
  notes.push(`full-page screenshots (read every one, top to bottom):\n      ${files.join('\n      ')}`);
}

console.log(`${failures.length ? 'FAIL' : 'PASS'}  ${file}`);
console.log(`type: ${pageType || 'none'} · views: ${views.join(', ') || 'none'} · widths 400/1440 · light/dark · details open`);
for (const f of failures) console.log('  ✗ ' + f);
for (const w of warnings) console.log('  ! ' + w);
for (const n of notes) console.log('  · ' + n);
process.exit(failures.length ? 1 : 0);
