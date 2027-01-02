<!-- DESIGN.md §13–20, kept in the html-artifacts skill so they load only when an artifact is being built.
     Section numbers are unchanged. §1–12 (tokens, type, layout, components) live in ~/.claude/DESIGN.md and apply to every artifact.
     2026-09-25 rework: the page type decides the structure; tabs and stat strips are opt-in; §18 is a base block plus per-type starters.
     2026-10-29 refresh (retired 2026-12-19): teal and Inter replaced by the monochrome "Ink" palette and Geist.
     2026-12-19 rework: Riso x Pressroom replaces Ink — Broadsheet/Night canvases, cobalt and a pink print spot, rounded squares, 2px rules, hard offset shadows. §17.1 adds composition variants and §16.1 dynamic recipes so artifacts stop sharing one static skeleton.
     2026-12-19 (2): Broadsheet page moved from warm paper to near-white (#f7f7f5, surface #ffffff); type moved to Riso faces — Bricolage Grotesque display, Inter Tight body, JetBrains Mono mono in both themes; stat strips are no longer a page-type default — use only when 3+ real numbers are the answer.
     2026-12-27: Clean sheet replaces Riso — Archivo and Spline Sans Mono, vermilion action, --ask for questions, 2px corners, no offset shadows.
     2026-12-23: interactive visuals have a minimum per page type (§14.11), check.mjs operates the page to count them, and visual-parts.html holds ready-made ones. -->

# Artifacts

> **For house-design pages only.** Use this file when the request asks for the house design system. For any other page, only §13, §14.4, §14.11, §16.1 and the accessibility and export rules apply; its look and skeleton are its own.

Single-file HTML an agent writes for a human to read or operate: plans, reviews, reports, explainers, prototypes, throwaway editors. §1–12 give every artifact the same identity: tokens, fonts, colour meanings, components. This half decides the **structure**, and structure comes from the content.

The premise: markdown over about 50 lines of plan or 100 lines of anything is rarely read to the end. HTML gets read because it can use space, colour, and interaction to carry meaning. It costs 2 to 4× the tokens. Spend them where the reading or sharing pays it back.

Three failure modes to design against:

1. **Markdown with nicer fonts.** A long single column of headings and bullets.
2. **The template page.** Every artifact gets the same header, stat strip, and tab bar whatever it's about, and the content is squeezed into tables and cards.
3. **The static wall.** A page that's pretty on first scroll but has nothing to operate, vary, or step through. Content that could be filtered, sorted, compared, or expanded sits frozen.

The test for all three: **could this layout hold a different type of content unchanged, and does anything on it respond to the reader?** If yes, rebuild from the type's starter (§18.3) and add an interaction from §16.1.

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
2. **Declares its page type.** `<meta name="page-type" content="review">`, using a type from §17. The type decides the header, the lead element, and whether tabs belong. Stat strips are optional on every type.
3. **Leads with the type's main element.** Directly after the header comes the thing only this type of page has: the diff, the timeline, the diagram, the options side by side, the controls. Not a stat strip, not a tab bar, not a table of contents.
4. **Short on the surface, detailed underneath.** What's visible on load is about two screens at 1440×900. The full detail is still in the page, one click away: closed `<details>` for logs, full code and appendices, expandable rows, hover or click detail on diagram nodes and chart marks. Collapse rather than cut evidence, and don't hide it behind tabs. "Short" means little prose: the visuals stay open and visible.
5. **Answer first, in the type's form.** A PR head with the verdict, an incident head with duration and impact, a question and a recommendation. A TL;DR paragraph where the type calls for one (§17), not on every page.
6. **Mobile-responsive.** Viewport meta tag. Grids collapse to one column under 720px. Nothing overflows horizontally at 400px.
7. **Same identity, different structure.** §2 colours, §3 type, 2px corners, vermilion action, ink prose, colour only for meaning, light and dark themes. Every artifact looks like the same family; no two page types share a shape, and no two artifacts of the same type share a variant if a different one fits (§17.1).
8. **Round-trips.** Anything editable has an export: "Copy as JSON", "Copy as markdown", "Copy as prompt". Without the copy step an editor is a demo.
9. **Reduced motion honoured.**
10. **Favicon.** Don't add a `<link rel="icon">`. The artifact server (artifacts-box) injects its own favicon into every HTML page it serves that has none, so all hosted artifacts share one icon.
11. **Visual and interactive by default.** Every main claim gets its own visual that the reader can operate, in the first version. Prose is captions. The fewest interactive visuals per type, enforced by `check.mjs`:

    | Page type | Minimum |
    |---|---|
    | `plan`, `audit` | 4 |
    | `exploration`, `explainer`, `incident`, `status` | 3 |
    | `pr-writeup`, `deck` | 2 |
    | `review`, `prototype`, `diagram`, `editor` | 1 |
    | `design-system` | 0 |

    It's a floor: most plans and audits have more claims than that. A visual draws something (SVG, canvas, or marks sized or placed by data) and changes when a control or mark is used. Tables, filter rows, `<details>` and hover-only CSS don't count. Every visual carries real data; without numbers, use a graph, stepper or matrix instead of inventing some. Interactions by content:

    | Content | Interaction |
    |---|---|
    | Findings, items, rows | Filter by severity or status, sort, a live count, expand evidence in place |
    | Diagram | Click or hover a node for its detail; highlight the path through it; step the path |
    | Steps, timeline | Expand each step; step through with keys; jump to an entry |
    | Options | Toggle criteria, weight them with sliders, watch the recommendation hold or change |
    | Numbers | Hover a mark for its exact value; switch absolute vs relative; sort bars |
    | Code, commands | Copy buttons; toggle diff context; wrap toggle for wide lines |
    | Tables, matrices | Sort columns, filter rows, click a row for detail, sticky header where valid |

    Intuitive means controls look clickable (button or chip styling, `cursor:pointer`, a visible hover and focus state), say what they do ("Show blocking only", not "Filter"), work by keyboard, and need no instructions. Everything still reads with JS off: interactions reveal or rearrange content that's already in the DOM, and drawn visuals keep their data in a table (the ready-made parts do both).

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

Native or CSS-only first. JS only for clipboard, live parameter binding, drag, hash sync, keyboard, sorting.

| Need | Pattern |
|---|---|
| Side by side | `grid-template-columns: repeat(N, 1fr); gap: 24px`, identical internal structure per column. One column under 720px |
| Diff | `.diff > .dl` from §18.1: a grid per line (gutter + content), `add`/`del` tints, long lines **wrap** (`pre-wrap`) instead of scrolling out of sight. A finding reads top to bottom: what's wrong in one or two sentences, the diff, then "Fails when" and "Fix" side by side (`.fails-fix`). Use `.annotated` (diff beside a margin note) only when the note is five lines or fewer |
| Risk map | One row per file, a bar or dots showing where the findings are, coloured by severity, click a row to jump to its finding |
| Before / after | Two columns with the same frame, the change highlighted in both; a toggle that holds one still while the other fades is optional |
| Timeline | Vertical 2px line, 12px square dot per entry, time in `label` role, blocked in `--danger`, done in `--ok`. Each entry can carry `<details>` with its log |
| Milestone track | A timeline whose entries each name their output and how it's verified, with status badges |
| Diagram | Inline `<svg>` with `viewBox`, `width: 100%`, labels in `label` role, hot path in `--accent`, a `<title>` for accessibility. Clicking a node reveals its detail; a step control walks the hot path |
| Filter | `.chips[data-target]` above the items, `data-tags` on each item (§18.1 script). Chip dot in a status hue when it filters by status; a live count line beside or under the chips |
| Numbered steps | `ol.steps > li` from §18.1: a square counter badge, a one-line claim, the location, and the code in a collapsed `<details>`. Lists nested inside a step are plain lists |
| Controls + subject | Controls in a narrow column, the live subject large beside them, and the generated values in a code block with copy |
| Collapsible | `<details><summary>`, closed by default for appendices and logs |
| Sticky contents | A short `nav` of jump links, `position: sticky`, for single pages over two screens |
| Views, tabs | Radio-state engine (§18.2), only when §15 says tabs |
| Stat strip | §7 and §18.1; optional, never default. Only when three or more real numbers are themselves the answer and the reader acts on them; 1–2 tiles is a warning |
| Severity, status | Tinted badge (1.5px ink border, soft semantic tint, ink text), or a 4px left edge on a single panel (never on list rows), or inline semantic text. Never a filled block |
| Lead panel | `.lead-panel`: `--surface`, 2px `--rule-strong`, radius 2px, 6px `--accent` top edge. One or two per view, never repeated cards |
| TL;DR | `.tldr`: `--surface`, 2px `--rule-strong` frame, 6px `--accent` left edge, radius `0 2px 2px 0`, `body-lg`. One paragraph |
| Mark | `<mark>` with `--accent-soft` background, `--ink` text, 2px radius, 0 4px padding. One marked phrase per section |
| Callout / note | `.note`: 4px `--warn` left edge, 8% warn tint, radius `0 2px 2px 0`, padding `12px 16px`. Holds the caveat or weak claim up front |
| Keep context | `position: sticky; top: 0` on table headers and section nav, but not on a table inside an `overflow-x: auto` wrapper (see §7 Table) |
| File tree, ASCII layout | A real `<pre>`, or `white-space: pre`. A plain `<div>` collapses every newline |
| Copy button | `navigator.clipboard.writeText`, label swaps to "Copied" for 1.5 s |

### 16.1 Dynamic recipes

Pick interactions that serve the content, not decoration. §14.11 sets the minimum. Copy buttons and filter chips are in the §18.1 script. Twenty-eight parts, seven of them for CI, testing and releases, are ready to use in [visual-parts.html](visual-parts.html), whose index says what each one fits: write a claim and a table, run `scripts/add-parts.mjs`, and the part draws itself. Mix the layouts too: one `panel` for the main visual, `side` and `visual-pair` for the rest. Don't use one part more than twice on a page, or the same set as the last artifact. Write other visuals yourself inside `<figure class="visual" data-visual="name">`.

| Recipe | Content it fits | Behaviour |
|---|---|---|
| **Filter + live count** | Findings, audit items, triage, matrices | Chips toggle tags; items without any active tag hide; "Showing n of m" updates; clicking the active chip clears it. `aria-pressed`, works by keyboard. |
| **Sort by column** | Tables, risk maps, rankings | Header buttons toggle ascending/descending, `aria-sort`, arrow glyph (text, not emoji), stable for ties. Numbers sort numerically via `data-value`. |
| **Expand in place** | Findings, steps, timeline entries | `<details>` holds the evidence, or a row click reveals the diff/log directly under the row. Closed detail is not missing detail. |
| **Step through** | Diagrams, timelines, walkthroughs, plans | Prev/next controls move a `data-current` index across a list; the current item gets an accent edge, the rest muted; arrow keys work; `aria-current="step"`. |
| **Weight criteria** | Option comparisons, planning tradeoffs | One range input per criterion (0–3), weights drive a visible score per option and a recommendation line; reset button. Values in text beside bars, never colour alone. |
| **Toggle lens** | Charts, before/after, reports | Toggle between absolute/relative, light/compact, or current/proposed; the DOM holds both, CSS/JS switches one hidden. State named on the button. |
| **Scrub a value** | Numbers, performance, prototypes | Range input or timeline slider updates bars, readouts and a target marker live; readouts use tabular figures; keyboard arrows work. |
| **Inspect on hover/focus** | Charts, diagrams, heatmaps | Focusable marks (`tabindex="0"`) show a detail popover on hover/focus; detail also listed in a table below for touch and screen readers. |
| **Drag to reorder** | Plans, triage, editors | Draggable rows or buttons (move up/down) update order; export includes the new order. Always keep keyboard-accessible up/down buttons. |
| **Copy / export** | Code, prompts, JSON, lists | Copy button with "Copied" feedback; editors also show the generated export in a `<pre>` or download link. |

### 16.2 Item layouts

A list of items (findings, tasks, events, options) gets its layout from its content, not from a fixed default. Go down the table and take the first row that fits.

| Content | `data-layout` | Shape |
|---|---|---|
| A status page or dashboard read at a glance: the counts are the answer and one item needs action | `boxed` | Stat strip, lead panel, framed table |
| Order in time matters: incident, history, milestones | `timeline` | One spine, dates in the margin |
| 6 or more items with long detail, such as diffs or logs | `split` | List, one rule, detail pane |
| Short items being sorted into 3 or 4 buckets | `columns` | A column per status, hairlines |
| Anything else: reports, plans, findings, audit rows | `margin` | Status word in the left margin, prose beside it |

Use the `items` part in [visual-parts.html](visual-parts.html): one table of data, the layout set in `data-layout`, and a built-in switch so the reader can change it. A long page can use it twice with two different layouts. Never draw a tile map (items as a grid of squares) or a ruled ledger (hairline-separated rows with a coloured edge). Frames (TL;DR, stat strip, table panel, lead panel) go where §17 or this table asks for them, not around everything.

## 17. Page types

Pick the type first. It sets everything below. The examples at [thariqs.github.io/html-effectiveness](https://thariqs.github.io/html-effectiveness/) show each type done well. They use another palette; copy the structure, not the styling.

| Type (`page-type`) | Header | Leads with | Shell | Tabs | Example |
|---|---|---|---|---|---|
| `exploration` (options, brainstorm) | The question and the decision criteria | The options side by side, identical sections per option: problem, sketch, fit, one risk; or weighted scorecard | Single, or Board for 4+ | No | 01, 02 |
| `plan` | Kicker (ticket), the ask in one line (optional summary cells only when the numbers are real) | Milestone track: each milestone's output and verification | Single | Only for 2–3 big separate views (e.g. current vs proposed) | 16 |
| `review` (PR, branch, adversarial) | PR head: repo, `base...head`, author, +/−, verdict badge | Findings by severity, each pinned to its diff lines; a risk map for 4+ files | Single, or Split for 6+ files | No | 03 |
| `pr-writeup` | PR head, the motivation in two sentences | Before / after | Single | No | 17 |
| `explainer` (module map, feature, concept) | Repo or topic line and a one-sentence summary | The diagram (with the hot path), or an interactive demo for a concept | Single | No | 04, 14, 15 |
| `incident` | Incident ID, severity, duration, TL;DR | The timeline | Single with sticky contents | No | 12 |
| `status` | Period and a TL;DR | Blockers with owners | Single | No | 11 |
| `audit` (inventory, cleanup, assessment) | The question and the verdict | A board or matrix of items by verdict (keep, change, remove), each with evidence | Board or Single | When there are separate dimensions | — |
| `design-system` | System name and source paths | Tokens rendered as themselves | Sidebar | Rail | 05, 06 |
| `prototype` (animation, interaction) | One line on what's being tuned | The controls and the live subject | Single or Split | No | 07, 08 |
| `diagram` (figure sheet, flowchart) | Title | The figures, each with a copy-SVG button | Single | No | 10, 13 |
| `editor` (triage, flags, prompt tuner) | The task and the export button | The editing controls | Single or Board | No | 18, 19, 20 |
| `deck` | Title slide | One idea per slide | Deck | No | 09 |

**The lead element is required** and must appear on the first screen. `check.mjs` fails a page whose declared type's lead element is missing or starts below the first 1.25 screens. It warns when tabs appear on a single-view type.

**Stat strips are optional furniture, never a page-type default.** Add one only when three or more real numbers are themselves the answer and the reader would act on them; otherwise leave it out and let the lead element carry the figures. Never make a stat strip the lead element unless the type's variant explicitly says the numbers are the answer (`status`, incident poster). `check.mjs` warns on a 1–2 tile strip.

### 17.1 Composition variants

Same identity, different skeleton. Pick a variant **before** writing markup; if the last artifact you saw of this type used one, choose another unless the content truly forces it. The lead selector in each row satisfies `check.mjs`.

| Type | Variants (pick one; alternate with the last one used) | Skeleton cues |
|---|---|---|
| `exploration` | **Columns** (`.options`), **Scorecard** (`.board`), **Weighted sheet** (`.options` + `.controls`) | Columns: one frame per option, same subsections in the same order, accent top edge only on the recommended column. Scorecard: criteria down the side, options across, cells badges + numbers; click a header to sort. Weighted: criteria weight sliders above, live scores under each option, pick marked. |
| `plan` | **Milestone track** (`.milestones`), **Phase sheet** (`.milestones` + tabs), **Timeline** (`.timeline`), **Briefing** (`.milestones` + `.lead-panel`) | Track: vertical milestones with output + verification, status badge. Sheet: 2–3 phase tabs, each a two-column deliverables/checks grid. Timeline: dated entries with owners. Briefing: one lead panel with the ask and target, compact phase rows under. |
| `review` | **Diff-first** (`.findings`), **Board** (`.findings` columns), **Split** (`.findings` + file list), **Annotated** (`.diff` + `.annotated`) | Diff-first: severity chips + finding cards with diff and fails/fix. Board: blocking / at-risk columns, each finding compact with expand diff. Split: 280px file nav, findings for selected file. Annotated: one large diff with short margin notes. |
| `pr-writeup` | **Before / after** (`.before-after`), **Motivation + diff** (`.diff`), **Checklist sheet** (`.before-after` + `.lead-panel`) | Before/after: two identical frames, change highlighted. Diff: two-sentence motivation, then the diff panels. Checklist: lead panel with risk + verification steps, before/after folded underneath. |
| `explainer` | **Diagram-first** (`.diagram`), **Stepper** (`.demo`), **Live simulator** (`.demo`), **Annotated figure** (`.diagram`) | Diagram-first: full-width SVG hot path, click nodes for detail. Stepper: one stage visible at a time, prev/next + step dots. Simulator: inputs left, live state visual right, generated value/explanation below. Annotated: figure + numbered callouts below. |
| `incident` | **Timeline** (`.timeline`), **Poster** (`.timeline` + `.stats`), **Briefing** (`.timeline` + `.tldr`) | Timeline: vertical events with status, expand logs. Poster: TL;DR + stats row (duration, impact, detection), compact timeline under. Briefing: one-sentence impact, root cause panel, timeline as expandable entries. |
| `status` | **Front page** (`.stats` + `.blockers`), **Board** (`.blockers` columns: blocked / at risk / done), **Digest** (`.blockers` + `.tldr`) | Front page: lead numbers, blockers with owners, done items collapsed. Board: kanban-like columns, each item a compact row with owner + next step. Digest: TL;DR, three-column summary, blockers table with owners; filters by status. |
| `audit` | **Board** (`.board`), **Matrix** (`.matrix`), **Ledger** (`.matrix` + `.stats`) | Board: verdict columns with item cards and evidence. Matrix: items × criteria table with status badges, filter chips, sortable columns. Ledger: counts strip, dense table with expandable evidence rows. |
| `design-system` | **Specimen sheet** (`.specimen`), **Sidebar reference** (`.swatch`/`.token`) | Specimen: type scale, palette swatches, spacing/radius/shadow specimens, component states in a responsive grid. Sidebar: rail of categories, one specimen group at a time. |
| `prototype` | **Workbench** (`.controls`), **Split subject** (`.controls` + `.editor`), **Tuner board** (`.controls` + `.editor`) | Workbench: controls left, live subject right, readouts + copy under. Split: master variants in left rail, large live subject right. Tuner: sliders and toggles above a grid of small live previews; presets copyable. |
| `diagram` | **Figure sheet** (`.diagram`), **Split walkthrough** (`.diagram` + `.steps`) | Figure sheet: numbered figures with captions and copy-SVG buttons, responsive SVG pair for narrow widths. Walkthrough: figure sticky on one side, steps on the other; clicking a step highlights the matching node. |
| `editor` | **Triage board** (`.controls`/`.editor`), **Workbench** (`.editor` split list + detail), **Inline table** (`.controls` + `.editor` table) | Board: buckets as columns, draggable cards, filters, export. Workbench: list left, form/detail right, actions persist locally, export JSON. Inline table: editable cells, keyboard navigation, bulk actions, export. |
| `deck` | **Poster slide** (`.slide`), **Split slide** (`.slide` two-column), **Statement slide** (`.slide`) | Poster: one large display headline + 1–2 stats per slide. Split: text left, diagram/chart right. Statement: one sentence + one graphic; progress dots and counter; arrow keys. |

## 18. Base block and starters

§18.1 is the only part every artifact shares: tokens, fonts, base elements, and components. §18.2 is added only for tabbed pages. §18.3 gives each page type its header and lead element. Start from the starter for your type and a variant from §17.1, not from another artifact.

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
<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;600;700&family=Spline+Sans+Mono:wght@400;500;600&display=swap" rel="stylesheet">
<style>
  :root {
    --page:#f4f4f2; --surface:#ffffff; --well:#eaeae6; --rule:#d4d4ce; --rule-strong:#191b22;
    --ink:#191b22; --ink-soft:#565a66; --ink-faint:#686761;
    --accent:#b83b12; --accent-active:#963010; --accent-soft:rgba(184,59,18,.08); --on-accent:#ffffff;
    --danger:#b3203f; --danger-soft:#fbe6ea; --on-danger:#ffffff;
    --warn:#855400; --warn-soft:#fbe7bd;
    --ok:#22695a; --ok-soft:#e0f0eb;
    --ask:#6b42a3; --ask-soft:#eee7f8;
    --display:"Archivo","Segoe UI",system-ui,sans-serif;
    --display-weight:700; --h1-track:-.02em; --h2-track:-.015em;
    --sans:"Archivo","Segoe UI",system-ui,sans-serif;
    --mono:"Spline Sans Mono","Cascadia Code",Consolas,ui-monospace,monospace;
  }
  :root { color-scheme:light dark; }
  :root[data-theme="light"] { color-scheme:light; }
  :root[data-theme="dark"] { color-scheme:dark; }
  @media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) {
    --page:#121318; --surface:#1b1d23; --well:#23262e; --rule:#31343d; --rule-strong:#565b69;
    --ink:#eeeeea; --ink-soft:#a6a8b2; --ink-faint:#8b8e99;
    --accent:#ff8559; --accent-active:#ffa07d; --accent-soft:rgba(255,133,89,.14); --on-accent:#121318;
    --danger:#ff7b93; --danger-soft:rgba(255,123,147,.18); --on-danger:#121318;
    --warn:#f0b050; --warn-soft:rgba(240,176,80,.16);
    --ok:#5cc2ac; --ok-soft:rgba(92,194,172,.16);
    --ask:#bb9cee; --ask-soft:rgba(187,156,238,.16);
  } }
  :root[data-theme="dark"] {
    --page:#121318; --surface:#1b1d23; --well:#23262e; --rule:#31343d; --rule-strong:#565b69;
    --ink:#eeeeea; --ink-soft:#a6a8b2; --ink-faint:#8b8e99;
    --accent:#ff8559; --accent-active:#ffa07d; --accent-soft:rgba(255,133,89,.14); --on-accent:#121318;
    --danger:#ff7b93; --danger-soft:rgba(255,123,147,.18); --on-danger:#121318;
    --warn:#f0b050; --warn-soft:rgba(240,176,80,.16);
    --ok:#5cc2ac; --ok-soft:rgba(92,194,172,.16);
    --ask:#bb9cee; --ask-soft:rgba(187,156,238,.16);
  }
  @media (prefers-reduced-motion: reduce) { *,*::before,*::after { transition:none!important; animation:none!important; scroll-behavior:auto!important; } }

  * { box-sizing:border-box; }
  body { margin:0; background:var(--page); color:var(--ink); font:17px/1.65 var(--sans);
         font-kerning:normal; text-rendering:optimizeLegibility; -webkit-font-smoothing:antialiased; }
  body.tool { font:15px/1.55 var(--sans); }
  .page { max-width:1100px; margin:0 auto; padding:40px 32px 56px; }
  header.page-head { margin:0 0 32px; padding-bottom:20px; border-bottom:2px solid var(--rule-strong); }
  section { margin:0 0 40px; }
  a { color:var(--accent); text-decoration:underline; text-decoration-color:color-mix(in srgb, var(--accent) 45%, transparent); text-underline-offset:3px; }
  a:hover { text-decoration-color:var(--accent); }
  :focus-visible { outline:2px solid var(--accent); outline-offset:2px; }

  h1,h2 { font-family:var(--display); font-weight:var(--display-weight); }
  h1 { font-size:36px; line-height:1.1; letter-spacing:var(--h1-track); margin:0 0 8px; }
  h2 { font-size:26px; line-height:1.18; letter-spacing:var(--h2-track); margin:0 0 12px; }
  h3 { font:600 17.5px/1.35 var(--sans); letter-spacing:-.01em; margin:0 0 8px; }
  p { margin:0 0 12px; }
  mark { background:var(--accent-soft); color:var(--ink); border-radius:2px; padding:0 4px; }
  .lead { font-size:17px; line-height:1.65; }
  .meta { font-size:13px; line-height:1.5; color:var(--ink-faint); }
  .label, .eyebrow { font:500 12.5px/1.3 var(--sans); color:var(--ink-soft); }
  .kicker { font:500 10px/1.25 var(--mono); letter-spacing:.1em; text-transform:uppercase; color:var(--ink-soft); margin:0 0 8px; }
  .kicker::before { content:""; display:inline-block; width:8px; height:8px; background:var(--accent); margin-right:8px; vertical-align:0; }

  /* Buttons: 2px corners. Primary is the accent fill and presses 1px. */
  button { font:500 15px/1 var(--sans); color:var(--ink); background:transparent; border:1.5px solid var(--rule-strong); border-radius:2px; padding:0 16px; height:36px; cursor:pointer; transition:background-color 120ms,color 120ms,border-color 120ms,transform 120ms; }
  button:hover { border-color:var(--accent); }
  button:active { background:var(--well); }
  button.primary { background:var(--accent); color:var(--on-accent); border-color:var(--accent); }
  button.primary:hover { border-color:var(--accent-active); background:var(--accent-active); }
  button.primary:active { transform:translate(1px,1px); background:var(--accent-active); }
  button.ghost { border-color:transparent; color:var(--ink-soft); }
  button.ghost:hover { color:var(--ink); }
  button.danger { background:var(--danger); color:var(--on-danger); border-color:var(--danger); }
  button.small { height:28px; padding:0 10px; font-size:13px; }
  button[disabled] { opacity:.5; cursor:not-allowed; }

  input, select, textarea { font:15px/1.4 var(--sans); color:var(--ink); background:var(--surface); border:1.5px solid var(--rule-strong); border-radius:2px; padding:0 12px; height:36px; }
  input:focus-visible, select:focus-visible, textarea:focus-visible { border-color:var(--accent); outline:0; box-shadow:0 0 0 3px var(--accent-soft); }
  input[type="range"] { padding:0; height:auto; border:0; background:transparent; accent-color:var(--accent); }

  /* Badges: 1.5px ink border, soft semantic tint, ink text. One class sets the tint. */
  .badge { display:inline-block; font:600 11.5px/1.3 var(--sans); padding:3px 8px; border-radius:2px; border:1.5px solid var(--ink); background:var(--well); color:var(--ink); white-space:nowrap; vertical-align:1px; }
  .badge.blocking { background:var(--danger-soft); }
  .badge.attention { background:var(--warn-soft); }
  .badge.safe { background:var(--ok-soft); }
  .badge.question { background:var(--ask-soft); }
  .badge.accent { background:var(--accent-soft); }
  .blocking { color:var(--danger); } .attention { color:var(--warn); } .safe { color:var(--ok); } .question { color:var(--ask); }

  code, pre { font-family:var(--mono); font-size:13px; font-variant-ligatures:none; background:var(--well); }
  code { padding:2px 5px; border-radius:2px; white-space:nowrap; }
  code.long { white-space:normal; overflow-wrap:anywhere; }
  pre { padding:14px 16px; border:1.5px solid var(--rule-strong); border-radius:2px; overflow-x:auto; line-height:1.55; position:relative; margin:0 0 12px; }
  pre code { padding:0; background:none; overflow-wrap:normal; border-radius:0; }

  .tldr { background:var(--surface); border:2px solid var(--rule-strong); border-left:6px solid var(--accent); border-radius:0 2px 2px 0; padding:16px 20px; font-size:17px; line-height:1.65; margin:0 0 16px; }
  .tldr p:last-child { margin-bottom:0; }
  .lead-panel { background:var(--surface); border:2px solid var(--rule-strong); border-radius:2px; padding:20px 24px; border-top:6px solid var(--accent); margin:0 0 24px; }
  .note { margin:12px 0; padding:12px 16px; border-left:4px solid var(--warn); border-radius:0 2px 2px 0; background:color-mix(in srgb, var(--warn) 8%, transparent); font-size:15px; line-height:1.55; }
  .note.accent { border-left-color:var(--accent); background:var(--accent-soft); }

  .scroll { overflow-x:auto; }
  .tbl { overflow-x:auto; border:2px solid var(--rule-strong); border-radius:2px; background:var(--surface); margin:0 0 16px; }
  table { font:13px/1.5 var(--sans); border-collapse:collapse; width:100%; }
  th { font:500 12.5px/1.3 var(--sans); color:var(--ink-soft); text-align:left; padding:10px 12px; border-bottom:2px solid var(--rule-strong); background:var(--page); white-space:nowrap; }
  td { padding:10px 12px; border-bottom:1px solid var(--rule); vertical-align:top; }
  tr:last-child td { border-bottom:0; }
  td.num, th.num { text-align:right; font-variant-numeric:tabular-nums; }
  th button.sort { height:auto; border:0; padding:0; background:none; font:inherit; color:inherit; display:inline-flex; gap:4px; align-items:center; }
  th button.sort:hover { color:var(--ink); border:0; }
  th[aria-sort="ascending"] button.sort::after { content:" up"; font-size:10px; }
  th[aria-sort="descending"] button.sort::after { content:" down"; font-size:10px; }

  .chips { display:flex; flex-wrap:wrap; gap:8px; margin:0 0 8px; align-items:center; }
  .chip { display:inline-flex; align-items:center; gap:6px; height:28px; padding:0 12px; border-radius:2px; border:1.5px solid var(--rule-strong); background:transparent; font:500 12.5px/1 var(--sans); color:var(--ink); }
  .chip[aria-pressed="true"] { background:var(--ink); border-color:var(--ink); color:var(--page); font-weight:600; }
  .chip[aria-pressed="true"]:hover { border-color:var(--ink); }
  .chip > .n { color:var(--ink-faint); font:500 10.5px/1 var(--mono); font-variant-numeric:tabular-nums; }
  .chip[aria-pressed="true"] > .n { color:var(--page); opacity:.75; }
  .chip.dot::before { content:""; width:8px; height:8px; border-radius:50%; background:var(--c, var(--ink-faint)); flex:none; }
  .count { margin:0 0 12px; font-size:12.5px; color:var(--ink-soft); }

  details { border:2px solid var(--rule-strong); border-radius:2px; padding:0 16px; margin:12px 0; background:var(--surface); font:15px/1.55 var(--sans); overflow:hidden; }
  details summary { cursor:pointer; padding:12px 0 12px 22px; font-weight:600; list-style:none; position:relative; }
  details summary::-webkit-details-marker { display:none; }
  details summary::before { content:""; position:absolute; left:2px; top:17px; width:6px; height:6px; border-right:1.5px solid var(--ink-soft); border-bottom:1.5px solid var(--ink-soft); transform:rotate(-45deg); transition:transform 120ms; }
  details[open] summary::before { transform:rotate(45deg); border-color:var(--accent); }
  details .body { padding:0 0 14px; }

  .copy { position:absolute; top:8px; right:8px; height:28px; padding:0 10px; font-size:13px; }
  [hidden] { display:none !important; }

  /* Lead-element components (§16). Selectors use ">" so nested lists don't inherit layout or counters. */
  .annotated { display:grid; grid-template-columns:minmax(0,1fr) 300px; align-items:start; gap:0; }
  .annotated > .note { margin:0; padding:14px 16px; border-radius:0; border-left:1px solid var(--rule); border-top:0; background:transparent; font-size:14px; }
  .diff { font:12.5px/20px var(--mono); font-variant-ligatures:none; background:var(--surface); border:2px solid var(--rule-strong); border-radius:2px; padding:8px 0; overflow:hidden; margin:0 0 12px; }
  .diff > .dl { display:grid; grid-template-columns:48px minmax(0,1fr); white-space:pre-wrap; overflow-wrap:anywhere; padding:0 12px 0 0; }
  .diff > .dl > .ln { color:var(--ink-faint); text-align:right; padding-right:10px; user-select:none; }
  .diff > .dl.add { background:color-mix(in srgb, var(--ok) 12%, transparent); }
  .diff > .dl.del { background:color-mix(in srgb, var(--danger) 12%, transparent); }
  .diff > .dl.hunk { color:var(--ink-soft); background:var(--well); }
  .diff > .dl.hit { box-shadow:inset 3px 0 var(--warn); }
  ol.steps { list-style:none; padding:0; margin:0; counter-reset:step; border-top:2px solid var(--rule-strong); }
  ol.steps > li { display:grid; grid-template-columns:36px minmax(0,1fr); gap:14px; padding:16px 0; border-bottom:1px solid var(--rule); counter-increment:step; }
  ol.steps > li::before { content:counter(step); font:600 13px/28px var(--sans); text-align:center; width:28px; height:28px; border-radius:2px; border:1.5px solid var(--rule-strong); color:var(--ink-soft); }
  ol.steps > li.done::before { background:var(--ok-soft); border-color:var(--ok); color:var(--ink); }
  ol.steps > li.now::before { background:var(--ink); border-color:var(--ink); color:var(--page); }
  .timeline { position:relative; padding-left:28px; margin:0 0 16px; }
  .timeline::before { content:""; position:absolute; left:7px; top:6px; bottom:6px; width:2px; background:var(--rule-strong); }
  .timeline > .entry { position:relative; padding:0 0 20px; }
  .timeline > .entry::before { content:""; position:absolute; left:-27px; top:6px; width:12px; height:12px; border-radius:2px; background:var(--surface); border:2px solid var(--rule-strong); }
  .timeline > .entry.done::before { background:var(--ok); border-color:var(--ok); }
  .timeline > .entry.blocked::before { border-color:var(--danger); }
  .fails-fix { display:grid; grid-template-columns:repeat(2, minmax(0,1fr)); gap:16px 24px; margin:12px 0 0; }
  .fails-fix > div > .label { display:block; margin:0 0 4px; }
  .narrow-only { display:none; }

  /* Opt-in pieces: keep only what the page uses. */
  .stats { display:grid; grid-template-columns:repeat(auto-fit,minmax(150px,1fr)); gap:1px; background:var(--rule); border:2px solid var(--rule-strong); border-radius:2px; overflow:hidden; margin:0 0 16px; }
  .stat { background:var(--surface); padding:14px 16px; }
  .stat.key { background:var(--accent-soft); }
  .stat .n { font-family:var(--display); font-weight:var(--display-weight); font-size:30px; line-height:1; letter-spacing:-.02em; font-variant-numeric:tabular-nums; }
  .stat .l { font:500 12.5px/1.3 var(--sans); color:var(--ink-soft); margin-top:6px; }

  @media (max-width:900px) { .annotated { grid-template-columns:1fr; } .annotated > .note { border-left:0; border-top:1px solid var(--rule); } }
  @media (max-width:720px) { .wide-only { display:none; } .narrow-only { display:block; }
    .page { padding:24px 16px 40px; } h1 { font-size:28px; }
    .fails-fix { grid-template-columns:1fr; }
    .stats { grid-template-columns:1fr 1fr; } .stat:last-child:nth-child(odd) { grid-column:1 / -1; } }
