---
version: beta
name: Piyush Design System — Riso
description: One expressive system for product UI and for the single-file HTML artifacts an agent produces. Two canvases — Broadsheet (near-white sheet, ink rules, bold grotesque display) and Night (slate console, electric cobalt, same grotesque display) — with cobalt and a pink print spot as the only non-status hues, three semantic colors, rounded-square controls and labels, heavy rules, and hard offset shadows on lead surfaces. Bricolage Grotesque display, Inter Tight text, JetBrains Mono code, loaded from Google Fonts so every machine renders the same page. Motion under 300ms, and structure that follows the content so each page type and each artifact takes its own shape.

colors:
  page: "#f7f7f5"
  surface: "#ffffff"
  well: "#f0f0ee"
  rule: "#e2e2df"
  rule-strong: "#1c1915"
  ink: "#1c1915"
  ink-soft: "#5b5245"
  ink-faint: "#857a69"
  accent: "#2b4bff"
  accent-active: "#1e3ae0"
  accent-soft: "rgba(43, 75, 255, 0.10)"
  on-accent: "#ffffff"
  spot: "#ff5fa2"
  spot-soft: "#ffd2df"
  danger: "#c0392b"
  danger-soft: "#ffd2df"
  on-danger: "#ffffff"
  warn: "#8f5a00"
  warn-soft: "#ffe6b8"
  ok: "#1f7a4d"
  ok-soft: "#cfe8d8"

typography:
  display:
    fontFamily: "Bricolage Grotesque, Inter Tight, system-ui, sans-serif"
    fontWeight: 700
  h1:
    fontFamily: "var(--display)"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: -0.03em
  h2:
    fontFamily: "var(--display)"
    fontSize: 26px
    fontWeight: 700
    lineHeight: 1.18
    letterSpacing: -0.025em
  h3:
    fontFamily: "Inter Tight, Inter, Segoe UI, system-ui, sans-serif"
    fontSize: 17.5px
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: -0.01em
  body-lg:
    fontFamily: "Inter Tight, Inter, Segoe UI, system-ui, sans-serif"
    fontSize: 17px
    fontWeight: 400
    lineHeight: 1.65
    letterSpacing: 0
  body:
    fontFamily: "Inter Tight, Inter, Segoe UI, system-ui, sans-serif"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: 0
  body-sm:
    fontFamily: "Inter Tight, Inter, Segoe UI, system-ui, sans-serif"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: 0
  label:
    fontFamily: "Inter Tight, Inter, Segoe UI, system-ui, sans-serif"
    fontSize: 12.5px
    fontWeight: 500
    lineHeight: 1.3
    letterSpacing: 0
  kicker:
    fontFamily: "JetBrains Mono, IBM Plex Mono, Consolas, ui-monospace, monospace"
    fontSize: 10px
    fontWeight: 500
    lineHeight: 1.25
    letterSpacing: 0.1em
    textTransform: uppercase
  code:
    fontFamily: "JetBrains Mono, IBM Plex Mono, Consolas, ui-monospace, monospace"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: 0
  stat:
    fontFamily: "var(--display)"
    fontSize: 30px
    fontWeight: 700
    lineHeight: 1
    letterSpacing: -0.03em

rounded:
  sm: 4px
  md: 6px
  lg: 8px
  xl: 10px
  "2xl": 12px
  full: 9999px

spacing:
  xxs: 4px
  xs: 8px
  sm: 12px
  md: 16px
  lg: 24px
  xl: 32px
  2xl: 48px
  3xl: 64px

shadows:
  control: "2px 2px 0 var(--spot)"
  panel: "4px 4px 0 var(--accent)"
  popover: "0 8px 24px rgba(0, 0, 0, 0.18)"
  modal: "0 24px 64px rgba(0, 0, 0, 0.22)"

