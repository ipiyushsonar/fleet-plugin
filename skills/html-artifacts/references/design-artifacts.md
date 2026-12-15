<!-- DESIGN.md §13–20, kept in the html-artifacts skill so they load only when an artifact is being built.
     Section numbers are unchanged. §1–12 (tokens, type, layout, components) live in ~/.claude/DESIGN.md and apply to every artifact.
     2026-09-25 rework: the page type decides the structure; tabs and stat strips are opt-in; §18 is a base block plus per-type starters.
     2026-10-29 refresh: teal and Inter replaced by the monochrome "Ink" palette and Geist; labels are sentence case; badges are tinted pills.
     Same day: artifacts interactive by default (§14.11), filter chips in the base block. -->

# Artifacts

Single-file HTML an agent writes for a human to read or operate: plans, reviews, reports, explainers, prototypes, throwaway editors. §1–12 give every artifact the same identity: tokens, fonts, colour meanings, components. This half decides the **structure**, and structure comes from the content.

The premise: markdown over about 50 lines of plan or 100 lines of anything is rarely read to the end. HTML gets read because it can use space, colour, and interaction to carry meaning. It costs 2 to 4× the tokens. Spend them where the reading or sharing pays it back.

Two failure modes to design against:

1. **Markdown with nicer fonts.** A long single column of headings and bullets.
2. **The template page.** Every artifact gets the same header, stat strip, and tab bar whatever it's about, and the content is squeezed into tables and cards. In September 2026 this described 13 of 13 tabbed artifacts. A review, an audit, and a plan should not share a layout.

The test for both: **could this layout hold a different type of content unchanged?** If yes, it came from a template, not from the content.

## 13. HTML or Markdown

Reach for HTML when any one applies:

| Trigger | Why HTML wins |
|---|---|
| **Comparison** | Options side by side, not stacked in a scroll |
| **Spatial information** | Diffs, flowcharts, timelines, call graphs. Position is the meaning |
| **Interactivity** | Sliders, toggles, state transitions the reader needs to feel |
| **Reference material** | Non-linear reading: collapsibles, jump links, a sticky contents list |
| **Colour as meaning** | Severity, status, syntax |
| **One-off editor** | Drag tickets, tune a prompt, flip flags, then export the result |
| **Shareability** | Specs for leadership, PR writeups, team reports. A link gets opened |
| **Length** | Past ~50 lines of plan or ~100 of anything, layout beats scrolling |

Stay in markdown for short conversational replies, code-only output, terminal instructions, quick disposable summaries, and anything that will be diffed in git.

## 14. Universal requirements

1. **One file.** All CSS in a `<style>` block, all JS in `<script>` blocks, all graphics inline SVG. No frameworks, CDN scripts, or build step. The only external requests are the font stylesheet from §3, and the page must still read on the fallback stacks.
2. **Declares its page type.** `<meta name="page-type" content="review">`, using a type from §17. The type decides the header, the lead element, and whether tabs or a stat strip belong.
3. **Leads with the type's main element.** Directly after the header comes the thing only this type of page has: the diff, the timeline, the diagram, the options side by side, the controls. Not a stat strip, not a tab bar, not a table of contents.
4. **Short on the surface, detailed underneath.** What's visible on load is about two screens at 1440×900. The full detail is still in the page, one click away: closed `<details>` for logs, full code and appendices, expandable rows, hover or click detail on diagram nodes and chart marks. Collapse rather than cut evidence, and don't hide it behind tabs.
5. **Answer first, in the type's form.** A PR head with the verdict, an incident head with duration and impact, a plan's summary cells, a question and a recommendation. A TL;DR paragraph where the type calls for one (§17), not on every page.
6. **Mobile-responsive.** Viewport meta tag. Grids collapse to one column under 720px. Nothing overflows horizontally at 400px.
7. **Same identity, different structure.** §2 colours, §3 type, ink as the accent, colour only for meaning, light and dark themes. Every artifact looks like the same family; no two page types have the same shape.
8. **Round-trips.** Anything editable has an export: "Copy as JSON", "Copy as markdown", "Copy as prompt". Without the copy step an editor is a demo.
9. **Reduced motion honoured.**
10. **Favicon.** Don't add a `<link rel="icon">`. The artifact server (artifacts-box) injects its own favicon into every HTML page it serves that has none, so all hosted artifacts share one icon.
11. **Interactive and intuitive by default.** Every artifact gives the reader at least one interaction that helps with its content, not decoration:

    | Content | Interaction |
    |---|---|
    | Findings, items, rows | Filter by severity or status, sort, a count that updates |
    | Diagram | Click or hover a node for its detail; highlight the path through it |
    | Steps, timeline | Expand each step; step through with keys |
    | Options | Toggle criteria and watch the recommendation hold or change |
    | Numbers | Hover a mark for its exact value; switch absolute vs relative |
    | Code, commands | Copy buttons |

    Intuitive means controls look clickable (button or chip styling, `cursor:pointer`, a visible hover and focus state), say what they do ("Show blocking only", not "Filter"), work by keyboard, and need no instructions. Everything still reads with JS off: interactions reveal or rearrange content that's already in the DOM.