</style>
</head>
<body>
<div class="page">
  <!-- §18.3 starter for your type goes here -->
</div>
<script>
  document.querySelectorAll('[data-copy]').forEach(b => b.addEventListener('click', () => {
    const el = document.getElementById(b.dataset.copy);
    navigator.clipboard.writeText(el.innerText);
    const t = b.textContent; b.textContent = 'Copied'; setTimeout(() => b.textContent = t, 1500);
  }));
  // Filter chips: one active chip per group; clicking it again shows everything. Updates [data-count] with "Showing n of m".
  function updateCounts() {
    document.querySelectorAll('.chips[data-target]').forEach(group => {
      const items = [...document.querySelectorAll(group.dataset.target)];
      const out = group.dataset.count && document.querySelector(group.dataset.count);
      if (out) out.textContent = `Showing ${items.filter(el => !el.hidden).length} of ${items.length}`;
    });
  }
  document.querySelectorAll('.chips[data-target]').forEach(group => group.addEventListener('click', e => {
    const chip = e.target.closest('.chip'); if (!chip) return;
    const on = chip.getAttribute('aria-pressed') !== 'true';
    group.querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', String(c === chip && on)));
    document.querySelectorAll(group.dataset.target).forEach(el =>
      el.hidden = on && !(el.dataset.tags || '').split(' ').includes(chip.dataset.filter));
    updateCounts();
  }));
  updateCounts();