components:
  kicker:
    typography: "{typography.kicker}"
    textColor: "{colors.ink-soft}"
    marker: "8px {colors.spot} square, radius 2px"
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.on-accent}"
    borderColor: "{colors.ink}"
    typography: "{typography.body}"
    fontWeight: 500
    rounded: "{rounded.lg}"
    shadow: "{shadows.control}"
    padding: "0 16px"
    height: 36px
  button-primary-active:
    transform: "translate(1px, 1px)"
    shadow: "1px 1px 0 var(--spot)"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    borderColor: "{colors.rule-strong}"
    borderWidth: 1.5px
    typography: "{typography.body}"
    rounded: "{rounded.lg}"
    padding: "0 16px"
    height: 36px
  button-secondary-active:
    backgroundColor: "{colors.well}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.ink-soft}"
    typography: "{typography.body}"
    rounded: "{rounded.lg}"
    padding: "0 12px"
    height: 36px
  button-danger:
    backgroundColor: "{colors.danger}"
    textColor: "{colors.on-danger}"
    typography: "{typography.body}"
    rounded: "{rounded.lg}"
    height: 36px
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    borderColor: "{colors.rule-strong}"
    borderWidth: 1.5px
    typography: "{typography.body}"
    rounded: "{rounded.lg}"
    padding: "0 12px"
    height: 36px
  input-focused:
    borderColor: "{colors.accent}"
    ring: "0 0 0 3px {colors.accent-soft}"
  input-error:
    borderColor: "{colors.danger}"
    helperTypography: "{typography.body-sm}"
    helperColor: "{colors.danger}"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    borderColor: "{colors.rule-strong}"
    borderWidth: 2px
    rounded: "{rounded.xl}"
    padding: "20px 24px"
  card-lead:
    shadow: "{shadows.panel}"
  badge:
    backgroundColor: "{colors.well}"
    textColor: "{colors.ink}"
    borderColor: "{colors.ink}"
    borderWidth: 1.5px
    typography: "{typography.label}"
    fontWeight: 600
    fontSize: 11.5px
    rounded: "{rounded.md}"
    padding: "3px 8px"
  badge-danger:
    backgroundColor: "{colors.danger-soft}"
  badge-warn:
    backgroundColor: "{colors.warn-soft}"
  badge-ok:
    backgroundColor: "{colors.ok-soft}"
  badge-accent:
    backgroundColor: "{colors.accent-soft}"
  chip:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    borderColor: "{colors.rule-strong}"
    borderWidth: 1.5px
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "0 12px"
    height: 28px
  chip-selected:
    backgroundColor: "{colors.accent}"
    borderColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    fontWeight: 600
  tab-bar:
    backgroundColor: "{colors.page}"
    borderColor: "{colors.rule-strong}"
    borderWidth: 2px
    position: sticky
  tab:
    backgroundColor: "transparent"
    textColor: "{colors.ink-soft}"
    typography: "{typography.body}"
    fontWeight: 500
    padding: "10px 14px"
    borderBottom: "2px solid transparent"
  tab-active:
    textColor: "{colors.ink}"
    fontWeight: 600
    borderBottom: "2px solid {colors.accent}"
  rail:
    backgroundColor: "{colors.surface}"
    borderColor: "{colors.rule}"
    width: 220px
    padding: "24px 12px"
  nav-item:
    backgroundColor: "transparent"
    textColor: "{colors.ink-soft}"
    typography: "{typography.body}"
    rounded: "{rounded.lg}"
    padding: "7px 12px"
  nav-item-active:
    backgroundColor: "{colors.accent-soft}"
    textColor: "{colors.ink}"
    fontWeight: 600
    edge: "3px solid {colors.accent}"
  table-header:
    typography: "{typography.label}"
    textColor: "{colors.ink-soft}"
    backgroundColor: "{colors.page}"
    borderColor: "{colors.rule-strong}"
    borderWidth: 2px
    padding: "10px 12px"
  table-cell:
    typography: "{typography.body-sm}"
    borderColor: "{colors.rule}"
    padding: "10px 12px"
  tldr:
    backgroundColor: "{colors.surface}"
    borderColor: "{colors.rule-strong}"
    borderWidth: 2px
    borderLeft: "6px solid {colors.accent}"
    borderRadius: "0 10px 10px 0"
    typography: "{typography.body-lg}"
    padding: "16px 20px"
  stat:
    backgroundColor: "{colors.surface}"
    numberTypography: "{typography.stat}"
    labelTypography: "{typography.label}"
    labelColor: "{colors.ink-soft}"
    padding: "14px 16px"
  takeaway:
    typography: "{typography.body}"
    textColor: "{colors.ink-soft}"
    maxWidth: none
  code-block:
    backgroundColor: "{colors.well}"
    typography: "{typography.code}"
    rounded: "{rounded.lg}"
    padding: "14px 16px"
  mark:
    backgroundColor: "{colors.spot-soft}"
    textColor: "{colors.ink}"
    borderRadius: "4px"
    padding: "0 4px"
  modal:
    backgroundColor: "{colors.surface}"
    borderColor: "{colors.rule-strong}"
    borderWidth: 2px
    rounded: "{rounded.2xl}"
    padding: "24px"
    shadow: "{shadows.modal}"
    titleTypography: "{typography.h3}"
  toast:
    backgroundColor: "{colors.surface}"
    borderColor: "{colors.rule-strong}"
    borderWidth: 2px
    rounded: "{rounded.lg}"
    padding: "16px"
    width: 360px
    shadow: "{shadows.popover}"
  empty-state:
    typography: "{typography.body}"
    textColor: "{colors.ink-faint}"
    padding: "48px 24px"
    maxWidth: 360px
  page-header:
    titleTypography: "{typography.h1}"
    sectionTypography: "{typography.h2}"
    metaTypography: "{typography.body-sm}"
    metaColor: "{colors.ink-faint}"
    padding: "32px 0 24px"
  section-gap:
    between: "64px"
    withinGroup: "8px"
    betweenGroups: "24px"
    tight: "4px"
---

# Design System

One system for two jobs: the product interfaces we build, and the single-file HTML artifacts an agent writes for people to read. Same tokens, same type, same components. Sections 1 to 12 define the system. Sections 13 to 20 apply it to artifacts and live in the `html-artifacts` skill (`references/design-artifacts.md`).

**Token references.** The YAML front matter is the machine-readable source. Prose refers to the same values as CSS custom properties, so `{colors.accent}` is `--accent` and `{typography.label}` is the `.label` role. Never inline a hex value in generated code when a token exists.

## Overview

A surface built on this system looks like a Risograph broadsheet that learned to run in a terminal: a near-white sheet with heavy ink rules and a bold grotesque verdict on the light side, a slate console with electric cobalt and the same grotesque display on the dark side. Ink carries prose and primary action. Cobalt `{colors.accent}` is the one action and selection hue: links, focus, selected chips, active rules, the hot path, a panel's hard offset shadow. A single pink print spot `{colors.spot}` adds the second ink — a small square before a kicker, a highlighter behind the one phrase that matters, the offset shadow under a primary button. It is decoration only and never the sole carrier of meaning. Red, amber, and green remain the only status hues: blocking, at risk, done. They appear as tinted rounded-square badges, 4px edges, and inline text, never as filled blocks behind paragraphs. Panels and lead cards wear a 2px ink border and, sparingly, a hard 4px offset shadow with no blur. Nothing soft-shadowed exists below a popover. Motion is short and answers a question.

**Key characteristics**

