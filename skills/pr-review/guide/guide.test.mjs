import { test, expect } from 'bun:test';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { changedFiles, fitGuide, shapeErrors } from './guide.mjs';

const patch = (path, hunks) => `diff --git a/${path} b/${path}\n--- a/${path}\n+++ b/${path}\n${hunks}`;
// a.ts: line 2 replaced, then line 20 added in a second hunk. The added text looks like a file header.
const A = patch('a.ts', '@@ -1,3 +1,3 @@\n one\n-two\n+TWO\n three\n@@ -18,2 +18,3 @@\n x\n y\n+diff --git a/z b/z\n');
const B = patch('b.ts', '@@ -0,0 +1,40 @@\n' + Array.from({ length: 40 }, (_, i) => `+l${i + 1}`).join('\n') + '\n');
const files = changedFiles('M\0a.ts\0A\0b.ts\0', A + B);
const stop = extra => ({ title: 'T', summary: 'S', excerpts: [], files: [], notes: [], questions: [], ...extra });
const fit = (...stops) => fitGuide({ title: 'PR', why: 'W', stops }, files);
const ex = (path, start, end, side = 'new') => ({ path, side, start, end, caption: '' });

test('source text that looks like a header stays in its hunk', () => {
  expect(files.map(f => [f.path, f.adds, f.dels])).toEqual([['a.ts', 2, 1], ['b.ts', 40, 0]]);
});

test('renames and type changes pair with the right patch section', () => {
  const rename = 'diff --git "a/o\\tld" b/new\nsimilarity index 100%\n';
  const link = patch('l', '@@ -1 +0,0 @@\n-x\n') + patch('l', '@@ -0,0 +1 @@\n+y\n');
  const got = changedFiles('R100\0o\tld\0new\0T\0l\0M\0a.ts\0', rename + link + A);
  expect(got.map(f => [f.path, f.from, f.adds, f.dels])).toEqual([['new', 'o\tld', 0, 0], ['l', null, 1, 1], ['a.ts', null, 2, 1]]);
});

test('an excerpt shows the line it replaced', () => {
  const [s] = fit(stop({ excerpts: [ex('a.ts', 2, 2)], files: [{ path: 'b.ts' }] })).stops;
  expect(s.excerpts[0].rows.map(r => r.text)).toEqual(['two', 'TWO']);
});

test('invented lines, unchanged lines and unknown files are dropped with a warning', () => {
  const { stops, warnings } = fit(stop({ excerpts: [ex('a.ts', 500, 510), ex('a.ts', 1, 1), ex('nope.ts', 1, 2)], files: [{ path: 'a.ts' }, { path: 'b.ts' }, { path: 'gone.ts' }] }));
  expect(stops[0].excerpts).toEqual([]);
  expect(warnings).toHaveLength(4);
});

test('long excerpts are cut, and a note past the cut or in a gap goes with them', () => {
  const { stops, warnings } = fit(stop({
    excerpts: [ex('b.ts', 1, 40), ex('a.ts', 2, 20)],
    notes: [{ path: 'b.ts', line: 3, title: 'kept' }, { path: 'b.ts', line: 30, title: 'past the cut' }, { path: 'a.ts', line: 10, title: 'between hunks' }],
  }));
  expect(stops[0].excerpts[0].rows).toHaveLength(25);
  expect(stops[0].excerpts.flatMap(e => e.notes.map(n => n.title))).toEqual(['kept']);
  expect(warnings).toHaveLength(3);
});

test('notes are lettered in reading order', () => {
  const note = (path, line) => ({ path, line, title: `${path}:${line}` });
  const { stops } = fit(stop({ excerpts: [ex('b.ts', 1, 9), ex('a.ts', 2, 2)], notes: [note('a.ts', 2), note('b.ts', 7), note('b.ts', 4)] }));
  expect(stops[0].excerpts.flatMap(e => e.notes.map(n => n.mark + n.title))).toEqual(['Ab.ts:4', 'Bb.ts:7', 'Ca.ts:2']);
});

test('every changed file has exactly one place, and the map adds up to the diff', () => {
  const covered = fit(stop({ excerpts: [ex('a.ts', 2, 2)] }), stop({ excerpts: [ex('a.ts', 20, 20)], files: [{ path: 'a.ts' }] }));
  expect(covered.stops.map(s => s.title)).toEqual(['T', 'T', 'Other files']);
  expect(covered.stops.map(s => s.files.map(f => f.path))).toEqual([[], [], ['b.ts']]);
  expect(covered.stops.map(s => s.lines)).toEqual([3, 0, 40]);
});

test('attention on most stops is called out', () => {
  const a = stop({ attention: { kind: 'risk', note: 'n' } }), all = stop({ files: [{ path: 'a.ts' }, { path: 'b.ts' }] });
  expect(fit(a, a, all).warnings.filter(w => w.includes('ask for attention'))).toHaveLength(1);
  expect(fit(a, stop({ excerpts: [ex('a.ts', 2, 2)] }), stop({ files: [{ path: 'b.ts' }] })).warnings).toEqual(['stop 1: shows no code; give it an excerpt or a file, and put background in why']);
});

