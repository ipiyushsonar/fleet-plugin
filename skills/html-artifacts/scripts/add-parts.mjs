#!/usr/bin/env node
// Inlines the CSS and script of references/visual-parts.html into an artifact, so the page only has to contain the figures and their tables.
// Usage: node add-parts.mjs <file.html>     Safe to run again: it replaces what it added before.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const file = process.argv[2];
if (!file) { console.error('usage: node add-parts.mjs <file.html>'); process.exit(2); }
const parts = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'references', 'visual-parts.html'), 'utf8');
const style = parts.match(/<style>[\s\S]*?<\/style>/)[0], script = parts.match(/<script>[\s\S]*?<\/script>/)[0];
const known = [...parts.matchAll(/<figure class="visual[^"]*" data-visual="([\w-]+)"/g)].map(m => m[1]);

const wrap = s => `<!-- visual-parts -->\n${s}\n<!-- /visual-parts -->\n`;
let page = readFileSync(file, 'utf8').replace(/<!-- visual-parts -->[\s\S]*?<!-- \/visual-parts -->\r?\n?/g, '');
if (!/<\/head>/i.test(page) || !/<\/body>/i.test(page)) { console.error('the page needs </head> and </body>'); process.exit(1); }
const used = [...page.matchAll(/data-visual="([\w-]+)"/g)].map(m => m[1]), own = used.filter(u => !known.includes(u));
page = page.replace(/<\/head>/i, m => wrap(style) + m);
const end = [...page.matchAll(/<\/body>/gi)].at(-1).index;
writeFileSync(file, page.slice(0, end) + wrap(script) + page.slice(end));

console.log(`added visual parts for: ${used.filter(u => known.includes(u)).join(', ') || 'none'}${own.length ? `\nnot ready-made, needs its own script: ${own.join(', ')}` : ''}`);