## 15. Shells and views

The page type picks the shell (§17). Most pages need none of the navigation shells.

| Shell | Use when | Structure | Mobile |
|---|---|---|---|
| **Single page** (default) | The page does one job: most reviews, incidents, explainers, plans, comparisons | Type-specific header, then the lead element, then supporting sections. Optional sticky contents list for pages over two screens | One column |
| **Header + Tabs** | The content has 2–6 **genuinely separate views** a reader switches between: current vs proposed, one view per option, per-phase detail too big for one page | Header, sticky tab bar, one view at a time | Tabs scroll horizontally |
| **Split** | A list of things, each with detail: files in a large diff, modules, tickets, screens | 280px master list left, detail right, both scroll independently | List above detail |
| **Board** | Items in buckets: triage, audit verdicts, risk matrix, contact sheet | Full-width columns or grid, little prose | Columns stack |
| **Sidebar** | Tools with 7+ peer views: design-system reference, dashboards | 220px rail, one view at a time | Rail becomes a chip strip |
| **Deck** | Presenting | Full-viewport snap slides, arrow keys, counter | Same |

**Tabs are opt-in.** Before adding a tab bar, name the views. If they're "Overview, Details, Risks, Next steps", they're sections of one page, not separate views. Stack them.

**When tabs are right**, use the radio-state engine: hidden radios before the shell, labels in the tab bar, and `:checked ~` shows the matching view. It needs no JS to work; about a dozen lines add hash deep-links and `[` `]` keys (§18.2). Tabbed pages follow these rules:
- The header stays above the tab bar.
- Each view fits in two screens and opens with a one-line takeaway.
- Prev and next links at the bottom of each view.

## 16. Structural patterns

Native or CSS-only first. JS only for clipboard, live parameter binding, drag, hash sync, keyboard.

| Need | Pattern |
|---|---|
| Side by side | `grid-template-columns: repeat(N, 1fr); gap: 24px`, identical internal structure per column. One column under 720px |
| Diff | `.diff > .dl` from §18.1: a grid per line (gutter + content), `add`/`del` tints, long lines **wrap** (`pre-wrap`) instead of scrolling out of sight. A finding reads top to bottom: what's wrong in one or two sentences, the diff, then "Fails when" and "Fix" side by side (`.fails-fix`). Use `.annotated` (diff beside a margin note) only when the note is five lines or fewer |
| Risk map | One row per file, a bar or dots showing where the findings are, coloured by severity |
| Before / after | Two columns with the same frame, the change highlighted in both |
| Timeline | Vertical `::before` line, `::after` dot per entry, time in `label` role, blocked in `--danger`, done in `--ok` |
| Milestone track | A timeline whose entries each name their output and how it's verified, with status badges |
| Diagram | Inline `<svg>` with `viewBox`, `width: 100%`, labels in `label` role, hot path in `--accent`, a `<title>` for accessibility. Clicking a node reveals its detail |
| Filter | `.chips[data-target]` above the items, `data-tags` on each item (§18.1 script). Chip dot in a status hue when it filters by status |
| Numbered steps | `ol.steps > li` from §18.1: a counter badge, a one-line claim, the location, and the code in a collapsed `<details>`. Lists nested inside a step are plain lists |
| Controls + subject | Controls in a narrow column, the live subject large beside them, and the generated values in a code block with copy |
| Collapsible | `<details><summary>`, closed by default |
| Sticky contents | A short `nav` of jump links, `position: sticky`, for single pages over two screens |
| Views, tabs | Radio-state engine (§18.2), only when §15 says tabs |
| Stat strip | §7, only when §17 allows it and there are at least three real numbers the reader acts on |
| Severity, status | Badge in a semantic colour, or a 3px left edge. Never a filled block |
| Keep context | `position: sticky; top: 0` on table headers and section nav, but not on a table inside an `overflow-x: auto` wrapper (see §7 Table) |
| File tree, ASCII layout | A real `<pre>`, or `white-space: pre`. A plain `<div>` collapses every newline |
| Copy button | `navigator.clipboard.writeText`, label swaps to "Copied" for 1.5 s |

**CSS rules that prevent the recurring layout bugs.** Each one comes from a defect found in a shipped artifact, and `check.mjs` catches its symptom.