test('a wrong shape is an error, not a warning', () => {
  expect(shapeErrors({ title: 'x', why: 'y', url: 'javascript:alert(1)', stops: [stop({ attention: { kind: 'bug', note: 'n' }, questions: ['q'] })] })).toHaveLength(3);
  expect(shapeErrors({ title: 'x', why: 'y', stops: [stop({ excerpts: [{ ...ex('a', 1, 1), caption: 5 }], notes: [{ path: 'a', line: 1, title: 't', body: 5 }], files: [{ path: 'a', note: 5 }] })] })).toHaveLength(3);
  expect(shapeErrors(null).length).toBeGreaterThan(0);
  expect(shapeErrors({ title: 'x', why: 'y', stops: [stop({ attention: null })] })).toEqual([]);
});

test('an excerpt that spans a huge insertion is cut', () => {
  const big = changedFiles('M\0c.ts\0', patch('c.ts', '@@ -5,2 +5,2002 @@\n five\n' + '+x\n'.repeat(2000) + ' six\n'));
  const { stops, warnings } = fitGuide({ stops: [stop({ excerpts: [ex('c.ts', 5, 6, 'old')] })] }, big);
  expect(stops[0].excerpts[0].rows).toHaveLength(60);
  expect(warnings).toHaveLength(1);
});

test('a renamed file answers to its old name', () => {
  const [f] = changedFiles('R090\0old.ts\0new.ts\0', patch('new.ts', '@@ -1 +1 @@\n-a\n+b\n'));
  const { stops, warnings } = fitGuide({ stops: [stop({ excerpts: [ex('old.ts', 1, 1, 'old')], notes: [{ path: 'old.ts', line: 1, title: 'n' }] })] }, [f]);
  expect(stops[0].excerpts.map(e => [e.path, e.notes.length])).toEqual([['new.ts', 1]]);
  expect(warnings).toEqual([]);
});

test('a files entry that adds nothing is reported, not lost', () => {
  const { warnings } = fit(stop({ excerpts: [ex('a.ts', 2, 2)], files: [{ path: 'a.ts', note: 'x' }, { path: 'b.ts' }] }));
  expect(warnings).toEqual(['stop 1: dropped file a.ts: another excerpt or files entry already shows it']);
});

test('changes that are invisible as text are marked', () => {
  const [f] = changedFiles('M\0e.ts\0', 'diff --git a/e.ts b/e.ts\nold mode 100644\nnew mode 100755\n--- a/e.ts\n+++ b/e.ts\n@@ -1,2 +1,2 @@\n-one\r\n-end\n\\ No newline at end of file\n+one\n+end\n');
  expect(f.mode).toBe('100644 to 100755');
  expect(f.rows.map(r => [r.text, r.cr, !!r.noEol])).toEqual([['one', true, false], ['end', false, true], ['one', false, false], ['end', false, false]]);
});

test('command line: builds a page from a real repo and escapes what it embeds', () => {
  const dir = mkdtempSync(join(tmpdir(), 'pr-guide-'));
  try {
    const git = (...a) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', '-c', 'commit.gpgsign=false', '-c', 'core.hooksPath=/dev/null', ...a], { cwd: dir, encoding: 'utf8', stdio: 'pipe' });
    const lines = Array.from({ length: 30 }, (_, i) => `line ${i}\n`).join('');
    git('init', '-q');
    writeFileSync(join(dir, 'old name.html'), lines);
    git('add', '.'); git('commit', '-qm', 'one');
    renameSync(join(dir, 'old name.html'), join(dir, 'new näme.html'));
    writeFileSync(join(dir, 'new näme.html'), lines + '</script><img src=x onerror=alert(1)> {{TITLE}}\n\u202e\n');
    git('add', '-A'); git('commit', '-qm', 'two');
    const guide = join(dir, 'g.json'), out = join(dir, 'g.html');
    writeFileSync(guide, JSON.stringify({ title: '<b>PR</b> $& title', why: 'Because `x`.', stops: [stop({ excerpts: [ex('new näme.html', 31, 32)] })] }));
    const run = (range, repo = dir) => execFileSync('node', [join(import.meta.dir, 'guide.mjs'), '--guide', guide, '--out', out, '--range', range, '--repo', repo], { encoding: 'utf8', stdio: 'pipe' });
    expect(run('HEAD~1...HEAD')).toContain('1 stops, 1 files, 0 warnings');
    const page = readFileSync(out, 'utf8');
    expect(page).toContain('&lt;/script&gt;&lt;img src=x onerror=alert(1)&gt; {{TITLE}}');
    expect(page).toContain('<h1>&lt;b&gt;PR&lt;/b&gt; $&amp; title</h1>');
    expect(page).toContain('Renamed from');
    expect(page).not.toContain('<img');
    expect(page.match(/<\/script>/g)).toHaveLength(1);
    expect(page).toContain('[U+202E]');
    expect(page).toContain('class="page solo"');
    // Run from a subfolder by someone whose git shows only that subfolder.
    mkdirSync(join(dir, 'sub')); git('config', 'diff.relative', 'true');
    expect(run('HEAD~1...HEAD', join(dir, 'sub'))).toContain('1 files, 0 warnings');
    expect(() => run('HEAD...HEAD')).toThrow(/is empty/);
    expect(() => run('nope...HEAD')).toThrow(/error: fatal/);
    expect(() => run('--output=x...HEAD')).toThrow(/--range must be/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
