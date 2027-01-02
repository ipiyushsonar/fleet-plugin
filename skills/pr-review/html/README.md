# HTML output

An interactive review page: findings pinned to diff lines, core files open, mechanical files collapsed.

## Build

1. **Design.** Follow the `html-artifacts` skill. Its own-design default applies: give the page a look of its own. Only when the user asks for their design system, use page type `review` (§17), the §18.1 base block, the §18.3 `review` starter and `<body class="tool">`. It's a single page; switch to the Split shell only for 6+ files.
2. **Structure.** No tabs and no stat strip.
   - **PR head:** repo, `base...head`, author, file count, +/−, and the verdict badge. Put the finding counts by severity in one meta line.
   - **Lead element:** the findings in severity order, each shown on its own diff lines with the note pinned in the margin, plus "fails when" and the fix. See the annotated PR example (03) at thariqs.github.io/html-effectiveness.
   - **Risk map:** a `ranking` part from `html-artifacts/references/visual-parts.html`, one row per file with its finding count and, as detail, the findings. A review needs at least one interactive visual to pass the check. For one or two files, use a `graph` of what the change touches instead. Run `add-parts.mjs` on the page before `assemble.mjs`.
   - **Spec section** (when a spec was checked): missing, scope creep, and wrong, each with the quoted requirement.
   - **Remaining files** in closed `<details>`, mechanical ones grouped.
   - Severity shows as a badge. In the house design (DESIGN.md §7 Badge) that is a soft tint and 1.5px ink border: `blocking` danger-soft, `risk` warn-soft, `nit` neutral well, `question` ask-soft. Inline status text uses the matching semantic colour. No emoji.
   - Verbose code: a plain-English or pseudocode summary first, with the full diff in a closed `<details>`.
3. **Diffs.** Put `<div class="diff-wrap"><div data-diff="KEY"></div></div>` wherever a file's diff belongs. KEY is the file path with every non-alphanumeric character replaced by `_`. For example `src/a-b.ts` becomes `src_a_b_ts`; the assembler prints every key. The renderer hides import lines, collapses whitespace-only changes, and tints moved code in the accent colour. You can also call `renderDiff(target, patchString)` from an inline script.
   The diff styles read `--rule-strong`, `--surface`, `--well`, `--ink`, `--ink-soft`, `--ink-faint`, `--ok`, `--danger`, `--accent`, `--mono` and `--sans`. On a page with its own design, define those names with that page's values.
4. **Marker.** Put `<!-- PR_REVIEW_ASSETS -->` inside `<head>`. Don't paste patches into the page yourself: patch text can contain `</script>` and break the page.
5. **Assemble.** Write the page to the scratchpad, then run:

   ```bash
   node ~/.claude/skills/pr-review/html/assemble.mjs \
     --page <scratch>/pr-<id>-page.html --out <scratch>/pr-<id>-review.html \
     --range <base>...<head> --repo <repo-dir>
   ```

   The script needs only Node. On Windows, bare `python`/`python3` may be the Microsoft Store stub; if you need Python for anything else, use `uv run --no-project python`.
6. **Verify.** Run `node ~/.agents/skills/html-artifacts/scripts/check.mjs <review.html> --out <scratch>/shots` and fix failures until it passes. Diff tables scroll inside `.diff-wrap`, so they don't count as page overflow. Look at the screenshots.
7. **Publish** only when the user asks, using the `publish` skill, which picks the host. Otherwise report the local path.