</script>
</body>
</html>
```

### 18.2 Tabs add-on (only when §15 says tabs)

```html
<style>
  .nav-radio { position:absolute; opacity:0; pointer-events:none; }
  .tabs { position:sticky; top:0; z-index:2; display:flex; gap:4px; background:var(--page); border-bottom:2px solid var(--rule-strong); overflow-x:auto; overflow-y:hidden; scrollbar-width:none; margin:0 0 32px; }
  .tabs::-webkit-scrollbar { display:none; }
  .tabs label { display:flex; align-items:center; gap:8px; padding:10px 14px; margin-bottom:-2px; cursor:pointer; white-space:nowrap; font:500 15px/1.3 var(--sans); color:var(--ink-soft); border-bottom:2px solid transparent; }
  .view { display:none; animation:fade 200ms cubic-bezier(.16,1,.3,1); } @keyframes fade { from { opacity:0; } }
  .takeaway { font:15px/1.55 var(--sans); color:var(--ink-soft); margin:0 0 24px; }
  #v-a:checked ~ .page #a, #v-b:checked ~ .page #b { display:block; }
  #v-a:checked ~ .page label[for="v-a"], #v-b:checked ~ .page label[for="v-b"] { color:var(--ink); font-weight:600; border-bottom-color:var(--accent); }
