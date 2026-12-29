---
name: inline-visuals
description: Prefer an inline interactive visual over a wall of text when the reply is a comparison, a status across items, a verdict with evidence, a pass/fail matrix, a ranked list, a timeline or a graph. In T3 Code render it in the thread with html_preview then html_render; in Antigravity save it as an artifact and embed it; elsewhere save the file and give the path. Use for "show me", "visualize", "chart", "diagram", "as a table", or when a skill's report would run past about 15 lines of lists and tables.
---

# Inline visuals

A visual replaces text, it doesn't decorate it. If the same words fit in six lines of markdown, write the six lines.

Past that, the visual comes first:

- Draw the data if it has a shape (position, size, order, links). Otherwise use cards or a sortable table.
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
| strip | 120-260 | one verdict line, two to four numbers, one chart |
| panel | 300-700 | a picture or 3-8 cards with one level of detail |
| board | 700-1600 | a full review, triage or status: tiles, map, sortable table |

Past 1600 px, split: the lead visual inline, the rest as markdown, or move it to an artifact.

## Pick the form from the data

Ask what the data is, then take the first row that fits. Combine two when a picture needs a list beside it (tiles over a table, a map over cards).

| The data has | Draw | base.html |
|---|---|---|
| positions in something (lines in files, times, ranges) | lane map with pins | `.lanes` |
| links (calls, dependencies, data flow) | SVG graph | `.graph` |
| sizes or shares | bars | `.bars` |
| events in order | timeline | `.timeline` |
| progress through fixed steps | step bar | `.steps` |
| 6 or more items with the same fields | sortable table, meters for scores | `table` |
| fewer items with detail behind each | cards | `.cards` |
| 2-4 options to choose between | side-by-side cards | `.cols` |
| two to four headline numbers | stat tiles | `.tiles` |

Draw a picture only when the data has that shape. Invented positions, scores or sizes are worse than a table. If nothing above needs more than six lines, write markdown.

## Dynamic, never static

A visual that only sits there is a screenshot. Every one moves and answers the reader:

- **Motion on load and change.** Bars grow, pins pop, rows rise in, a picked detail slides in (the CSS is in base.html; off under `prefers-reduced-motion`).
- **Linked views.** One control updates everything it applies to: the filter hides pins, rows and cards together, and counts follow.
- **Live what-if.** When the answer depends on a judgement (weights, a threshold, a volume), give a slider and re-rank or redraw as it moves.
- **At least two ways in**: pick, filter, sort, hover, drag or step through, whichever the data supports.

## Not the same every time

There is no fixed header. A verdict line appears only when there is a verdict, tiles only for real numbers, a filter only when there is enough to filter. The lead element is the form picked above, so two different reports should not look alike.

| Task | Lead element | One interaction |
|---|---|---|
| Review (`pr-review`) | lane map of findings by file and line; a table when lines are unknown | pick a pin for why and fix |
| Triage (`bug-triage`) | verdict line and three evidence cards | open a card |
| Checks and reviews (`babysit-pr`) | timeline of checks and comments | show only failures |
| Acceptance (`prove`) | sortable pass/fail table | sort by result |
| Hypotheses (`diagnose`) | confidence bars, eliminated ones muted | filter out eliminated |
| Blast radius | graph, changed node coloured, unproven edge dashed | hover or focus a node |
| Options and plans | side-by-side cards, the pick marked | weight a criterion |
| Numbers | bars, value also in text | a slider or a filter |
| A long run | step bar over the current step's log card | open the card |
| Diff walkthrough | `pr-review`'s html mode, not this skill | |

## Look

Native to the app: rounded cards, soft tints, the host's own colours.

- **Corners** `var(--radius)`, pills and meters fully round. This differs on purpose from the 2px corners of full-page artifacts.
- **Colour** is host variables only, never a fixed hex. `--destructive`, `--warning`, `--success`, `--info` carry state (classes `bad`, `warn`, `ok`, `note`), `--chart-1` to `--chart-6` carry series, `--card`, `--border` and `--muted` carry surfaces. A state always has a word or number too, never colour alone.
- **Tints** (10-14% of the state colour) mark the picked detail and pills. No shadows or gradients.
- **Text** 13-14px, nothing under 12px, sentence case. No kickers, uppercase labels, left-edge quote bars or heavy rules.
- **Font** is inherited. No external fonts or scripts.

## Make it work

Awkward layout and dead controls are the usual failures. Before rendering:

1. `html_preview` at width 728 and again at 390. The screenshot can catch motion half-way, so preview a throwaway copy with `*{animation:none!important;transition:none!important}`. Read both PNGs for clipped text, overlapping pins or labels, wrapped controls and dead space. Fix, then preview again.
2. One item is open by default, so the reader sees what picking does and the frame is already tall enough for it.
3. Every control changes something visible. Exercise each one in a throwaway copy: append a script that clicks them all and logs what changed, preview it and read the console.
4. Pins closer than 24px overlap: merge them into one pin with a count, or use a table.
5. No dependencies: CSS for motion, plain script for state.

## Host rules

1. **Render** after previewing: `html_render` with `path` or `html`, the `title`, and `height: contentHeight`. It shows above your reply, so the reply is one line of context, not a restatement.
2. **No chrome.** No page background, outer card, banner title or side padding. The frame supplies all of it.
3. **Fluid width.** Tables go in `.scroll`. Charts get a fixed pixel height or an SVG `viewBox`. No `vh` and no `height: 100%` on html or body.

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

Start from [references/base.html](references/base.html). It is a parts bin, not a page to fill in: copy the parts the data calls for and delete the rest.