1. **Component selectors use `>`, never a bare descendant.** `.steps li` also styles an `<li>` inside a nested `<details>`: it gets the step grid, a step number, and its text crushed into the 36 px badge column. Write `.steps > li`. Symptom caught: *text crushed into a narrow column*.
2. **Rows with a side panel use `align-items: start`.** A grid row stretches every cell to its tallest one, so a short diff next to a long note becomes a tall, mostly empty panel. Symptom caught: *panel stretched far past its content*.
3. **Long code lines wrap; horizontal scrolling is only for `pre`, tables, `.tbl`, and `.scroll`.** A scrolling diff hides the end of every long line, usually the part the finding is about. Symptom caught: *lines cut off inside a scrolling box*.
4. **Grid columns that hold text are `minmax(0, 1fr)`,** so a long token wraps inside its column instead of pushing the column wider. For file paths, put `<wbr>` after each `/` so they break between segments (`phase5/<wbr>ReviewService.java`), not mid-word. Inline `code` of up to ~20 characters never wraps (base block); give longer tokens `class="long"`. Symptom caught: *short code split across two lines*.
5. **Side-by-side only for comparable heights.** A 300 px note beside a 6-line diff leaves an empty column the height of the note. If one side is much longer, stack them: text above or below, full width. Symptom caught: *side-by-side columns of very different heights*.
6. **SVG diagrams are laid out on a grid, not by eye.**
   - Every label sits inside the `viewBox`; text outside it is clipped silently.
   - A label is centred (`text-anchor="middle"`) on the connector or column it names. A left-aligned label under a centred connector reads as belonging to its neighbour.
   - Connectors stop at a box edge and never pass through text.
   - Text inside a box keeps at least 12 px from every edge. Make boxes wide enough for their longest label.
   - A marker sits on the thing it qualifies: a gate goes on the arrow it gates, not floating beside it.
   - Vertical gaps between rows stay small (about 24–32 px), so the diagram doesn't carry dead space.
   - **A wide diagram gets a narrow layout.** Anything wider than about 600 px of content is drawn twice: the wide SVG (`.wide-only`) and a vertical one with the same boxes stacked (`.narrow-only`), swapped at 720 px. Never make a phone reader scroll a shrunken diagram sideways; the lead element must be readable at 400 px. Symptom caught: *diagram must be scrolled sideways*.
   - Symptoms caught: *label outside the viewBox*, *connector through a label*, *label overflows its box*, *labels overlap*. Alignment and gaps are caught only in the screenshot review.

## 17. Page types

