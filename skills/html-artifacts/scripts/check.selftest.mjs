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
    t.test('a control that changes nothing fails, and one that only flips its own state', async () => {
      const dead = '<button type="button">Dead button</button><button type="button" aria-pressed="false" onclick="this.setAttribute(\'aria-pressed\', \'true\')">Only pressed</button>';
      const { code, out } = await check('dead', page(figures.slice(0, 5).join('') + dead));
      assert.equal(code, 1, out);
      assert.match(out, /change nothing when used: "Dead button", "Only pressed"/);
    }),
    t.test('dead controls are found beside a running clock, and working ones are not blamed', async () => {
      const mixed = '<p id="clock"></p><input type="button" value="Dead input"><button type="button" onclick="document.querySelectorAll(\'details:not([open])\').forEach(d => d.open = true)">Expand all</button>'
        + '<label><input type="checkbox"> Done</label><script>setInterval(() => { clock.textContent = performance.now(); }, 20)</script>';
      const shapes = '<section id="poly"><h2>Polygons</h2><svg viewBox="0 0 400 60" width="100%">' + '<path d="M0 0H400"/>'.repeat(14) + '<polygon points="0,0 40,0 20,30" onclick="poly.querySelector(\'p\').textContent = \'Selected\'"/></svg><p></p></section>'
        + '<section id="late"><h2>Late</h2><button type="button" onclick="setTimeout(() => late.querySelector(\'rect\').setAttribute(\'width\', 200), 30)">Widen later</button><svg viewBox="0 0 400 60" width="100%"><rect width="90" height="9"/><rect y="20" width="50" height="9"/><rect y="40" width="20" height="9"/></svg></section>';
      const { code, out } = await check('mixed', page(figures.slice(0, 5).join('') + shapes + mixed));
      assert.equal(code, 1, out);
      assert.match(out, /change nothing when used: "Dead input"\. /);
      assert.match(out, /\b7 interactive visual\(s\)/);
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
    t.test('visuals on the later slides of a deck count', async () => {
      const css = '<style>.slide { display:none; } .slide.active { display:flex; }</style>';
      const { out } = await check('deck', page(css + '<section class="slide active"><h2>Title</h2></section>' + figures.slice(0, 3).map(f => `<section class="slide" hidden>${f}</section>`).join('')));
      assert.match(out, /\b3 interactive visual\(s\)/, out);
    }),
  ]);
});
