---
name: inline-visuals
description: Prefer an inline interactive visual over a wall of text when the reply is a comparison, a status across items, a verdict with evidence, a pass/fail matrix, a ranked list, a timeline or a graph. In T3 Code render it in the thread with html_preview then html_render; in Antigravity save it as an artifact and embed it; elsewhere save the file and give the path. Use for "show me", "visualize", "chart", "diagram", "as a table", or when a skill's report would run past about 15 lines of lists and tables.
---

# Inline visuals

A visual replaces text, it doesn't decorate it. If the same words fit in six lines of markdown, write the six lines.

Past that, the visual comes first:

- Open with one lead line and something to operate: a filter, a pick, a sort, a slider, a step.
- Text is a caption. A sentence or two sits under a mark or an item; anything longer stays closed until the reader picks it.
- A comparison, sequence, share or size is drawn (bars, timeline, graph, matrix), never described in prose.
- The reply around the visual is one line.

## Choose the channel

| Situation | Do |
|---|---|
| One answer, a few lines, code to copy, terminal steps, anything that gets diffed in git | markdown |
| A comparison, status across items, verdict with evidence, matrix, ranking, timeline, graph, numbers with a trend | inline visual |
| A deliverable to share, keep, print or send, or more than about three screens of depth | `html-artifacts`, then `publish` |
| Antigravity | inline visual as an artifact file, see [Antigravity](#antigravity) |
| No `html_render`, not Antigravity | write the file, give its absolute path |

## Size

| Shape | Height | Holds |
|---|---|---|
| strip | 120-260 | one verdict line, two to four numbers, one bar |
| panel | 300-700 | verdict plus 3-8 items with one level of detail |
| board | 700-1600 | a full review, triage or status: filtered items, risk map, sortable matrix |

Past 1600 px, split: the lead visual inline, the rest as markdown, or move it to an artifact. A 6000 px page in a thread is a document nobody reads, which is the problem you started with.

## Layout by content

Pick the item layout from what the content is, not from habit. The first row that fits wins.

| The content is | Layout | base.html |
|---|---|---|
| a status page: a few numbers and a short table | boxed: stat strip and table | `.stats`, `table` |
| events in order | timeline | `.timeline` |
| 6 or more items with long detail | split: list left, detail right | `.split` |
| short items in 3-4 buckets | columns | `.cols` |
| anything else: findings, reports, plans, audit rows | margin headings | `.group` |

Never draw a tile map (items as a grid of squares) or a ruled ledger (hairline-separated rows with a coloured edge). Group the items under margin headings instead.

## Host rules

1. **Preview first.** `html_preview` with the full document at width 728 (390 for a phone check). It returns `contentHeight`, a PNG and the console output. Read the PNG: overflow, clipped text, dead space, labels that miss their row. Nothing renders that hasn't been previewed.
2. **Render.** `html_render` with `path` or `html`, the `title`, and `height: contentHeight`. It shows above your reply, so the reply is one line of context, not a restatement of the page.
3. **No chrome.** No page background, outer card, border, banner title or side padding. The frame supplies all of it. A box that genuinely needs its own ground gets `var(--card)`, 16px padding and 2px corners.
4. **Fluid width.** Tables go in `<div style="overflow-x:auto">`. Charts get a fixed pixel height. No `vh` and no `height: 100%` on html or body.
5. **Theme variables only.** No fixed hex. Both themes come from the host.
6. **No external fonts or scripts.** T3's base sheet sets the font and the page inherits it; a CDN font, script or `@font-face` fights it.
7. **`<details>` before JS.** Script only for filter, sort, toggle, copy, sliders. Content that can be static stays static.

## Tokens

| Meaning | Use |
|---|---|
| body text and the ink accent: current step, active chip fill, lead edge, strong rules | `--foreground` |
| text on an ink fill | `--background` |
| secondary text, labels, times, captions | `--muted-foreground` |
| hairline | `--border`; a heavier rule (table header, section divider): `color-mix(in srgb, var(--foreground) 35%, transparent)` |
| ink tint (mark highlight, selected secondary, stat strip ground, tracks) | `color-mix(in srgb, var(--foreground) 8-14%, transparent)` |
| danger, warn, ok | `var(--danger)` (base.html maps it to `--destructive` or Antigravity's `--error`), `--warning`, `--success` as text or badge: 10% currentColor fill + 1.5px currentColor border |
| a box that genuinely needs its own ground | `--card`, `--card-foreground` |
| code ground | `--code-background` |
| charts | `--chart-1` to `--chart-6` |
| focus | `2px solid var(--ring)`, offset 2 |
| font, radius | inherit `--font-sans` and `--font-mono`; radius 2px (pills only for dots, toggles and progress tracks) |

`--primary` carries the app's blue in T3: leave it to the app chrome and use `--foreground` for ink accents. Inline visuals have no fixed accent hex; they keep the Clean sheet structure with host tokens only — 2px corners, 2px ink rules, no shadows, a mono kicker with an ink square. Never a fixed hex.

## Style

Keep the Clean sheet look inside the thread: ink does the talking, semantic hues only for blocking, at risk and done, 2px corners instead of pills, heavy rules, no shadows.

- **Kicker.** Mono 12px, weight 500, uppercase, `0.08em`, muted, preceded by a 7px `--foreground` square. At most one per visual header or section. It is the only uppercase text.
- **One lead line.** 17px, weight 500, `-0.01em`, 3px `--foreground` left edge, 12px left padding. It is the conclusion; everything below is 13-14px evidence. A stat value is the only larger type: 24-28px, 600, tabular, `-0.03em`, its label 12.5px muted beneath.
- **Labels** are 12.5px, weight 500, sentence case, `--muted-foreground`. Nothing heavier than 600.
- **Body** 13-14px / 1.5; mono 12.5px; nothing under 12px. Inline code is 12.5px on `--code-background`, radius 2px: short tokens nowrap, long ones `.long` (`overflow-wrap: anywhere`).
- **Badges** are 2px-corner boxes, padding 3px 8px, 12px weight 600, `color-mix(in srgb, currentColor 10%, transparent)` fill with a 1.5px `color-mix(in srgb, currentColor 55%, transparent)` border, so one colour class sets the hue. Never pills.
- **Chips** are 28px with 2px corners, with a trailing count in mono 12px. Selected is an ink fill (`--foreground` ground, `--background` text, weight 600) or for a lighter selection an ink tint with ink border and ink text. One line of chips directly above what it filters, with a live "Showing n of m" line under it.
- **Margin headings** are the default item layout: the group word (Blocking, At risk, Done) hangs in a 104px left column in its semantic colour, items are full-width buttons, and the picked one opens its detail directly under it. The group stacks above its items on a phone. No hairlines between items.
- **Details** carry a visible 6px chevron, rotated down when open, at the left edge; the body aligns under the summary text (22px left), not under the chevron.
- **Panel** (only when a box needs its own ground): `--card`, 2px strong ink rule, radius 2px, padding 16px. No shadows.
- **Mark** highlights one phrase: `color-mix(in srgb, var(--foreground) 14%, transparent)` behind text, radius 2px, 0 3px padding. One per visual.
- **Timeline**: 8px square dot with a 3px halo, dots joined by a 1.5px ink-tinted line centre to centre; time right-aligned, tabular, 12.5px muted.
- **Stepper**: numbered squares (20px, radius 2px) joined by 16px hairlines; done is a filled ink square, now is an ink ring with a weight-500 label, the rest muted.
- **Table**: header 12.5px muted over a 2px strong rule; cells 13px, padding 10px 12px; numbers right-aligned tabular. Wrap every table in an overflow-x container. Sortable headers are buttons with an "asc"/"desc" cue and `aria-sort`.
- **Callout (`.note`)**: 4px `--warning` edge, 8% tint, radius 0 2px 2px 0. Holds the weak claim or caveat, above the evidence. `.note.ink` uses an ink edge for neutral context.
- **Primary button** (rare inline): ink fill, `--background` text, radius 2px, presses 1px.
- **Motion** 120ms ease-out on colour, border and transform only, and none under `prefers-reduced-motion: reduce`.

DESIGN.md still applies: colour is never the only carrier (a word as well as a hue), sentence case, no emoji, no gradients, no soft shadows, no extra hue (the host has no violet, so an open question is carried by its word).

## Dynamic by default

Every inline visual answers one interaction, and a board answers two. Put the control next to what it changes and make its effect visible immediately.

| Interaction | How |
|---|---|
| Filter + count | Chips above the items, live "Showing n of m", reset on second click |
| Sort | Sortable table headers or bar list buttons; toggle asc/desc; `aria-sort` |
| Pick | An item is a button that opens its detail under it (margin) or in one pane (split) |
| Expand | `<details>` for evidence |
| Lens toggle | One button flips views: current/proposed, absolute/relative, list/matrix |
| Step through | Prev/next buttons plus arrow keys; current item gets an ink tint, `aria-current="step"` |
| Weight or scrub | Range sliders update scores, bars and text readouts live |
| Inspect | Hover/focus on chart marks or diagram nodes updates a caption or detail line |
| Copy | Copy button on code, commands or an export with "Copied" feedback |

Use the scripts in [references/base.html](references/base.html): filter chips, pick-to-open, sortable tables and copy.

## Shape by task

Pick the shape that matches the content, and vary the lead: a vertical list, side-by-side columns, a dense table, or a board. Don't make every answer a header plus three cards.

| Task | Lead element | One interaction |
|---|---|---|
| Review (`pr-review`) | margin headings by severity, split at 6 or more findings; each finding opens its diff lines | filter by severity; expand "fails when" and the fix |
| Triage (`bug-triage`) | verdict badge plus the three pieces of evidence that decide it | expand root cause, fix options, not confirmed |
| Checks and reviews (`babysit-pr`) | timeline: check or comment, state, duration, excerpt | expand a failure; toggle "only failures" |
| Acceptance (`prove`) | pass/fail matrix, one line per condition | filter by state; sort by result |
| Hypotheses (`diagnose`) | ranked list, confidence bar, eliminated ones greyed | toggle eliminated; sort by confidence |
| Blast radius | SVG graph, changed node filled, unproven edge dashed | hover or focus a node for its `file:line` |
| Options and plans | columns side by side, criteria as rows, the pick marked | weight a criterion with sliders |
| Numbers | bar or sparkline at a fixed height, the number also in text | sort, or highlight the max |
| A long run | stepper with the current step | click a step for its log |
| Matrix | sortable table with status badges | sort columns; filter rows |
| Diff walkthrough | `pr-review`'s html mode, not this skill | |

## Anti-patterns

- The same header and three cards whatever the content. If the layout could hold a different report unchanged, it came from a template.
- Pill-shaped badges or chips. Use 2px corners.
- A visual that restates the paragraph above it.
- Decorative charts with no numbers behind them, and axes without units.
- A paragraph where a mark, a bar or a closed detail would do.
- A tile map, or a ruled ledger of hairline rows with coloured edges.
- Colour as the only carrier, unlabelled controls, a control that does nothing.
- Hiding the weak claim: the assumption a reader would challenge goes first, in the header or the first item.
- A filled semantic block behind text, or a filled `--primary` blue block; the ink accent is `--foreground`. The only filled accents are an ink chip, ink step, or ink primary button.
- Fixed hex colours, soft blurred shadows, gradients, emoji, tracked uppercase labels.

## Antigravity

The same base.html works; only the delivery and a few limits differ.

1. Write one self-contained `.html` file into the conversation's artifact directory, with `UserFacing: true` and `RequestFeedback: false` in its artifact metadata.
2. Embed it in the reply: `<agent-embed src="file:///<absolute path>/name.html"></agent-embed>`, with no height attribute.
3. Inline means 450px or less with at most one row of controls. Anything bigger stays a standalone artifact in the side pane, linked from the reply.
4. The host injects its theme variables (`--error` rather than `--destructive`, plus `--card-border`). Never define colour fallbacks on `:root`.
5. Text is 12px or more, no viewport units, no outer card. The only CDN script allowed is Antigravity's own Tailwind, which this base doesn't need.

Antigravity's built-in `generative_ui` skill is the authority where the two differ.

## Fallback

Claude Code CLI, Codex, OpenCode and pi have no inline render tool. Write `visuals/<topic>.html` in the scratchpad (or `notes/` in `ec-application`), give the absolute path, and say it opens in a browser. For a deliverable instead of an answer, use `html-artifacts` and `publish`.

Start from [references/base.html](references/base.html) for the primitives: kicker, lead, note, panel, badge, chips, margin headings, split, details, table, timeline, matrix, stepper, bars, columns, code. Copy the ones you need and delete the rest. It is a parts bin, not a page to fill in.