- Two canvases, one family: **Broadsheet** (light) is a near-white sheet `{colors.page}` with ink rules and cobalt; **Night** (dark) is slate `{colors.page}` with lifted cobalt. Both use Bricolage Grotesque display, Inter Tight body and JetBrains Mono. Dark is a first-class theme, not an inversion.
- Ink does the talking, cobalt does the acting: `{colors.accent}` for links, focus, selection, active rules, and lead-panel offset shadows.
- A pink spot `{colors.spot}` for print punctuation: kicker squares, `mark` highlights, button offset shadows.
- Three status colours with fixed meanings, carried as text, edges, and soft tints on rounded-square badges.
- Rounded-square geometry: radii 4 / 6 / 8 / 10 / 12, shrinking as elements nest. Pills are reserved for dots, toggles, and progress tracks — never chips or badges.
- Heavy rules: 2px `{colors.rule-strong}` under headers and above tables; 1px `{colors.rule}` hairlines between rows.
- Hard offset shadows on at most one or two moments per view: primary buttons (`2px 2px 0` spot) and lead panels (`4px 4px 0` accent).
- Range by design: every page type leads with its own element and compositions vary — editorial spread, board, split, sheet, poster/deck — not one template with different words.
- Interactive by default: the reader filters, sorts, expands, steps, or toggles, not only scrolls.
- Three faces, one Google Fonts request: Bricolage Grotesque 600/700, Inter Tight 400/500/600, JetBrains Mono 400/500/600.
- Motion in three durations, 120 / 200 / 300ms, honouring reduced motion.

---

## 1. Principles

| Principle | Meaning |
|---|---|
| **Print energy, product discipline** | Heavy rules, spot inks, display type, hard offset shadows — arranged with tool-grade clarity. |
| **Ink for prose, cobalt for action** | Ink text and primary buttons; cobalt marks what can be clicked, selected, focused, or followed. |
| **The spot is punctuation** | Pink appears as a kicker square, a highlight mark, or a button shadow — never as a status, never as body colour. |
| **Color means something** | Status colours are red, amber, green only. If a colour can be removed without losing information, remove it. |
| **Two canvases, one system** | Broadsheet and Night share tokens, geometry, and components; type and colour flip together with the theme. |
| **Shape follows content** | A review looks like findings on a diff, an incident like a timeline, an options page like columns, a deck like slides. Same identity, different structure. |
| **Range kills sameness** | Two artifacts of different types should not share a skeleton. Vary composition, density, lead element, and interaction model — not just accent colour. |
| **Rounded squares over pills** | 4–10px radii on controls, badges, panels. Pills only for dots and toggles. |
| **Rules over boxes, then bold boxes** | Start with a 2px rule and whitespace; when a panel is earned it gets a 2px ink edge and maybe a hard offset shadow. |
| **Dynamic by default** | The reader can filter, sort, toggle, expand, step, or inspect. Static walls of text are the failure mode. |
| **Motion confirms, never entertains** | Every animation answers "what just happened?" and finishes in under 300ms. |
| **8px is law** | Spacing, sizing, and radii are multiples of 4, preferring 8. |

Reject the "AI default look": gradient heroes, four shades of indigo, emoji headers, glassmorphism, card-inside-card layouts, centred-everything heroes, logo placeholders, generic ivory plus terracotta, tracked uppercase on every label, and a brand hue sprinkled as decoration. The light canvas is neutral near-white with ink rules, cobalt, and the pink spot — never warm ivory. Three or more tells in a draft means restart it.

---

## 2. Color

Light is the **Broadsheet**; dark is **Night**. Both are selected by `prefers-color-scheme` and overridable with `data-theme`.

```css
:root, [data-theme="light"] {
  --page:        #f7f7f5;   /* near-white canvas */
  --surface:     #ffffff;   /* cards, panels, rail, inputs */
  --well:        #f0f0ee;   /* code background, muted fills */
  --rule:        #e2e2df;   /* hairline row borders */
  --rule-strong: #1c1915;   /* 2px rules, table header edge, panel borders */

  --ink:         #1c1915;   /* primary text, primary button fill */
  --ink-soft:    #5b5245;   /* secondary text, captions, labels */
  --ink-faint:   #857a69;   /* metadata only */

  --accent:        #2b4bff;                /* cobalt: links, focus, selected chips, active rules, hot path, panel shadow */
  --accent-active: #1e3ae0;
  --accent-soft:   rgba(43, 75, 255, 0.10);
  --on-accent:     #ffffff;                /* text on ink, accent, and danger fills */

  --spot:        #ff5fa2;   /* pink print spot: kicker squares, mark, button shadow — decoration only */
  --spot-soft:   #ffd2df;   /* highlight behind marked text */

  --danger:      #c0392b;  --danger-soft: #ffd2df;  /* blocking, critical, error, removed */
  --warn:        #8f5a00;  --warn-soft:   #ffe6b8;  /* at risk, in progress, attention */
  --ok:          #1f7a4d;  --ok-soft:     #cfe8d8;  /* done, safe, added */
  --on-danger:   #ffffff;

  --shadow-control: 2px 2px 0 var(--spot);
  --shadow-panel:   4px 4px 0 var(--accent);
  --shadow-pop:     0 8px 24px rgba(0, 0, 0, 0.18);
  --shadow-modal:   0 24px 64px rgba(0, 0, 0, 0.22);
}

@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) {
  --page:        #0b0f16;   /* slate console */
  --surface:     #111a28;
  --well:        #151f30;
  --rule:        #243149;
  --rule-strong: #44546f;

  --ink:         #f1f5fb;
  --ink-soft:    #aab8cf;
  --ink-faint:   #8b9dbb;

  --accent:        #6b9bff;   /* electric cobalt lifted for dark */
  --accent-active: #8fb5ff;
  --accent-soft:   rgba(107, 155, 255, 0.14);
  --on-accent:     #0b0f16;

  --spot:        #ff5fa2;
  --spot-soft:   rgba(255, 95, 162, 0.22);

  --danger:      #ff7b86;  --danger-soft: rgba(255, 123, 134, 0.18);
  --warn:        #ffb454;  --warn-soft:   rgba(255, 180, 84, 0.16);
  --ok:          #4fd39a;  --ok-soft:     rgba(79, 211, 154, 0.16);
  --on-danger:   #0b0f16;

  --shadow-control: 2px 2px 0 var(--spot);
  --shadow-panel:   4px 4px 0 var(--accent);
  --shadow-pop:     0 8px 24px rgba(0, 0, 0, 0.36);
  --shadow-modal:   0 24px 64px rgba(0, 0, 0, 0.44);
} }
[data-theme="dark"] { /* same values as the media block */ }
```