</style>
<!-- radios go before .page: <input class="nav-radio" type="radio" name="view" id="v-a" checked> -->
<script>
  const radios = [...document.querySelectorAll('.nav-radio')];
  const fromHash = () => { const r = location.hash && document.getElementById(location.hash.slice(1)); if (r && r.classList.contains('nav-radio')) r.checked = true; };
  addEventListener('hashchange', fromHash); fromHash();
  radios.forEach(r => r.addEventListener('change', () => history.replaceState(null, '', '#' + r.id)));
  addEventListener('keydown', e => { if (e.target.matches('input, textarea, select')) return;
    const i = radios.findIndex(r => r.checked), d = { ']': 1, '[': -1 }[e.key]; if (d && radios[i + d]) location.hash = '#' + radios[i + d].id; });
</script>
```

### 18.3 Starters

Each starter is the header plus the lead element for one type. Pick a variant from §17.1, add the CSS each one needs from §16, and keep the header as small as the type allows. The `data-visual` figures name a part from [visual-parts.html](visual-parts.html) that usually fits; swap any that don't match the content.

**`review`**, a PR head then findings on the diff (diff-first variant shown; board/split/annotated in §17.1):
```html
<header class="page-head">
  <div class="kicker">{{repo}} · {{base}}...{{head}}</div>
  <h1>{{PR title}}</h1>
  <p class="meta">{{author}} · {{n}} files · <span class="safe">+{{add}}</span> <span class="blocking">−{{del}}</span> · <span class="badge blocking">request changes</span></p>
