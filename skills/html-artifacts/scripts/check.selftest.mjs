// node --test scripts/check.selftest.mjs   (needs Edge or Chrome; set BROWSER to choose one. Not named .test: bun test would stop it after 5 s)
// Builds pages from the skill's own base block (design-artifacts.md §18.1) and references/visual-parts.html, so the parts are tested too.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFile, execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)), refs = join(here, '..', 'references');
const base = readFileSync(join(refs, 'design-artifacts.md'), 'utf8').match(/### 18\.1 Base block\s+```html\r?\n([\s\S]*?)\r?\n```/)[1];
const parts = readFileSync(join(refs, 'visual-parts.html'), 'utf8').split('<style>')[0];   // the figures; add-parts.mjs inlines the rest
const figures = parts.match(/<figure class="visual[\s\S]*?<\/figure>/g);
const board = '<header class="page-head"><h1>Test page</h1><p class="lead">One line.</p></header><section class="board"><h3>Keep</h3><p>One item.</p></section>';
const page = body => base.replace(/\{\{type[^}]*\}\}/, 'audit').replace('{{Title}}', 'Test page').replace(/<!-- §18\.3[^>]*-->/, () => board + body);

const dir = mkdtempSync(join(tmpdir(), 'check-test-'));
process.on('exit', () => rmSync(dir, { recursive: true, force: true }));
const check = (name, html) => new Promise(done => {
  const file = join(dir, name + '.html'); writeFileSync(file, html);
  let said; for (let i = 0; i < 2; i++) said = execFileSync(process.execPath, [join(here, 'add-parts.mjs'), file], { encoding: 'utf8' });   // twice: running it again must not duplicate anything
  assert.equal(readFileSync(file, 'utf8').split('const parts = {').length, 2);
  assert.doesNotMatch(said, /not ready-made/);
  execFile(process.execPath, [join(here, 'check.mjs'), file, '--no-shots'], { encoding: 'utf8' }, (e, out, err) => done({ code: e ? e.code : 0, out: out + err }));
});
const dead = out => [...(out.match(/change nothing when used: (.*?)\. Wire/)?.[1] || '').matchAll(/"(.*?)"/g)].map(m => m[1]).sort();

test('check.mjs judges visuals by operating them', { concurrency: 3 }, async t => {
  await Promise.all([
    // Two halves, so they run at the same time.
    ...[0, 1].map(h => t.test(`the ready-made parts pass, and each one responds (half ${h + 1} of 2)`, async () => {
      const half = figures.slice(h * 14, h * 14 + 14);
      const { code, out } = await check('parts' + h, page(half.join('\n')));
      assert.equal(code, 0, out);
      assert.match(out, new RegExp(`\\b${half.length} interactive visual\\(s\\)`), out);
    })),
    t.test('drawings that nothing responds to fail', async () => {
      const bars = '<section><h2>Bars</h2><svg viewBox="0 0 400 60" width="100%"><rect width="90" height="9"/><rect y="20" width="50" height="9"/><rect y="40" width="20" height="9"/></svg></section>';
      const { code, out } = await check('static', page(bars.repeat(5)));
      assert.equal(code, 1, out);
      assert.match(out, /0 interactive visual\(s\); a "audit" page needs at least 4/);
    }),
    t.test('a page with a design of its own needs no house structure, but still something that responds', async () => {
      const own = body => page(body).replace(/<meta name="page-type"[^>]*>/, '').replace(/<section class="board">[\s\S]*?<\/section>/, '');
      const [good, still] = await Promise.all([check('own', own(figures[0])), check('own-static', own('<p>Nothing to use.</p>'))]);
      assert.equal(good.code, 0, good.out);
      assert.match(good.out, /own design/);
      assert.equal(still.code, 1, still.out);
      assert.match(still.out, /no interactive visual/);
    }),
    t.test('a control that changes nothing fails, and one that only flips its own state', async () => {
      const dead = '<button type="button">Dead button</button><button type="button" aria-pressed="false" onclick="this.setAttribute(\'aria-pressed\', \'true\')">Only pressed</button>';
      const { code, out } = await check('dead', page(figures.slice(0, 5).join('') + dead));
      assert.equal(code, 1, out);
      assert.match(out, /change nothing when used: "Dead button", "Only pressed"/);
    }),
    t.test('dead controls are found beside a running clock, and working ones are not blamed', async () => {
      // Redraws itself, button included, once while the page settles.
      const settles = '<figure id="settles"><figcaption>Settles</figcaption><div></div><script>const redraw = n => { settles.querySelector("div").innerHTML = [90, 50, 20].map(w => \'<i style="display:block;width:\' + (w + n) + \'px">.</i>\').join("") + \'<button type="button" onclick="redraw(\' + (n + 1) + \')">Widen</button>\'; }; redraw(0); setTimeout(() => redraw(1), 700);</script></figure>';
      const mixed = '<p id="clock"></p><input type="button" value="Dead input"><button type="button" onclick="document.querySelectorAll(\'details:not([open])\').forEach(d => d.open = true)">Expand all</button>'
        + '<label><input type="checkbox"> Done</label><script>setInterval(() => { clock.textContent = performance.now(); }, 20)</script>';
      const shapes = '<section id="poly"><h2>Polygons</h2><svg viewBox="0 0 400 60" width="100%">' + '<path d="M0 0H400"/>'.repeat(14) + '<polygon points="0,0 40,0 20,30" onclick="poly.querySelector(\'p\').textContent = \'Selected\'"/></svg><p></p></section>'
        + '<section id="late"><h2>Late</h2><button type="button" onclick="setTimeout(() => late.querySelector(\'rect\').setAttribute(\'width\', 200), 30)">Widen later</button><svg viewBox="0 0 400 60" width="100%"><rect width="90" height="9"/><rect y="20" width="50" height="9"/><rect y="40" width="20" height="9"/></svg></section>';
      const { code, out } = await check('mixed', page(figures.slice(0, 5).join('') + shapes + settles + mixed));
      assert.equal(code, 1, out);
      assert.match(out, /change nothing when used: "Dead input"\. /);
      assert.match(out, /\b8 interactive visual\(s\)/);
    }),
    t.test('parts accept Jenkins words and level names, and one bad table does not stop the next figure', async () => {
      const table = (name, rows) => `<figure class="visual" data-visual="${name}"><figcaption>${name}</figcaption><details><summary>Data</summary><table><thead><tr><th>A</th><th>B</th><th>C</th><th>D</th></tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></details></figure>`;
      const bad = table('matrix', [['Out of range', '4', '1', '']]);
      const body = bad + table('trace', [['Sign in', 'SUCCESS', '', 'FAILURE'], ['Export', 'FAILURE', 'Not built', '']]) + table('matrix', [['Data loss', 'Low', 'High', ''], ['Delay', '3', '2', '']]);
      const { code, out } = await check('words', page(body + '<p>\u0130</p>'));
      assert.equal(code, 1, out);
      assert.match(out, /could not be drawn: matrix: "4" is not Low/);
      assert.match(out, /2 interactive visual\(s\).*Responds: "trace", "matrix"/);
      assert.match(readFileSync(join(dir, 'words.html'), 'utf8'), /<!-- \/visual-parts -->\s*<\/body>/);
    }),
    t.test('controls and drawings inside every step are tested, whichever way the steps are reached', async () => {
      const step = (id, i, body) => `<div class="step-${id}"${i ? ' hidden' : ''}><h3>${id} ${i}</h3>${body}</div>`;
      const inside = (id, i) => `<button type="button" onclick="this.nextElementSibling.textContent += 'x'">Works ${id}${i}</button><p></p><button type="button">Dead ${id}${i}</button>`;
      const chart = '<figure id="deep"><figcaption>Deep chart</figcaption><svg viewBox="0 0 400 60" width="100%"><rect data-mark width="90" height="9"/><rect data-mark y="20" width="50" height="9"/><rect data-mark y="40" width="20" height="9"/></svg><p></p></figure>';
      // Picked from a list, which comes first in the page; and Next only, with no way back.
      const body = '<nav>' + [0, 1, 2].map(i => `<button type="button" onclick="show('pick', ${i})">Go ${i}</button>`).join('') + '</nav>' + [0, 1, 2].map(i => step('pick', i, inside('pick', i))).join('')
        + [0, 1, 2, 3].map(i => step('next', i, i === 3 ? inside('next', i) + chart : '<p>Read on.</p>')).join('') + '<button type="button" onclick="show(\'next\', Math.min(3, ++at))">Next</button>'
        + '<input aria-label="Search" oninput="found.hidden = !!this.value"><button type="button" id="found">Dead unless searched</button><button type="button" disabled>Never enabled</button><button type="button" onclick="this.outerHTML = this.outerHTML.replace(/\\d+/, n => +n + 1)">Count 1</button>'
        + '<script>let at = 0; const show = (id, n) => document.querySelectorAll(".step-" + id).forEach((e, i) => { e.hidden = i !== n; }); deep.addEventListener("click", e => { if (e.target.matches("rect")) deep.querySelector("p").textContent = "Selected"; });</script>';
      const { code, out } = await check('steps', page(figures.slice(0, 5).join('') + body));
      assert.equal(code, 1, out);
      assert.deepEqual(dead(out), ['Dead next3', 'Dead pick0', 'Dead pick1', 'Dead pick2', 'Dead unless searched'], out);
      assert.match(out, /\b6 interactive visual\(s\).*, 1 more not tested .*: "Never enabled"/, out);
    }),
    t.test('exploring steps does not change the verdict on other controls', async () => {
      const row = i => `<div class="row">Row ${i} <button type="button">Dead row ${i}</button></div>`;
      const body = '<input aria-label="Name"><button type="button" onclick="if (this.previousElementSibling.value) added.textContent += 1">Add needs a name</button><p id="added"></p>'
        + '<button type="button" onclick="document.querySelector(\'.row\')?.remove()">Delete first</button>' + [1, 2, 3, 4].map(row).join('') + '<button type="button" style="display:none">Never shown</button>'
        + '<button type="button" onclick="under.hidden = !under.hidden">Toggle</button><div id="under"><button type="button">Dead under a toggle</button></div>'
        + '<div><button type="button" onclick="this.textContent = \'Hide\'; this.disabled = true; this.insertAdjacentHTML(\'afterend\', \'<button type=button>Show</button>\')">Show</button></div>'
        // In a panel that has to be opened first: Back undoes Next before Restart is retried, and All and Reset do the same thing.
        + '<button type="button" onclick="panel.hidden = !panel.hidden">Open panel</button><div id="panel" hidden><p><button type="button" onclick="count.textContent = 0">Restart</button><button type="button" onclick="count.textContent = Math.max(0, count.textContent - 1)">Back</button><button type="button" onclick="count.textContent++">Forward</button><span id="count">0</span></p>'
        + '<p><button type="button" onclick="pickOnly(\'All\')">All</button><button type="button" onclick="pickOnly(\'All\')">Reset</button><button type="button" onclick="pickOnly(\'Bugs\')">Bugs</button><span id="only">All</span></p></div><script>const pickOnly = t => { if (only.textContent !== t) only.textContent = t; };</script>'
        + '<select aria-label="Part" onchange="document.querySelectorAll(\'.part\').forEach((e, i) => { e.hidden = i !== this.selectedIndex; })">' + '<option>P</option>'.repeat(5) + '</select>' + [0, 1, 2, 3, 4].map(i => `<div class="part"${i ? ' hidden' : ''}>Part ${i}${i === 4 ? '<button type="button">Dead in part</button>' : ''}</div>`).join('');
      const { out } = await check('verdicts', page(figures.slice(0, 5).join('') + body));
      assert.deepEqual(dead(out), ['Dead in part', 'Dead row 3', 'Dead row 4', 'Dead under a toggle', 'Show'], out);   // Delete has removed rows 1 and 2 by then
      assert.match(out, /, 1 more not tested .*: "Never shown"/, out);
    }),
    t.test('visuals on the later slides of a deck count', async () => {
      const css = '<style>.slide { display:none; } .slide.active { display:flex; }</style>';
      const { out } = await check('deck', page(css + '<section class="slide active"><h2>Title</h2></section>' + figures.slice(0, 3).map(f => `<section class="slide" hidden>${f}</section>`).join('')));
      assert.match(out, /\b3 interactive visual\(s\)/, out);
    }),
  ]);
});