**Rules**

- Ink is text and the primary button. Cobalt is the action/selection accent and links are always underlined (`text-decoration-color` cobalt at 45%, full cobalt on hover); colour is not what marks a link, the underline is.
- The pink spot is decorative punctuation only: the 8px square before a kicker, `mark` background, the offset shadow under a primary button or lead panel. Never encode status with pink and never set small paragraphs in it — pink on the page is 2.6:1.
- Status colour appears as tinted badges, a 4px row edge, 2–3px rules, or inline text. Never as a filled block behind paragraphs (danger button excepted).
- Body text on `--page` and `--surface` meets WCAG AA: on `--page` light ink 16.3:1, ink-soft 7.2:1, accent 5.5:1, danger 5.1:1, warn 5.4:1, ok 5.0:1 (higher on `--surface`); dark ink 17.5:1, ink-soft 9.6:1, accent 7.1:1, danger 7.7:1, warn 10.9:1, ok 10.2:1. `--ink-soft` is the floor for readable text; `--ink-faint` (3.9:1 light, 7:1 dark) is metadata and non-essential text only.
- Dark mode lifts chromatic values; never reuse light values on dark. Cobalt shifts from `#2b4bff` to `#6b9bff`; statuses lighten.
- No gradients. Two inks plus statuses is the whole palette.

---

## 3. Typography

