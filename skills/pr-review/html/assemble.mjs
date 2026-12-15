// Inline the diff renderer, its CSS, and per-file patches into a review page.
// Usage: node assemble.mjs --page body.html --out review.html --range <base>...<head> [--repo <dir>]
// The page must contain the marker <!-- PR_REVIEW_ASSETS --> inside <head>.
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const args = Object.fromEntries(
  process.argv.slice(2).reduce((pairs, v, i, a) => (v.startsWith('--') ? [...pairs, [v.slice(2), a[i + 1]]] : pairs), [])
);
if (!args.page || !args.out || !args.range) {
  console.error('usage: node assemble.mjs --page body.html --out review.html --range <base>...<head> [--repo <dir>]');
  process.exit(2);
}

const here = dirname(fileURLToPath(import.meta.url));
const git = (...a) => execFileSync('git', a, { cwd: args.repo || process.cwd(), encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
const keyOf = path => path.replace(/[^A-Za-z0-9]/g, '_');

const files = git('diff', '--name-only', args.range).split('\n').filter(Boolean);
const patches = Object.fromEntries(files.map(f => [keyOf(f), git('diff', args.range, '--', f)]));

// JSON inside <script> must not contain "</script>" or "<!--"; escape <, >, & as unicode.
const json = JSON.stringify(patches).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
const assets =
  `<style>\n${readFileSync(join(here, 'diff.css'), 'utf8')}</style>\n` +
  `<script>\n${readFileSync(join(here, 'renderer.js'), 'utf8')}</script>\n` +
  `<script id="pr-diffs-json" type="application/json">${json}</script>`;

const page = readFileSync(args.page, 'utf8');
if (!page.includes('<!-- PR_REVIEW_ASSETS -->')) {
  console.error('page is missing the <!-- PR_REVIEW_ASSETS --> marker');
  process.exit(1);
}
writeFileSync(args.out, page.replace('<!-- PR_REVIEW_ASSETS -->', () => assets));

console.log(`wrote ${args.out}: ${files.length} files`);
for (const f of files) console.log(`  data-diff="${keyOf(f)}"  ${f}`);