</header>
<section class="findings">                      <!-- lead element -->
  <div class="chips" data-target=".finding" data-count="#findings-count">
    <button class="chip dot" style="--c:var(--danger)" data-filter="blocking" aria-pressed="false">Blocking <span class="n">{{n}}</span></button>
    <button class="chip dot" style="--c:var(--warn)" data-filter="risk" aria-pressed="false">At risk <span class="n">{{n}}</span></button>
  </div>
  <p class="count" id="findings-count" aria-live="polite">Showing {{n}} of {{m}}</p>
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
<figure class="visual" data-visual="ranking">…risk map: findings per file, select one for its findings…</figure>
```

**`explainer`**, a one-line summary then the diagram:
```html
<header class="page-head">
  <div class="kicker">{{repo or topic}}</div>
  <h1>{{How X works}}</h1>
  <p class="lead">{{One sentence: what it does and for whom.}}</p>
</header>
<figure class="diagram">                        <!-- lead element -->
  <svg viewBox="0 0 960 320" width="100%" role="img"><title>{{diagram summary}}</title>…boxes, arrows, hot path in var(--accent)…</svg>
</figure>
<figure class="visual" data-visual="sequence">…trace one request between the systems…</figure>
<figure class="visual" data-visual="graph">…what depends on what; click a node…</figure>
<section><h2>In the code</h2><ol class="steps">…badge, claim, file:line, &lt;details&gt; with the code…</ol></section>
```

**`incident`**, the incident head then the timeline:
```html
<header class="page-head">
  <div class="kicker">{{INC-id}} · <span class="badge blocking">sev {{n}}</span> · {{duration}}</div>
  <h1>{{What broke}}</h1>
  <div class="tldr"><p>{{Impact, cause, and whether it's fixed, in one paragraph with <mark>the key fact</mark>.}}</p></div>
</header>
<section class="timeline">…one .entry per event with time in label role and a collapsed log…</section>   <!-- lead element -->
<figure class="visual" data-visual="timeline">…the same events at real distances, to show where the time went…</figure>
<figure class="visual" data-visual="trend">…errors or latency through the incident…</figure>
<figure class="visual" data-visual="split">…impact by service or customer…</figure>
```

**`plan`**, the ask, then the milestone track:
```html
<header class="page-head">
  <div class="kicker">{{ticket}}</div>
  <h1>{{What we'll build}}</h1>
  <p class="lead">{{The ask, in one line.}}</p>
  <!-- Optional stats strip ONLY when three or more real numbers are the answer (target date, phases, blocked). Otherwise omit it. -->
</header>
<section class="milestones">…each milestone: output, verification, status badge…</section>   <!-- lead element -->
<figure class="visual" data-visual="graph">…architecture: what changes and what depends on it…</figure>
<figure class="visual" data-visual="schedule">…the milestones with durations and dependencies…</figure>
<figure class="visual" data-visual="matrix">…risks…</figure>
<figure class="visual" data-visual="estimate">…the cost, with a slider for each assumption…</figure>
```

**`exploration`**, the question and criteria, then the options:
```html
<header class="page-head">
  <h1>{{The decision}}</h1>
  <p class="lead">Criteria: {{criteria}}. Recommendation: <strong>{{option}}</strong>.</p>
</header>
<section class="options" style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px">   <!-- lead element -->
  <article class="lead-panel">…same sections in the same order for every option…</article>
</section>
<figure class="visual" data-visual="score">…options against the criteria…</figure>
<figure class="visual" data-visual="scatter">…effort against value…</figure>
<figure class="visual" data-visual="matrix">…risks of the recommended option…</figure>
```

**`audit`**, the question and verdict, then a board or matrix of items by verdict:
```html
<header class="page-head">
  <h1>{{What was audited}}</h1>
  <p class="lead">{{Verdict in one sentence.}}</p>
</header>
<section class="board" style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px">   <!-- lead element -->
  <div><h3><span class="badge safe">keep</span></h3>…items, each with its evidence…</div>
  <div><h3><span class="badge attention">change</span></h3>…</div>
  <div><h3><span class="badge blocking">remove</span></h3>…</div>
</section>
<figure class="visual" data-visual="ranking">…items by size, cost or usage…</figure>
<figure class="visual" data-visual="heatmap">…items against the audit dimensions…</figure>
<figure class="visual" data-visual="graph">…what depends on each item…</figure>
<figure class="visual" data-visual="scatter">…effort against value of each change…</figure>
```

**`status`**, the period, the TL;DR, then blockers (a stat strip only when the numbers are the answer):
```html
<header class="page-head">
  <div class="kicker">{{period}}</div>
  <h1>{{Status title}}</h1>
  <div class="tldr"><p>{{One paragraph: where things stand and what needs a decision.}}</p></div>
</header>
<div class="stats">…optional: only when 3–5 real numbers are the answer…</div>   <!-- lead element with .blockers -->
<section class="blockers">…blockers with owner, next step, and status badge…</section>
<figure class="visual" data-visual="trend">…progress by week…</figure>
<figure class="visual" data-visual="schedule">…what is left, with dependencies…</figure>
<figure class="visual" data-visual="matrix">…risks…</figure>
```

**`pr-writeup`**, PR head and motivation, then before/after:
```html
<header class="page-head">
  <div class="kicker">{{repo}} · {{base}}...{{head}}</div>
  <h1>{{PR title}}</h1>
  <p class="lead">{{Motivation in two sentences.}}</p>
</header>
<section class="before-after" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:24px">   <!-- lead element -->
  <div><h3>Before</h3>…same frame, old state highlighted…</div>
  <div><h3>After</h3>…same frame, change highlighted…</div>
</section>
<figure class="visual" data-visual="graph">…what the change touches…</figure>
<figure class="visual" data-visual="change">…size or timing, before and after…</figure>
```

**`prototype`**, controls and live subject:
```html
<header class="page-head">
  <h1>{{What's being tuned}}</h1>
  <p class="lead">{{One sentence on the interaction or animation.}}</p>
</header>
<section class="controls" style="display:grid;grid-template-columns:260px minmax(0,1fr);gap:24px;align-items:start">   <!-- lead element -->
  <div>…sliders, toggles, presets…</div>
  <div class="lead-panel" id="subject">…live subject…</div>
</section>
<pre id="values"></pre>
<!-- The controls must visibly change the subject; that is this type's interactive visual. -->
```

**`diagram`**, figures with copy-SVG controls:
```html
<header class="page-head">
  <h1>{{Figure sheet title}}</h1>
  <p class="lead">{{What the figures show.}}</p>
</header>
<figure class="diagram">                        <!-- lead element -->
  <svg viewBox="0 0 960 360" width="100%" role="img"><title>{{figure title}}</title>…</svg>
  <figcaption class="meta">{{Caption}}</figcaption>
  <button class="small copy" data-copy="svg-1">Copy SVG</button>
  <pre id="svg-1" hidden>{{SVG source}}</pre>
</figure>
<figure class="visual" data-visual="graph">…the same system, with links to trace…</figure>
```

**`design-system`**, tokens rendered as themselves:
```html
<header class="page-head">
  <div class="kicker">{{system name}}</div>
  <h1>{{Design reference}}</h1>
  <p class="meta">{{source paths}}</p>
</header>
<section class="specimen" style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:24px">   <!-- lead element -->
  <div class="specimen-group"><h2>Colour</h2><div class="swatch">…</div></div>
  <div class="specimen-group"><h2>Type</h2><div class="token">…</div></div>
</section>
```

**`editor`**, the task and export, then the controls:
```html
<header class="page-head" style="display:flex;justify-content:space-between;align-items:baseline;gap:16px;flex-wrap:wrap">
  <h1>{{Triage the backlog}}</h1><button class="primary" data-copy="export">Copy as JSON</button>
</header>
<section class="controls">…draggable cards, toggles, or fields…</section>   <!-- lead element -->
<figure class="visual">…your own script: a bar per bucket that redraws with every edit…</figure>
<pre id="export" hidden></pre>
```

**`deck`**, title slide then one idea per slide:
```html
<section class="slide">                                <!-- lead element -->
  <div class="kicker">{{kicker}}</div>
  <h1>{{Deck title}}</h1>
  <p class="lead">{{Subtitle}}</p>
</section>
<section class="slide"><h2>{{One claim}}</h2><figure class="visual" data-visual="trend">…the numbers behind it…</figure></section>
<section class="slide"><h2>{{How it works}}</h2><figure class="visual" data-visual="steps">…walk through it live…</figure></section>
```

## 19. Workflow

- **Ask what it's for.** Purpose and audience decide the page type. A plan for the author and a plan for leadership are different artifacts.
- **Pick the page type, then the variant, then build the lead element first.** Write the diff, timeline, diagram, scorecard, or controls before any prose. The header comes second, and it's the type's header, not a generic one.
- **Don't start from another artifact.** Start from the §18.3 starter and a §17.1 variant. Copying an older page copies its structure too.
- **List the main claims, then choose a visual for each.** Collect its data before writing the page. If a section could be a chart, graph, stepper, scorecard or matrix and is prose or a table instead, the page isn't done.
- **For explorations, vary the options.** "Vary layout, tone, and density." Options that look alike can't be compared.
- **Chain artifacts.** Brainstorm → plan → micro-app for the painful section, one file per stage, `NN-stage-topic.html`. Implement the approved plan in a fresh session that starts from these files.
- **Every step names an output or a check.** Each milestone states what exists when it's done and how that's verified.
- **Pull tokens, don't invent them.** A project with its own design system supplies the tokens (see `matching-your-style.md`). Otherwise use §2 and §3.
- **Pretty is not proof.** Find the claim the reader would challenge and put it where they'll see it first.
- **Stay scoped.** Prototype the one animation asked about; explain the one module.
- **Verify, then upload.** Run `check.mjs` until it passes. Then **read every full-page screenshot it saves, top to bottom** (each view at 1440, light and dark at 400) and write down what you see against the §20 screenshot list. Fix, rerun, and look again. Click every control and copy button. Then host it with the `publish` skill. Make it public only when the user says "publish" in that turn.

## 20. Review checklist

`node ~/.agents/skills/html-artifacts/scripts/check.mjs <file> --out <dir>` checks the items marked ✓auto and saves full-page screenshots. Check the rest by reading those screenshots; an artifact isn't done until you have.

- [ ] **Page type declared** in `<meta name="page-type">`, from §17. ✓auto
- [ ] **Lead element first.** The type's main element is present and on the first screen. ✓auto
- [ ] **Sameness test.** Swap in content of a different type: would this layout still fit? If yes, rebuild from the starter. Did you pick a variant (§17.1) different from the last artifact of this type?
- [ ] **Interactive visuals.** Every main claim has one, the page meets its §14.11 minimum, and no control is dead. ✓auto. Each control changes the right thing and works from the keyboard. ✓manual
- [ ] **Tabs earned.** Tabs only for 2–6 genuinely separate views; otherwise one page. ✓auto (warns)
- [ ] **Stats optional and earned.** No stat strip by default; add one only when three or more real numbers are themselves the answer and the reader acts on them. No filler or header-ornament tiles. ✓auto (warns under 3)
- [ ] **Short surface, full detail.** About two screens visible on load; the complete evidence is in the page behind `<details>`, expandable rows, or hover detail, not cut.
- [ ] **One file.** Zero `<script src>`; the only `<link>` elements are the §3 fonts. ✓auto
- [ ] **No own favicon.** No `<link rel="icon">`; the server injects one (§14.10). ✓auto
- [ ] **Not AI-default.** No gradients, indigo, emoji, glass, centred hero, or a hue outside §2. Light is a near-white page with ink rules and vermilion; Night is slate with lifted vermilion. ✓auto (emoji)
- [ ] **Type is right.** Archivo at normal width for headings and body/tools/labels (17px documents, 15px tools); Spline Sans Mono kicker/code/meta. Nothing heavier than 700, body never above 600. Sentence case except one mono kicker. ✓manual
- [ ] **Shape is right.** 2px corners throughout; no pill chips, badges or buttons. 2px ink section/table rules; no offset shadows. ✓manual
- [ ] **Vectors only.** Diagrams and icons are inline SVG with a `<title>`.
- [ ] **Colour has a key.** Every chromatic colour maps to a stated meaning. Three status hues maximum (danger, warn, ok); vermilion for action, ink fill for selection, violet only for questions. ✓manual
- [ ] **Responsive.** No horizontal scroll at 400px on any view with every `<details>` open, checked with the real content. ✓auto
- [ ] **No layout defects.** No text crushed into a narrow column, no panel stretched far past its content, no code lines cut off in a scrolling box, no side-by-side columns of very different heights (§16 CSS rules). ✓auto
- [ ] **Diagrams are clean.** SVG labels inside the viewBox, clear of connectors, inside their boxes, not overlapping each other. ✓auto. Labels centred on the connector or box they name, and markers placed on the thing they qualify (a gate on its arrow). By eye
- [ ] **Screenshot review done.** Every full-page screenshot read top to bottom, checking: numbering and counters in order, columns aligned, no large empty areas, nothing cut off, text readable in dark mode, spacing even between repeated items.
- [ ] **Dark mode renders.** ✓auto (background changes); contrast by eye.
- [ ] **Round-trip works.** Every editable state has a working export.