Three families in one Google Fonts request, the same in both themes. Bricolage Grotesque carries display headings and stats (700), Inter Tight carries body, labels, buttons, and UI (400/500/600), JetBrains Mono carries kickers, code, and meta (400/500/600).

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,700&family=Inter+Tight:wght@400;500;600&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">
```

```css
:root {
  --display: "Bricolage Grotesque", "Inter Tight", system-ui, sans-serif;
  --display-weight: 700; --h1-track: -0.03em; --h2-track: -0.025em;
  --sans:    "Inter Tight", "Inter", "Segoe UI", -apple-system, system-ui, sans-serif;
  --mono:    "JetBrains Mono", "IBM Plex Mono", "Cascadia Code", Consolas, ui-monospace, monospace;
}
body { font-kerning: normal; text-rendering: optimizeLegibility; -webkit-font-smoothing: antialiased; }
code, pre { font-variant-ligatures: none; }
```

| Role | Face | Size / Line | Weight | Tracking | Use |
|---|---|---|---|---|---|
| `h1` | display | 36 / 1.1 | 700 | -0.03em | One per page or view |
| `h2` | display | 26 / 1.18 | 700 | -0.025em | Section, view title |
| `h3` | sans | 17.5 / 1.35 | 600 | -0.01em | Card title, subsection, modal title |
| `body-lg` | sans | 17 / 1.65 | 400 | 0 | Long-form reading: reports, plans, explainers |
| `body` | sans | 15 / 1.55 | 400 | 0 | UI text, tools, editors, short paragraphs |
| `body-sm` | sans | 13 / 1.5 | 400 | 0 | Table cells, captions, helper text, metadata |
| `label` | sans | 12.5 / 1.3 | 500 | 0 | Sentence case labels, stat captions, badges (11.5–12px) |
| `kicker` | mono | 10 / 1.25 | 500 | 0.1em | Uppercase print kicker/eyebrow: at most one per header or section, 8px below |
| `code` | mono | 13 / 1.55 | 400 | 0 | Inline and block code |
| `stat` | display | 30 / 1 | 700 | -0.03em | Numbers in stat tiles and hero stats |

**Rules**

- Bricolage Grotesque (display, 700) is used in both themes; headings and stats are the only 700 text. Inter Tight body and labels never exceed 600. Headings bind weight and tracking to `--display-weight`, `--h1-track`, and `--h2-track` so a theme override can shift them without touching each rule.
- Headings tighten as they grow. Display headings use the tight negative tracking above; body text is never letter-spaced.
- **Sentence case everywhere, with one exception:** the mono uppercase kicker (`kicker` role, 0.1em tracking, preceded by an 8px pink square). Use it once per header or major section for ticket IDs, verdict labels, or categories — not on every label, table header, or button.
- Kickers are the only uppercase text in the system. Badges, chips, table headers, and labels stay sentence case.
- Numbers in tables, stats, and timelines use `font-variant-numeric: tabular-nums`.
- Real quotes and dashes in prose. No exclamation marks.
- Prose runs full width of its container by default — no `max-width` cap. A narrow text column sitting inside an otherwise full-width view reads as broken layout, not restraint; this was a real complaint against shipped artifacts, not a hypothetical.
- Inline `code` of up to about 20 characters (flags, names, short paths) gets `white-space: nowrap`, so `-e` never splits into `-` and `e` at its hyphen. Longer tokens (a branch name, a dotted method path) get `class="long"`, which wraps with `overflow-wrap: anywhere`, because an unbroken long token in a `1fr` grid column otherwise pushes the column past the viewport at narrow widths. Both are real, repeat bugs; verify at 360–400px with the real tokens in place, not lorem ipsum.

---

## 4. Spacing and layout

Base unit 4px, prefer 8.

| Token | px | Use |
|---|---|---|
| `xxs` | 4 | Icon-to-label gap, badge padding |
| `xs` | 8 | Gap between related controls, inline gaps |
| `sm` | 12 | Chip padding, input padding |
| `md` | 16 | Button padding, compact card padding, toast padding |
| `lg` | 24 | Card padding, grid gap, gap between unrelated groups |
| `xl` | 32 | Between content blocks |
| `2xl` | 48 | Between sections, view padding vertical |
| `3xl` | 64 | Page-level section gap |

**Whitespace philosophy.** Whitespace groups; rules separate only when whitespace cannot. Related controls sit `xs` apart, unrelated groups `lg`, sections `3xl`. When a rule is present, make it worth seeing: 2px `--rule-strong` for section and table rules, 1px `--rule` for hairlines inside a component.

**Containers.** Prose runs full width of its pane, no measure cap. Panes and tool layouts cap at 1200px (artifacts 1100px). Rail 220px, master list 280px. Pane padding `2xl` `2xl` desktop, `lg` `md` mobile.

**Breakpoints**

| Name | Width | Columns | Gutter |
|---|---|---|---|
| `sm` | 640 | 4 | 16 |
| `md` | 768 | 8 | 24 |
| `lg` | 1024 | 12 | 24 |
| `xl` | 1280 | 12 | 32 |

**Collapsing strategy**

| Element | Below `lg` | Below `sm` |
|---|---|---|
| Rail / sidebar | Horizontal chip strip pinned to the top | Same |
| Master list + detail | Stacked, list above detail | Same |
| Top bar actions | Primary stays, secondary into a menu | Icon-only primary |
| Data table | Horizontal scroll, sticky first column | Rows become label/value cards |
| Card grid | 3 → 2 columns | 1 column |
| Modal | Same, narrower | Full-screen sheet from the bottom |
| Toast | Same | Full width above the bottom safe area |
| Two-column form | One column | Same |

**Images.** Frames at `--radius-xl` (10px) with a 2px `--rule-strong` edge, scaling within the grid cell. `object-fit: cover` for photos, `contain` for screenshots and diagrams. Diagrams are inline SVG, never bitmaps.

---

## 5. Shape and elevation

```css
:root {
  --radius-sm:   4px;    /* marks, inline code, tag interiors */
  --radius-md:   6px;    /* badges, chips */
  --radius-lg:   8px;    /* buttons, inputs, code blocks, small panels */
  --radius-xl:   10px;   /* cards, details, tables, stat strips */
  --radius-2xl:  12px;   /* modals, large sheets */
  --radius-full: 9999px; /* dots, toggles, progress tracks only */
}
```

Rounded squares are the signature: chips and badges at `md` (6px), buttons and inputs at `lg` (8px), cards and lead panels at `xl` (10px), marks and inline code at `sm` (4px). Nested radii shrink: a card at `xl` holds controls at `lg` or `md` and code/marks at `sm`. Never use `--radius-full` on chips, badges, or buttons.

| Level | Surface | Border | Shadow | Use |
|---|---|---|---|---|
| 0 | `--page` | none | none | Canvas |
| 1 | `--page` | 2px `--rule-strong` top/bottom rule | none | Editorial section, table shell, timeline |
| 2 | `--surface` | 2px `--rule-strong` (cards, lead panels); 1.5px `--rule-strong` (inputs, secondary buttons) | none; lead panel or hero card may take `--shadow-panel` (4px 4px 0 accent) | Cards, inputs, details, tabs |
| 3 | `--surface` | 2px `--rule-strong` | `--shadow-pop` (soft, blurred) | Popover, dropdown, toast |
| 4 | `--surface` | 2px `--rule-strong` | `--shadow-modal` (soft, blurred) + backdrop `rgba(0,0,0,.5)` | Modal |

**Hard offset shadows.** `--shadow-control` (`2px 2px 0` spot pink) sits under primary buttons. `--shadow-panel` (`4px 4px 0` cobalt) sits under a lead panel or feature card — one or two per view, never on every card. Offset shadows have zero blur and zero spread; a pressed primary button shifts `translate(1px, 1px)` and drops to `1px 1px 0`. Soft blurred shadows exist only for popovers and modals. No glassmorphism and no `backdrop-filter` except the modal backdrop. Sticky bars are opaque `--page` with a 2px `--rule-strong` bottom edge.

---

## 6. Motion

```css
:root {
  --ease-out:    cubic-bezier(0.16, 1, 0.3, 1);
  --ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);
  --dur-fast:  120ms;   /* color, border, shadow, focus ring */
  --dur-base:  200ms;   /* reveal, fade, view switch */
  --dur-slow:  300ms;   /* modal */
}
@media (prefers-reduced-motion: reduce) { *, *::before, *::after { transition: none !important; animation: none !important; } }
```

| Interaction | Recipe |
|---|---|
| Press (primary) | `translate(1px, 1px)` + shadow shrinks, `--dur-fast` |
| Focus | Ring appears at `--dur-fast` |
| Chip select | Background/border/colour at `--dur-fast`, no bounce |
| Popover, dropdown | `opacity 0→1` + `translateY(-4px→0)`, `--dur-base --ease-out` |
| Modal | Backdrop fade `--dur-base`, panel `scale(0.96→1)` + fade `--dur-slow --ease-out` |
| Toast | Slide in from edge `--dur-base --ease-out`, exit fade `--dur-fast` |
| View switch | Fade `--dur-base`, optional 4px rise. Never slide |
| Details | Chevron rotates `--dur-fast`, content appears instantly |
| Skeleton | `opacity` pulse 1.5s, never shimmer |

---

## 7. Components

States documented: default, active or pressed, focus, disabled, and error where it applies. Hover shifts `border-color` and `color` at `--dur-fast` and is not specified per component. Variants are separate front-matter entries.

### Kicker / eyebrow

- Mono 10px, weight 500, line-height 1.25, tracked `0.1em`, uppercase, `--ink-soft`, `8px` bottom margin; optional accent colour for the current view.
- Preceded by an 8px square in `--spot` (radius 2px) with a `xs` gap. At most one per header or section.
- Carries ticket IDs, verdict labels, or categories. Never every label.

### Button

| Variant | Background | Text | Border | Shadow | Active |
|---|---|---|---|---|---|
| Primary | `--ink` | `--on-accent` | `--ink` | `--shadow-control` | translate 1px, shadow `1px 1px 0` |
| Secondary | transparent | `--ink` | 1.5px `--rule-strong` | none | `--well` |
| Ghost | transparent | `--ink-soft` | none | none | `--well`, text `--ink` |
| Danger | `--danger` | `--on-danger` | none | none | darken 8% |

- Heights `sm` 28, `md` 36, `lg` 44. Horizontal padding `sm` / `md` / `lg`. Icon-only buttons are square.
- `body` family at 14–15px, weight 500; radius `--radius-lg` (8px). Never pill.
- Focus: `outline: 2px solid var(--accent); outline-offset: 2px`. Never remove.
- Disabled: `opacity: .5`, no pointer.
- Loading: swap label for a 16px spinner, preserve width.

### Input

- Height 36, padding `0 sm`, `--surface`, `1.5px --rule-strong`, radius `--radius-lg` (8px), `body`.
- Focus: border `--accent`, `box-shadow: 0 0 0 3px var(--accent-soft)`.
- Error: border `--danger`, helper in `body-sm` `--danger` below.
- Label above in `label` role, `--ink-soft`. Placeholder `--ink-faint`.

### Card

- `--surface`, 2px `--rule-strong`, radius `--radius-xl` (10px), padding `20px 24px`.
- A **lead card** may add `--shadow-panel` (`4px 4px 0 var(--accent)`); interior cards and repeated list cards carry no shadow.
- Header row: `h3` plus optional action, then `md` gap.
- Use a card only when a rule and whitespace would not group the content.

### Badge

- Rounded square: `label` role at 11.5–12px, weight 600, sentence case, radius `--radius-md` (6px), padding `3px 8px`, border `1.5px solid var(--ink)`, background a soft semantic tint, text `--ink`.
- One class sets the tint: `--danger-soft` blocking, `--warn-soft` at risk, `--ok-soft` done, `--accent-soft` info or question, `--well` neutral. Text stays ink so the label always reads; meaning is never colour alone.
- Standalone status text (not a badge) uses `--danger`, `--warn`, `--ok` at body sizes only.

### Mark and highlight

- `<mark>`: `--spot-soft` background, `--ink` text, radius 4px, 0 4px horizontal padding. One marked phrase per section at most.
- It highlights the sentence the page exists to deliver; it is not for every em term.

### Chip (filter, toggle)

- Rounded square, height 28, radius `--radius-md` (6px), `label` role, transparent background, `1.5px --rule-strong` border, `--ink` text, padding `0 sm`, trailing count in mono 10.5px at 72% opacity. A leading 8px dot in a semantic hue when it filters by status.
- Selected (`aria-pressed="true"`): `--accent` fill, `--accent` border, `--on-accent` text, weight 600. Never a tinted pill.
- One row of chips above the content they filter, with a live "Showing n of m" line under it.

### Tab bar

- Sticky at `top: 0`, `--page` background, 2px `--rule-strong` bottom edge, `overflow-x: auto`. Sits directly under the header.
- Tab: `body` family weight 500, `--ink-soft`, padding `10px 14px`, `2px` transparent bottom border pulled down `-1px` over the rule. Leading 7px status dot in a semantic colour or `--rule-strong`. Trailing count in `label` `--ink-faint`.
- Active: `--ink` text, weight 600, bottom border `--accent` (2px).
- Two to six tabs. Never wrap; scroll. Scrollbar hidden (`overflow-y: hidden; scrollbar-width: none`).
- Only for genuinely separate views (current vs proposed, one view per option). Sections of one page ("Overview, Details, Risks") are stacked, not tabbed.

### Rail (Sidebar shell only)

- Rail 220px, `--surface`, right 1px `--rule`, sticky full height. Title in `h3`, metadata in `body-sm` `--ink-faint`.
- Nav item height 34, padding `7px sm`, radius `--radius-lg` (8px), `body`, `--ink-soft`, same dot and count as a tab.
- Active: `--accent-soft` background, `--ink` text, weight 600, 3px `--accent` left edge.
- Below `lg`, the rail becomes a horizontal chip strip pinned to the top.

### Table

- Wrapped in a panel: `--surface`, 2px `--rule-strong`, radius `--radius-xl`, `overflow-x: auto`.
- Header: `label` role, `--ink-soft`, `--page` background, sticky, bottom 2px `--rule-strong` — **only on a table with no horizontal-scroll wrapper.** An `overflow-x: auto` ancestor (needed for a wide table on a narrow screen) silently computes its own `overflow-y` to `auto` too, which makes that wrapper — not the viewport — the sticky containing block. The header still renders `position: sticky` but never visibly pins; it's dead CSS. A table wide enough to need horizontal scroll does not get a sticky header from this rule; it gets one only if you also give the wrapper a bounded height and scope `top` to it, which is a different, heavier pattern — don't reach for it by default.
- Cells: `body-sm`, padding `10px sm`, bottom 1px `--rule`. Numeric columns right-aligned, tabular figures; identifier columns may use `--mono` at 12.5px.
- Below `sm`, rows become label/value cards.

### TL;DR

- `--surface`, 2px `--rule-strong` border with a 6px `--accent` left edge, radius `0 10px 10px 0`, padding `16px 20px`, `body-lg`. Full width of its container; a narrower TL;DR above full-width content reads as a layout mistake, not restraint. One paragraph.
- For pages whose answer is a conclusion in prose: incidents, status reports, plans, audits. Other pages carry the answer in their own header form (a PR head with a verdict badge, an explainer's one-sentence summary).

### Stat strip

- Grid of tiles with 1px `--rule` gaps inside a 2px `--rule-strong` frame at `--radius-xl` (10px); tiles `--surface`, padding `14px 16px`.
- Number in `stat` (30px display face), label in `label` `--ink-soft` beneath, optional delta in `body-sm` semantic colour. The key tile may take `--accent-soft` tint.
- Three to six tiles. More is a table.
- Only for real numbers the reader acts on: status metrics, a plan's target and phase counts, audit totals. If filling the tiles needs an invented number, drop the strip.

### Takeaway

- First element after a view heading. `body`, `--ink-soft`, full width, one sentence stating what the view concludes.

### Code block

- `--well`, 1.5px `--rule-strong` border, radius `--radius-lg` (8px), padding `14px 16px`, `code` role, ligatures off, `overflow-x: auto`. Copy button top-right in `body-sm` (secondary button, height 28).
- Inline `code`: `--well`, radius `--radius-sm` (4px), padding `2px 5px`, mono 12.5–13px.

### Details

- `--surface`, 2px `--rule-strong`, radius `--radius-xl` (10px), `overflow: hidden`; summary in `body` weight 600 with a visible 6px chevron that rotates 90° when open.
- Closed by default for appendices, logs, full code.

### Callout / note

- 4px `--warn` left edge (or `--accent` for informational), 8% `--warning-soft` or `--accent-soft` background, radius `0 10px 10px 0`, padding `12px 16px`. Holds the caveat or weak claim up front.

### Modal

- Max width 480 dialog, 720 form, 960 content. Radius `--radius-2xl` (12px), 2px `--rule-strong`, padding `lg`, level-4 elevation.
- Title `h3`, close as ghost button top-right, actions right-aligned in footer with `xs` gap.

### Toast

- Bottom-right, width 360, `--surface`, 2px `--rule-strong`, radius `--radius-lg` (8px), padding `md`, level-3 elevation. Left 4px semantic edge. Auto-dismiss 5s, pause on hover.

### Empty state

- Centred, max 360, padding `2xl lg`. 40px `--ink-faint` inline SVG glyph, `h3`, `body` in `--ink-faint`, one primary action.

---

## 8. Iconography

- Inline SVG, 1.5px stroke, `currentColor`. Sizes 16 inline and buttons, 20 nav and lists, 24 empty states.
- In product code, Lucide. In artifacts, draw the glyph inline; no icon library requests.
- Icon-to-label gap `xs`. Never multi-color, never filled.

---

## 9. Accessibility

- Contrast AA everywhere (light ink 16.3:1, ink-soft 7.2:1; dark ink 17.5:1, ink-soft 9.6:1; semantic colours ≥5:1 on the page, ≥7.5:1 on slate). AAA for body text where feasible.
- The pink spot is decorative only: never use it for essential text or as the sole status cue on the page.
- Every interactive element has a visible focus ring (`2px solid var(--accent)`, offset 2). Keyboard order matches visual order.
- Hit targets minimum 40×40 on touch, 32×32 on pointer.
- Colour never the sole carrier of meaning. Pair with text or a glyph.
- `prefers-reduced-motion` collapses all motion. `prefers-color-scheme` selects the theme until overridden.
- All images have `alt`. Decorative ones get `alt=""`. SVG diagrams carry a `<title>`.

---

## 10. Voice

- Sentence case for everything, including buttons and headings — except the mono uppercase kicker, the one deliberate typographic exception.
- Buttons are verbs: "Save changes", not "Submit" or "OK".
- Errors say what happened and what to do. "Couldn't save. Check your connection and retry."
- No exclamation marks. No "Oops". No emoji in UI or headings.
- Empty states are helpful, not cute.

---

## 11. Tailwind wiring

```js
// tailwind.config.js
export default {
  theme: {
    extend: {
      colors: {
        page: 'var(--page)', surface: 'var(--surface)', well: 'var(--well)',
        rule: { DEFAULT: 'var(--rule)', strong: 'var(--rule-strong)' },
        ink: { DEFAULT: 'var(--ink)', soft: 'var(--ink-soft)', faint: 'var(--ink-faint)' },
        accent: { DEFAULT: 'var(--accent)', active: 'var(--accent-active)', soft: 'var(--accent-soft)', on: 'var(--on-accent)' },
        spot: { DEFAULT: 'var(--spot)', soft: 'var(--spot-soft)' },
        danger: { DEFAULT: 'var(--danger)', soft: 'var(--danger-soft)', on: 'var(--on-danger)' },
        warn: { DEFAULT: 'var(--warn)', soft: 'var(--warn-soft)' },
        ok: { DEFAULT: 'var(--ok)', soft: 'var(--ok-soft)' },
      },
      borderRadius: { sm: '4px', md: '6px', lg: '8px', xl: '10px', '2xl': '12px' },
      fontFamily: { display: 'var(--display)', sans: 'var(--sans)', mono: 'var(--mono)' },
      boxShadow: {
        control: 'var(--shadow-control)', panel: 'var(--shadow-panel)',
        pop: 'var(--shadow-pop)', modal: 'var(--shadow-modal)',
      },
      transitionTimingFunction: { out: 'var(--ease-out)' },
      transitionDuration: { fast: '120ms', base: '200ms', slow: '300ms' },
    },
  },
}
```

---

## 12. Do / Don't

| Do | Don't |
|---|---|
| Near-white page, ink rules, cobalt and pink spots | Generic ivory plus terracotta, or gradient heroes |
| Ink for primary action and prose; cobalt for links, focus, selection, active rules | A third action hue, indigo/violet, or teal |
| Rounded squares: 4 / 6 / 8 / 10 radii on controls, badges, panels | Pill chips, pill badges, pill buttons |
| 2px `--rule-strong` section and table rules | Hairline-everything or double hairline borders |
| Hard offset shadows on primary buttons and at most a lead panel | Soft blurred shadows on cards, or an offset shadow on every card |
| Bricolage Grotesque display, Inter Tight body, JetBrains Mono code | Mixing in a second display face or mono body text |
| Inter Tight prose and labels; mono only for kickers, code, counts | Geist-style tracked uppercase on every label |
| One mono uppercase kicker per header or section | Uppercase table headers, badges, buttons, or eyebrows everywhere |
| Pink spot as punctuation: kicker square, mark, button shadow | Pink as status colour, paragraph colour, or sole meaning |
| Tinted rounded-square badges with ink text and ink outline | Filled semantic blocks behind text (danger button excepted) |
| Sentence case labels in `--ink-soft` | Title Case Everywhere |
| Tighten display tracking | Letter-space body text |
| Vary composition, lead element, and interaction per page type | The same header + chips + single column for every artifact |
| Fade between views; step and filter instantly | Slide, bounce, or animate layout |
| Lead with the page type's own element | The same header, stat strip, and tabs on every page |
| One focused page, appendices in `<details>` | One long static column, or tabs to hide length |
| `--ink-soft` for secondary text | Pure gray `#888` |
| Both themes from tokens | Fixed light colours in dark mode |