Pick the type first. It sets everything below. The examples at [thariqs.github.io/html-effectiveness](https://thariqs.github.io/html-effectiveness/) show each type done well. They use another palette; copy the structure, not the styling.

| Type (`page-type`) | Header | Leads with | Shell | Tabs | Stat strip | Example |
|---|---|---|---|---|---|---|
| `exploration` (options, brainstorm) | The question and the decision criteria | The options side by side, identical sections per option: problem, sketch, fit, one risk | Single, or Board for 4+ | No | No | 01, 02 |
| `plan` | Eyebrow (ticket), the ask in one line, 3–4 summary cells (target, phases, blocked) | Milestone track: each milestone's output and verification | Single | Only for 2–3 big separate views (e.g. current vs proposed) | Summary cells only | 16 |
| `review` (PR, branch, adversarial) | PR head: repo, `base...head`, author, +/−, verdict badge | Findings by severity, each pinned to its diff lines; a risk map for 4+ files | Single, or Split for 6+ files | No | No | 03 |
| `pr-writeup` | PR head, the motivation in two sentences | Before / after | Single | No | No | 17 |
| `explainer` (module map, feature, concept) | Repo or topic line and a one-sentence summary | The diagram (with the hot path), or an interactive demo for a concept | Single | No | No | 04, 14, 15 |
| `incident` | Incident ID, severity, duration, TL;DR | The timeline | Single with sticky contents | No | No | 12 |
| `status` | Period and a TL;DR | Blockers with owners, and the stat strip | Single | No | Yes | 11 |
| `audit` (inventory, cleanup, assessment) | The question and the verdict | A board or matrix of items by verdict (keep, change, remove), each with evidence | Board or Single | When there are separate dimensions | If the counts are real | — |
| `design-system` | System name and source paths | Tokens rendered as themselves | Sidebar | Rail | No | 05, 06 |
| `prototype` (animation, interaction) | One line on what's being tuned | The controls and the live subject | Single or Split | No | No | 07, 08 |
| `diagram` (figure sheet, flowchart) | Title | The figures, each with a copy-SVG button | Single | No | No | 10, 13 |
| `editor` (triage, flags, prompt tuner) | The task and the export button | The editing controls | Single or Board | No | No | 18, 19, 20 |
| `deck` | Title slide | One idea per slide | Deck | No | No | 09 |

**The lead element is required** and must appear on the first screen. `check.mjs` fails a page whose declared type's lead element is missing or starts below the first 1.25 screens. It warns when tabs or a stat strip appear on a type that doesn't call for them.

## 18. Base block and starters

§18.1 is the only part every artifact shares: tokens, fonts, base elements, and components. §18.2 is added only for tabbed pages. §18.3 gives each page type its header and lead element. Start from the starter for your type, not from another artifact.

### 18.1 Base block

```html
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="page-type" content="{{type from §17}}">
<title>{{Title}}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&family=Geist+Mono:wght@400;500&display=swap" rel="stylesheet">
<style>
  :root {
    --page:#fafafa; --surface:#ffffff; --well:#f4f4f5; --rule:#ebebeb; --rule-strong:#d4d4d8;
    --ink:#171717; --ink-soft:#52525b; --ink-faint:#80808a;
    --accent:#171717; --accent-active:#000; --accent-soft:rgba(23,23,23,.08); --on-accent:#fff;
    --danger:#c0172f; --warn:#a35200; --ok:#157f3c;
    --sans:"Geist","Inter","Segoe UI",-apple-system,system-ui,sans-serif;
    --mono:"Geist Mono","JetBrains Mono","Cascadia Code",Consolas,ui-monospace,monospace;
  }
  :root { color-scheme: light dark; } :root[data-theme="light"] { color-scheme: light; } :root[data-theme="dark"] { color-scheme: dark; }   /* native scrollbars and form controls follow the theme */
  @media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) {
    --page:#0a0a0a; --surface:#111111; --well:#1a1a1a; --rule:#242424; --rule-strong:#3a3a3a;
    --ink:#ededed; --ink-soft:#a1a1a1; --ink-faint:#7a7a82;
    --accent:#ededed; --accent-active:#fff; --accent-soft:rgba(237,237,237,.12); --on-accent:#0a0a0a;
    --danger:#ff6b6b; --warn:#f2a33a; --ok:#4ac776;
  } }
  :root[data-theme="dark"] {
    --page:#0a0a0a; --surface:#111111; --well:#1a1a1a; --rule:#242424; --rule-strong:#3a3a3a;
    --ink:#ededed; --ink-soft:#a1a1a1; --ink-faint:#7a7a82;
    --accent:#ededed; --accent-active:#fff; --accent-soft:rgba(237,237,237,.12); --on-accent:#0a0a0a;
    --danger:#ff6b6b; --warn:#f2a33a; --ok:#4ac776;
  }
  @media (prefers-reduced-motion: reduce) { *,*::before,*::after { transition:none!important; animation:none!important; scroll-behavior:auto!important; } }

  * { box-sizing:border-box; }
  body { margin:0; background:var(--page); color:var(--ink); font:17px/1.6 var(--sans);
         font-kerning:normal; text-rendering:optimizeLegibility; -webkit-font-smoothing:antialiased; }
  body.tool { font:15px/1.5 var(--sans); }          /* reviews, editors, prototypes, audits */
  .page { max-width:1100px; margin:0 auto; padding:40px 32px 56px; }
  header.page-head { margin:0 0 32px; }
  section { margin:0 0 40px; }

  h1,h2 { font-family:var(--sans); font-weight:600; }
  h1 { font-size:34px; line-height:1.15; letter-spacing:-.035em; margin:0 0 6px; }
  h2 { font-size:26px; line-height:1.2; letter-spacing:-.025em; margin:0 0 12px; }
  h3 { font:600 17px/1.35 var(--sans); letter-spacing:-.01em; margin:0 0 8px; }
  p { margin:0 0 12px; }
  a { color:var(--accent); text-decoration-color:color-mix(in srgb, var(--accent) 40%, transparent); text-underline-offset:3px; }   /* links are ink, so the underline is what marks them */
  a:hover { text-decoration-color:var(--accent); }
  .meta { font:13px/1.5 var(--sans); color:var(--ink-faint); }
  .label, .eyebrow { font:500 12.5px/1.3 var(--sans); color:var(--ink-soft); }
  .badge { display:inline-block; font:500 12px/1 var(--sans); padding:4px 8px; border-radius:999px; color:var(--ink-soft); white-space:nowrap;
           background:color-mix(in srgb, currentColor 10%, transparent); box-shadow:inset 0 0 0 1px color-mix(in srgb, currentColor 30%, transparent); }
  .blocking { color:var(--danger); } .attention { color:var(--warn); } .safe { color:var(--ok); } .question { color:var(--accent); }
  code,pre { font-family:var(--mono); font-size:13px; font-variant-ligatures:none; background:var(--well); border-radius:6px; }
  code { padding:2px 5px; white-space:nowrap; }                 /* short tokens (flags, names) never split: "-" / "e" */
  code.long { white-space:normal; overflow-wrap:anywhere; }     /* long tokens (paths, dotted names) may wrap inside narrow columns */
  pre { padding:16px; overflow-x:auto; line-height:1.55; position:relative; }
  pre code { padding:0; background:none; overflow-wrap:normal; }
  button { font:500 15px var(--sans); color:var(--ink); background:var(--surface); border:1px solid var(--rule-strong); border-radius:6px; padding:0 16px; height:36px; cursor:pointer; }
  button:active { background:var(--well); transform:scale(.98); }
  :focus-visible { outline:2px solid var(--accent); outline-offset:2px; }
  button:hover { border-color:var(--ink-faint); }
  button.primary { background:var(--accent); color:var(--on-accent); border-color:var(--accent); }
  /* Filter chips (§14.11): <div class="chips" data-target=".finding"><button class="chip" data-filter="blocking" aria-pressed="false">…</button></div>
     filter items carrying data-tags="blocking …". */
  .chips { display:flex; flex-wrap:wrap; gap:8px; margin:0 0 16px; }
  .chip { display:inline-flex; align-items:center; gap:6px; height:28px; padding:0 12px; border-radius:999px; font:500 12.5px/1 var(--sans); color:var(--ink-soft); }
  .chip[aria-pressed="true"] { background:var(--accent-soft); border-color:var(--accent); color:var(--accent); }
  .chip > .n { color:var(--ink-faint); font-variant-numeric:tabular-nums; }
  .chip.dot::before { content:""; width:8px; height:8px; border-radius:50%; background:var(--c, var(--ink-faint)); flex:none; }
  [hidden] { display:none !important; }
  .copy { position:absolute; top:8px; right:8px; height:28px; padding:0 10px; font-size:13px; }
  details { border:1px solid var(--rule); border-radius:8px; padding:0 16px; margin:12px 0; background:var(--surface); font:15px/1.5 var(--sans); }
  summary { cursor:pointer; padding:12px 0; font:600 15px var(--sans); }
  .tbl { overflow-x:auto; border:1px solid var(--rule); border-radius:8px; background:var(--surface); }
  table { font:13px/1.5 var(--sans); border-collapse:collapse; width:100%; }
  th { font:500 12.5px/1.3 var(--sans); color:var(--ink-soft); text-align:left; padding:10px 12px; border-bottom:1px solid var(--rule-strong); background:var(--page); }
  td { padding:10px 12px; border-bottom:1px solid var(--rule); vertical-align:top; }
  td.num,th.num { text-align:right; font-variant-numeric:tabular-nums; }
  svg text { font-family:var(--sans); fill:var(--ink-soft); }

  /* Lead-element components (§16). Selectors use ">" so nested lists and blocks inside them don't inherit layout or counters. */
  .annotated { display:grid; grid-template-columns:minmax(0,1fr) 300px; align-items:start; }   /* code or figure + a SHORT margin note (≤ 5 lines) */
  .annotated > .note { padding:14px 16px; border-left:1px solid var(--rule); font:14px/1.5 var(--sans); }
  .diff { font:12.5px/20px var(--mono); font-variant-ligatures:none; background:var(--surface); padding:8px 0; }
  .diff > .dl { display:grid; grid-template-columns:48px minmax(0,1fr); white-space:pre-wrap; overflow-wrap:anywhere; }   /* long lines wrap, never clip */
  .diff > .dl > .ln { color:var(--ink-faint); text-align:right; padding-right:10px; user-select:none; }
  .diff > .dl.add { background:color-mix(in srgb, var(--ok) 10%, transparent); }
  .diff > .dl.del { background:color-mix(in srgb, var(--danger) 10%, transparent); }
  .diff > .dl.hunk { color:var(--ink-soft); background:var(--well); }
  .diff > .dl.hit { box-shadow:inset 3px 0 var(--warn); }
  ol.steps { list-style:none; padding:0; margin:0; counter-reset:step; border-top:1px solid var(--rule); }
  ol.steps > li { display:grid; grid-template-columns:36px minmax(0,1fr); gap:14px; padding:16px 0; border-bottom:1px solid var(--rule); counter-increment:step; }
  ol.steps > li::before { content:counter(step); font:600 13px/28px var(--sans); text-align:center; width:28px; height:28px; border-radius:50%; border:1px solid var(--rule-strong); color:var(--ink-soft); }
  .timeline { position:relative; padding-left:28px; }
  .timeline::before { content:""; position:absolute; left:7px; top:6px; bottom:6px; width:2px; background:var(--rule-strong); }
  .timeline > .entry { position:relative; padding:0 0 20px; }
  .timeline > .entry::before { content:""; position:absolute; left:-27px; top:6px; width:12px; height:12px; border-radius:50%; background:var(--surface); border:2px solid var(--rule-strong); }
  .timeline > .entry.done::before { background:var(--ok); border-color:var(--ok); } .timeline > .entry.blocked::before { border-color:var(--danger); }
  .fails-fix { display:grid; grid-template-columns:repeat(2, minmax(0,1fr)); gap:16px 24px; }   /* two short, comparable blocks under a diff */
  .fails-fix > div > .label { display:block; margin:0 0 4px; }
  .scroll { overflow-x:auto; }   /* the only non-table place horizontal scrolling is allowed */
  .narrow-only { display:none; }   /* pair a wide diagram (.wide-only) with a vertical one (.narrow-only) */

  /* Opt-in pieces: keep only what the page uses. */
  .tldr { border-left:3px solid var(--accent); background:var(--surface); padding:14px 20px; }
  .stats { display:grid; grid-template-columns:repeat(auto-fit,minmax(150px,1fr)); gap:1px; background:var(--rule); border:1px solid var(--rule); border-radius:8px; overflow:hidden; }
  .stat { background:var(--surface); padding:14px 16px; }
  .stat .n { font:600 28px/1.1 var(--sans); letter-spacing:-.03em; font-variant-numeric:tabular-nums; }
  .stat .l { font:500 12.5px/1.3 var(--sans); color:var(--ink-soft); margin-top:6px; }

  @media (max-width:720px) { .wide-only { display:none; } .narrow-only { display:block; } }
  @media (max-width:900px) { .annotated, .fails-fix { grid-template-columns:1fr; } .annotated > .note { border-left:0; border-top:1px solid var(--rule); } }
  @media (max-width:720px) { .page { padding:24px 16px 40px; } h1 { font-size:28px; }
    .stats { grid-template-columns:1fr 1fr; } .stat:last-child:nth-child(odd) { grid-column:1 / -1; } }
</style>
</head>
<body>
<div class="page">
  <!-- §18.3 starter for your type goes here -->
</div>
<script>
  document.querySelectorAll('[data-copy]').forEach(b => b.addEventListener('click', () => {
    navigator.clipboard.writeText(document.getElementById(b.dataset.copy).innerText);
    const t = b.textContent; b.textContent = 'Copied'; setTimeout(() => b.textContent = t, 1500);
  }));
  // Filter chips: one active chip per group; clicking it again shows everything.
  document.querySelectorAll('.chips[data-target]').forEach(group => group.addEventListener('click', e => {
    const chip = e.target.closest('.chip'); if (!chip) return;
    const on = chip.getAttribute('aria-pressed') !== 'true';
    group.querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', String(c === chip && on)));
    document.querySelectorAll(group.dataset.target).forEach(el =>
      el.hidden = on && !(el.dataset.tags || '').split(' ').includes(chip.dataset.filter));
  }));
</script>
</body>
</html>
```

### 18.2 Tabs add-on (only when §15 says tabs)

```html
<style>
  .nav-radio { position:absolute; opacity:0; pointer-events:none; }
  .tabs { position:sticky; top:0; z-index:2; display:flex; gap:4px; background:var(--page); border-bottom:1px solid var(--rule); overflow-x:auto; overflow-y:hidden; scrollbar-width:none; margin:0 0 32px; }
  .tabs::-webkit-scrollbar { display:none; }
  .tabs label { display:flex; align-items:center; gap:8px; padding:10px 14px; margin-bottom:-1px; cursor:pointer; white-space:nowrap; font:500 15px/1.3 var(--sans); color:var(--ink-soft); border-bottom:2px solid transparent; }
  .view { display:none; animation:fade 200ms cubic-bezier(.16,1,.3,1); } @keyframes fade { from { opacity:0; } }
  .takeaway { font:15px/1.5 var(--sans); color:var(--ink-soft); margin:0 0 24px; }
  /* one line per view in each block */
  #v-a:checked ~ .page #a, #v-b:checked ~ .page #b { display:block; }
  #v-a:checked ~ .page label[for="v-a"], #v-b:checked ~ .page label[for="v-b"] { color:var(--ink); border-bottom-color:var(--accent); }
</style>
<!-- radios go before .page: <input class="nav-radio" type="radio" name="view" id="v-a" checked> -->
<script>
  const radios = [...document.querySelectorAll('.nav-radio')];
  const fromHash = () => { const r = location.hash && document.getElementById(location.hash.slice(1)); if (r) r.checked = true; };
  addEventListener('hashchange', fromHash); fromHash();
  radios.forEach(r => r.addEventListener('change', () => history.replaceState(null, '', '#' + r.id)));
  addEventListener('keydown', e => { if (e.target.matches('input, textarea, select')) return;
    const i = radios.findIndex(r => r.checked), d = { ']': 1, '[': -1 }[e.key]; if (d && radios[i + d]) location.hash = '#' + radios[i + d].id; });
</script>
```

### 18.3 Starters

Each starter is the header plus the lead element for one type. Add the CSS each one needs from §16. Keep the header as small as the type allows.

**`review`**, a PR head then findings on the diff:
```html
<header class="page-head">
  <div class="eyebrow">{{repo}} · {{base}}...{{head}}</div>
  <h1>{{PR title}}</h1>
  <p class="meta">{{author}} · {{n}} files · <span class="safe">+{{add}}</span> <span class="blocking">−{{del}}</span> · <span class="badge blocking">request changes</span></p>
</header>
<section class="findings">                      <!-- lead element -->
  <div class="chips" data-target=".finding">
    <button class="chip dot" style="--c:var(--danger)" data-filter="blocking" aria-pressed="false">Blocking <span class="n">{{n}}</span></button>
    <button class="chip dot" style="--c:var(--warn)" data-filter="risk" aria-pressed="false">At risk <span class="n">{{n}}</span></button>
  </div>
  <article class="finding" id="f1" data-tags="blocking">
    <h3><span class="badge blocking">blocking</span> {{one-line problem}}</h3>
    <p>{{What's wrong, in one or two sentences.}}</p>
    <div class="diff"><div class="dl hunk"><span class="ln"></span>{{file}}</div><div class="dl add hit"><span class="ln">{{n}}</span>+{{line}}</div></div>
    <div class="fails-fix">
      <div><span class="label">Fails when</span>{{input or sequence}}</div>
      <div><span class="label">Fix</span>{{concrete change}}</div>
    </div>
  </article>
</section>
<section><h2>Risk map</h2>…one row per file…</section>
```

**`explainer`**, a one-line summary then the diagram:
```html
<header class="page-head">
  <div class="eyebrow">{{repo or topic}}</div>
  <h1>{{How X works}}</h1>
  <p>{{One sentence: what it does and for whom.}}</p>
</header>
<figure class="diagram">                        <!-- lead element -->
  <svg viewBox="0 0 960 320" width="100%" role="img"><title>{{diagram summary}}</title>…boxes, arrows, hot path in var(--accent)…</svg>
</figure>
<section><h2>Trace one request</h2><ol class="steps">…badge, claim, file:line, &lt;details&gt; with the code…</ol></section>
```

**`incident`**, the incident head then the timeline:
```html
<header class="page-head">
  <div class="eyebrow">{{INC-id}} · <span class="badge blocking">sev {{n}}</span> · {{duration}}</div>
  <h1>{{What broke}}</h1>
  <div class="tldr"><p>{{Impact, cause, and whether it's fixed, in one paragraph.}}</p></div>
</header>
<section class="timeline">…one entry per event, time in label role…</section>   <!-- lead element -->
```

**`plan`**, the ask and summary cells, then the milestone track:
```html
<header class="page-head">
  <div class="eyebrow">{{ticket}}</div>
  <h1>{{What we'll build}}</h1>
  <p>{{The ask, in one line.}}</p>
  <div class="stats">…3–4 cells: target date, phases, blocked…</div>
</header>
<section class="milestones">…each milestone: output, verification, status badge…</section>   <!-- lead element -->
<section><h2>Architecture</h2><svg…></svg></section>
```

**`exploration`**, the question and criteria, then the options:
```html
<header class="page-head">
  <h1>{{The decision}}</h1>
  <p>Criteria: {{criteria}}. Recommendation: <strong>{{option}}</strong>.</p>
</header>
<section class="options" style="display:grid;grid-template-columns:repeat(3,1fr);gap:24px">   <!-- lead element -->
  <article>…same sections in the same order for every option…</article>
</section>
```

**`audit`**, the question and verdict, then a board of items by verdict:
```html
<header class="page-head">
  <h1>{{What was audited}}</h1>
  <p>{{Verdict in one sentence.}}</p>
</header>
<section class="board" style="display:grid;grid-template-columns:repeat(3,1fr);gap:24px">   <!-- lead element -->
  <div><h3><span class="badge safe">keep</span></h3>…items, each with its evidence…</div>
  <div><h3><span class="badge attention">change</span></h3>…</div>
  <div><h3><span class="badge blocking">remove</span></h3>…</div>
</section>
```

**`editor`**, the task and the export, then the controls:
```html
<header class="page-head" style="display:flex;justify-content:space-between;align-items:baseline;gap:16px">
  <h1>{{Triage the backlog}}</h1><button class="primary" data-copy="export">Copy as JSON</button>
</header>
<section class="controls">…draggable cards, toggles, or fields…</section>   <!-- lead element -->
<pre id="export" hidden></pre>
```

For `status`, `pr-writeup`, `prototype`, `diagram`, `design-system`, and `deck`, build the header and the lead element from the §17 row. The matching example page shows the structure.

## 19. Workflow

- **Ask what it's for.** Purpose and audience decide the page type. A plan for the author and a plan for leadership are different artifacts.
- **Pick the page type, then build its lead element first.** Write the diff, timeline, diagram, or controls before any prose. The header comes second, and it's the type's header, not a generic one.
- **Don't start from another artifact.** Start from the §18.3 starter for the type. Copying an older page copies its structure too.
- **For explorations, vary the options.** "Vary layout, tone, and density." Options that look alike can't be compared.
- **Chain artifacts.** Brainstorm → plan → micro-app for the painful section, one file per stage, `NN-stage-topic.html`. Implement the approved plan in a fresh session that starts from these files.
- **Every step names an output or a check.** Each milestone states what exists when it's done and how that's verified.
- **Pull tokens, don't invent them.** A project with its own design system supplies the tokens (see `matching-your-style.md`). Otherwise use §2 and §3.
- **Pretty is not proof.** Find the claim the reader would challenge and put it where they'll see it first.
- **Stay scoped.** Prototype the one animation asked about; explain the one module.
- **Verify, then upload.** Run `check.mjs` until it passes. Then **read every full-page screenshot it saves, top to bottom** (each view at 1440, light and dark at 400) and write down what you see against the §20 screenshot list. Fix, rerun, and look again. Click every control and copy button. Then upload a draft with the `publish` skill. Make it public only when the user says "publish" in that turn.

## 20. Review checklist

`node ~/.agents/skills/html-artifacts/scripts/check.mjs <file> --out <dir>` checks the items marked ✓auto and saves full-page screenshots. Check the rest by reading those screenshots; an artifact isn't done until you have.

- [ ] **Page type declared** in `<meta name="page-type">`, from §17. ✓auto
- [ ] **Lead element first.** The type's main element is present and on the first screen. ✓auto
- [ ] **Sameness test.** Swap in content of a different type: would this layout still fit? If yes, rebuild from the starter.
- [ ] **Tabs earned.** Tabs only for 2–6 genuinely separate views; otherwise one page. ✓auto (warns)
- [ ] **Stats earned.** A stat strip only where §17 allows it, with at least three real numbers the reader acts on. No filler tiles. ✓auto (warns on type)
- [ ] **Short surface, full detail.** About two screens visible on load; the complete evidence is in the page behind `<details>`, expandable rows, or hover detail, not cut.
- [ ] **Interactive.** At least one interaction that serves the content (§14.11), clicked and working; controls labelled with what they do and reachable by keyboard.
- [ ] **One file.** Zero `<script src>`; the only `<link>` elements are the §3 fonts. ✓auto
- [ ] **No own favicon.** No `<link rel="icon">`; the server injects one (§14.10). ✓auto
- [ ] **Not AI-default.** No gradients, indigo, violet, warm ivory, emoji, glass, centred hero, tracked uppercase eyebrows, or a brand hue. ✓auto (emoji)
- [ ] **Type is right.** Geist everywhere except code (Geist Mono): 17px body for documents, 15px for tools, nothing heavier than 600.
- [ ] **Vectors only.** Diagrams and icons are inline SVG with a `<title>`.
- [ ] **Colour has a key.** Every chromatic colour maps to a stated meaning. Three maximum (danger, warn, ok); everything else is ink.
- [ ] **Responsive.** No horizontal scroll at 400px on any view with every `<details>` open, checked with the real content. ✓auto
- [ ] **No layout defects.** No text crushed into a narrow column, no panel stretched far past its content, no code lines cut off in a scrolling box, no side-by-side columns of very different heights (§16 CSS rules). ✓auto
- [ ] **Diagrams are clean.** SVG labels inside the viewBox, clear of connectors, inside their boxes, not overlapping each other. ✓auto. Labels centred on the connector or box they name, and markers placed on the thing they qualify (a gate on its arrow). By eye
- [ ] **Screenshot review done.** Every full-page screenshot read top to bottom, checking: numbering and counters in order, columns aligned, no large empty areas, nothing cut off, text readable in dark mode, spacing even between repeated items.
- [ ] **Dark mode renders.** ✓auto (background changes); contrast by eye.
- [ ] **Round-trip works.** Every editable state has a working export.