---

# Artifacts

§13–20 (HTML or markdown, universal requirements, shells, structural patterns, page types, base block and starters, dynamic recipes, workflow, review checklist) live in the `html-artifacts` skill at `~/.agents/skills/html-artifacts/references/design-artifacts.md`, so they load only when an artifact is being built. Section numbers are unchanged. Load that skill before writing any HTML artifact; §1–12 above still apply to every artifact.

---

## 21. Sources

Principles and patterns were adapted from these. Tokens, type, and palette are ours.

- [The unreasonable effectiveness of HTML](https://claude.com/blog/using-claude-code-the-unreasonable-effectiveness-of-html), Anthropic. Why HTML, use cases, workflow.
- [dogum/html-artifacts](https://github.com/dogum/html-artifacts). Triggers, universal requirements, page types, anti-patterns. Installed locally as the `html-artifacts` skill.
- [duyet/codex-claude-plugins good-html](https://github.com/duyet/codex-claude-plugins/blob/master/good-html/SKILL.md). Radio-state tabs, review checklist structure.
- [ChatPRD, How I AI](https://www.chatprd.ai/how-i-ai/claude-code-anthropic-thariq-shihipar-on-replacing-markdown-with-html). Brainstorm → plan → micro-app chain, verification per step, micro-app recovery patterns, living design system from a repo.
- [getdesign.md](https://getdesign.md) DESIGN.md files for x.ai, The Verge, Sentry, OpenCode, Notion, ClickHouse. File format only: YAML token front matter, overview with key characteristics, whitespace philosophy, collapsing strategy, iteration guide, known gaps.
- [VoltAgent/awesome-design-md](https://github.com/VoltAgent/awesome-design-md) DESIGN.md files for Vercel and Linear (2026-10 refresh): monochrome ink as the action color, Geist, 600-weight headings with tight negative tracking, hairline-and-luminance depth, the dark surface ladder. Their restrained monochrome direction was the previous "Ink" system, retired in December 2026 for feeling dry and interchangeable.
- [anthropics/skills frontend-design](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md). Its list of generic AI looks retired tracked uppercase labels and named cream-plus-terracotta as a cliché.
- [html-effectiveness examples](https://thariqs.github.io/html-effectiveness/), Thariq Shihipar. Twenty example artifacts, one palette, twenty different structures. The model for §17: each page type gets its own header and leads with its own element. Structure only; their palette isn't ours.
- Risograph print and broadsheet editorial conventions: two-ink spot colour, heavy rules, rounded-square labels, bold grotesque display headlines, and hard offset shadows. Lifted as visual grammar, not as a third-party spec.

## 22. Iteration guide

1. **One component at a time.** Change its front-matter entry and its prose together. Every property must reference an existing token.
2. **Variants are separate entries.** `-active`, `-focused`, `-error`, `-disabled` get their own keys.
3. **Tokens, not hex.** In this file and in generated code, reference `{colors.x}` or `--x`. A raw hex outside §2 and the §18.1 base block is a bug.
4. **Chromatic budget is fixed.** Ink, cobalt accent, one decorative pink spot, three semantics. Adding a new hue is a different system, not an addition.
5. **Section numbers are stable.** AGENTS.md and the `html-artifacts` skill cite §13, §15, §17, §18, §20 by number, in this file and in `html-artifacts/references/design-artifacts.md`. Add at the end or as subsections; never renumber.
6. **Page types, starters, dynamic recipes, checklist, and `check.mjs` move together.** A type added to §17 needs a starter (or a named example) in §18.3 and a lead-element rule in `html-artifacts/scripts/check.mjs`. Anything §20 marks ✓auto must be checked by the script. A token change here must be mirrored in the §18.1 base block.
7. **Re-render after touching the base block or a starter.** Run `node ~/.agents/skills/html-artifacts/scripts/check.mjs <file> --out <dir>`. It frames the page in 400 and 1440 px iframes (Chromium clamps real windows to about 500 px), checks light and dark and every view with `<details>` open, and saves screenshots.

## 23. Known gaps

- Print styles are not specified. Artifacts saved to PDF need `@media print` rules that show all views stacked and hide the rail.
- No shared glyph sheet. Chevron, check, warning, and external-link glyphs are redrawn per artifact.
- Fonts depend on one external request for three families. An air-gapped reader sees the fallback stacks (Inter Tight or Segoe UI, JetBrains Mono or Consolas), close but not identical to the Google faces.
- Bricolage Grotesque is the display face in both themes, so headline line breaks stay consistent between light and dark.
