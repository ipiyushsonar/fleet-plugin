---
version: alpha
name: Piyush Design System
description: One restrained system for product UI and for the single-file HTML artifacts an agent produces. Monochrome neutrals, light by default with a full dark theme, no brand hue (ink is the accent), three semantic colors with fixed meanings. Geist for headings, prose, controls and labels, Geist Mono for code, loaded from Google Fonts so every machine renders the same page. Hairlines over boxes, no shadows below a popover, motion under 300ms, and a structure that follows the content, so each kind of page has its own shape.

colors:
  page: "#fafafa"
  surface: "#ffffff"
  well: "#f4f4f5"
  rule: "#ebebeb"
  rule-strong: "#d4d4d8"
  ink: "#171717"
  ink-soft: "#52525b"
  ink-faint: "#80808a"
  accent: "#171717"
  accent-active: "#000000"
  accent-soft: "rgba(23, 23, 23, 0.08)"
  on-accent: "#ffffff"
  danger: "#c0172f"
  warn: "#a35200"
  ok: "#157f3c"

typography:
  h1:
    fontFamily: "Geist, Inter, Segoe UI, system-ui, sans-serif"
    fontSize: 34px
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: -0.035em
  h2:
    fontFamily: "Geist, Inter, Segoe UI, system-ui, sans-serif"
    fontSize: 26px
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: -0.025em
  h3:
    fontFamily: "Geist, Inter, Segoe UI, system-ui, sans-serif"
    fontSize: 17px
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: -0.01em
  body-lg:
    fontFamily: "Geist, Inter, Segoe UI, system-ui, sans-serif"
    fontSize: 17px
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: 0
  body:
    fontFamily: "Geist, Inter, Segoe UI, system-ui, sans-serif"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: 0
  body-sm:
    fontFamily: "Geist, Inter, Segoe UI, system-ui, sans-serif"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: 0
  label:
    fontFamily: "Geist, Inter, Segoe UI, system-ui, sans-serif"
    fontSize: 12.5px
    fontWeight: 500
    lineHeight: 1.3
    letterSpacing: 0
  code:
    fontFamily: "Geist Mono, JetBrains Mono, Consolas, ui-monospace, monospace"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: 0
  stat:
    fontFamily: "Geist, Inter, Segoe UI, system-ui, sans-serif"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: -0.03em

rounded:
  sm: 4px
  md: 6px
  lg: 8px
  xl: 12px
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

components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "0 {spacing.md}"
    height: 36px
  button-primary-active:
    backgroundColor: "{colors.accent-active}"
    textColor: "{colors.on-accent}"
  chip:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink-soft}"
    borderColor: "{colors.rule-strong}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: "0 {spacing.sm}"
    height: 28px
  chip-selected:
    backgroundColor: "{colors.accent-soft}"
    textColor: "{colors.accent}"
    borderColor: "{colors.accent}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    borderColor: "{colors.rule-strong}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "0 {spacing.md}"
    height: 36px
  button-secondary-active:
    backgroundColor: "{colors.well}"
    textColor: "{colors.ink}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.ink-soft}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "0 {spacing.sm}"
    height: 36px
  button-danger:
    backgroundColor: "{colors.danger}"
    textColor: "{colors.on-accent}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    height: 36px
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    borderColor: "{colors.rule-strong}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "0 {spacing.sm}"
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
    borderColor: "{colors.rule}"
    rounded: "{rounded.lg}"
    padding: "20px {spacing.lg}"
  badge:
    backgroundColor: "10% currentColor"
    textColor: "{colors.ink-soft}"
    borderColor: "30% currentColor"
    typography: "{typography.label}"
    fontSize: 12px
    rounded: "{rounded.full}"
    padding: "3px 8px"
  badge-danger:
    textColor: "{colors.danger}"
  badge-warn:
    textColor: "{colors.warn}"
  badge-ok:
    textColor: "{colors.ok}"
  badge-accent:
    textColor: "{colors.accent}"
  tab-bar:
    backgroundColor: "{colors.page}"
    borderColor: "{colors.rule}"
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
    borderBottom: "2px solid {colors.accent}"
  rail:
    backgroundColor: "{colors.surface}"
    borderColor: "{colors.rule}"
    width: 220px
    padding: "{spacing.lg} {spacing.sm}"
  nav-item:
    backgroundColor: "transparent"
    textColor: "{colors.ink-soft}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "7px {spacing.sm}"
  nav-item-active:
    backgroundColor: "{colors.well}"
    textColor: "{colors.ink}"
    fontWeight: 600
  table-header:
    typography: "{typography.label}"
    textColor: "{colors.ink-soft}"
    backgroundColor: "{colors.page}"
    borderColor: "{colors.rule-strong}"
    padding: "10px {spacing.sm}"
  table-cell:
    typography: "{typography.body-sm}"
    borderColor: "{colors.rule}"
    padding: "10px {spacing.sm}"
  tldr:
    backgroundColor: "{colors.surface}"
    borderLeft: "3px solid {colors.accent}"
    typography: "{typography.body-lg}"
    padding: "14px 20px"
    maxWidth: none
  stat:
    backgroundColor: "{colors.surface}"
    numberTypography: "{typography.stat}"
    labelTypography: "{typography.label}"
    labelColor: "{colors.ink-soft}"
    padding: "14px {spacing.md}"
  takeaway:
    typography: "{typography.body}"
    textColor: "{colors.ink-soft}"
    maxWidth: none
  code-block:
    backgroundColor: "{colors.well}"
    typography: "{typography.code}"
    rounded: "{rounded.md}"
    padding: "{spacing.md}"
  modal:
    backgroundColor: "{colors.surface}"
    borderColor: "{colors.rule-strong}"
    rounded: "{rounded.xl}"
    padding: "{spacing.lg}"
    shadow: "0 24px 64px rgba(0, 0, 0, 0.18)"
    titleTypography: "{typography.h3}"
  toast:
    backgroundColor: "{colors.surface}"
    borderColor: "{colors.rule-strong}"
    rounded: "{rounded.lg}"
    padding: "{spacing.md}"
    width: 360px
    shadow: "0 8px 24px rgba(0, 0, 0, 0.12)"
  empty-state:
    typography: "{typography.body}"
    textColor: "{colors.ink-faint}"
    padding: "{spacing.2xl} {spacing.lg}"
    maxWidth: 360px
  page-header:
    titleTypography: "{typography.h1}"
    sectionTypography: "{typography.h2}"
    metaTypography: "{typography.body-sm}"
    metaColor: "{colors.ink-faint}"
    padding: "{spacing.xl} 0 {spacing.lg}"
  section-gap:
    between: "{spacing.3xl}"
    withinGroup: "{spacing.xs}"
    betweenGroups: "{spacing.lg}"
    tight: "{spacing.xxs}"
---

# Design System

One system for two jobs: the product interfaces we build, and the single-file HTML artifacts an agent writes for people to read. Same tokens, same type, same components. Sections 1 to 12 define the system. Sections 13 to 20 apply it to artifacts and live in the `html-artifacts` skill (`references/design-artifacts.md`).

**Token references.** The YAML front matter is the machine-readable source. Prose refers to the same values as CSS custom properties, so `{colors.accent}` is `--accent` and `{typography.label}` is the `.label` role. Never inline a hex value in generated code when a token exists.

## Overview

A surface built on this system looks like a precise developer tool: black and white, with color held back until it means something. The canvas is a near-white neutral gray, with no blue or warm cast, and white panels sit on it behind light hairlines. One neutral sans, Geist, carries everything but code: 600-weight, tightly tracked headings, open 400-weight prose, and small 500-weight sentence-case labels in a softer ink, so metadata reads as annotation rather than content. Code alone is Geist Mono. There is no brand hue. Ink does the accent's job: the primary button, the underlined link, the focus ring, the active view, the hot path in a diagram. That leaves the only hues on a page to red, amber, and green, which mean blocking, at risk, and done. They appear as text, edges, and faint tints, never as painted blocks behind text. Nothing casts a shadow except a popover or a modal. Motion is short and answers a question.

**Key characteristics**

- Neutral gray ladder `{colors.page}` → `{colors.surface}` → `{colors.well}`, depth from hairlines and luminance, not shadow
- Ink is the accent: `{colors.accent}` equals `{colors.ink}` and is reserved for action, focus, links, and active state
- Three semantic colors with fixed meanings, shown as text, edges, or 6 to 10% tints. They are the only hues
- Geist for everything but code, Geist Mono for code, both loaded from Google Fonts so every machine renders the same
- Radii from 4 to 12, shrinking as elements nest
- Motion in three durations, 120 / 200 / 300ms, honoring reduced motion
- Layout follows content: the identity above is shared, but each kind of page has its own header and leads with its own main element (a diff, a timeline, a diagram, the options side by side). Tabs and stat strips appear only where the content calls for them

---

## 1. Principles

| Principle | Meaning |
|---|---|
| **Quiet by default** | Neutral surfaces. Color is reserved for action and state, never decoration. |
| **Ink is the accent** | Black does the work of a brand color. A hue on the page is always a status. |
| **Color means something** | Severity, status, category. Never mood. If a color can be removed without losing information, remove it. |
| **Hairlines over boxes** | Separate with a 1px rule and whitespace before reaching for a card or a shadow. |
| **Type carries hierarchy** | Face, size, and weight before boxes, dividers, or color. |
| **Shape follows content** | A review looks like a diff, an incident like a timeline, a plan like a milestone track. Same identity, different structure. A page that could hold any content unchanged is a template, not a design. |
| **Short surface, deep detail** | A page does one job in about two screens on load, with the full detail collapsed inside it. Collapse before adding navigation; split into views only when the content has genuinely separate views. |
| **Interactive by default** | The reader can filter, toggle, expand, or inspect, not only scroll. Controls say what they do and look clickable. |
| **Motion confirms, never entertains** | Every animation answers "what just happened?" and finishes in under 300ms. |
| **8px is law** | Spacing, sizing, and radii are multiples of 4, preferring 8. |

Reject the "AI default look": gradient heroes, four shades of indigo, emoji headers, glassmorphism, card-heavy centered-everything layouts, logo placeholders, warm-paper ivory with a terracotta accent, tracked all-caps eyebrows over every heading, a brand hue sprinkled on decoration. Three or more in a draft means restart it.

---

## 2. Color

Light is the default. Dark is a full theme, not an afterthought. Both are selected by `prefers-color-scheme` and overridable with `data-theme`.

```css
:root, [data-theme="light"] {
  --page:        #fafafa;   /* canvas */
  --surface:     #ffffff;   /* cards, panels, rail, inputs */
  --well:        #f4f4f5;   /* code background, active nav, muted fills */
  --rule:        #ebebeb;   /* hairline borders, card edges */
  --rule-strong: #d4d4d8;   /* input and button borders, table header edge */
  --ink:         #171717;   /* primary text */
  --ink-soft:    #52525b;   /* secondary text, captions, labels, ghost buttons */
  --ink-faint:   #80808a;   /* metadata, placeholder, disabled */

  --accent:        #171717;                /* = ink. Primary button, link, focus, active view, hot path, info */
  --accent-active: #000000;                /* pressed primary */
  --accent-soft:   rgba(23, 23, 23, 0.08); /* input focus ring, active tint */
  --on-accent:     #ffffff;

  --danger: #c0172f;   /* blocking, critical, error, removed */
  --warn:   #a35200;   /* attention, at risk, in progress */
  --ok:     #157f3c;   /* done, safe, added */
}

@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) {
  --page: #0a0a0a; --surface: #111111; --well: #1a1a1a;
  --rule: #242424;  --rule-strong: #3a3a3a;
  --ink: #ededed;   --ink-soft: #a1a1a1;   --ink-faint: #7a7a82;
  --accent: #ededed; --accent-active: #ffffff; --accent-soft: rgba(237, 237, 237, 0.12); --on-accent: #0a0a0a;
  --danger: #ff6b6b; --warn: #f2a33a; --ok: #4ac776;
} }
[data-theme="dark"] { /* same values as the media block */ }
```

**Rules**

- Three chromatic colors, all semantic. Accent is ink, and it also covers info and questions. There is no brand hue; adding one means a different system.
- Links are ink, so they are always underlined (`text-decoration-color` at 40% ink, full ink on hover). Color is not what marks them.
- Chromatic color appears as text, a 3px edge, a 1px outline, or a 6 to 10% tint. Never as a filled block behind text, except the danger button.
- Body text on `--page` and `--surface` meets WCAG AA (ink 17:1, ink-soft 7.4:1, semantics 4.9:1 or better). `--ink-soft` is the floor for readable text; `--ink-faint` (3.7:1) is for metadata only.
- Dark mode lifts the chromatic values so they hold contrast on `--surface`. Never reuse light values on dark.
- No gradients. Black on near-white is the whole look.

---

## 3. Typography

Two families, loaded from Google Fonts so the same file renders identically on every machine. Fallback stacks cover the seconds before the fonts arrive and any environment that blocks the request.

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&family=Geist+Mono:wght@400;500&display=swap" rel="stylesheet">
```

```css
:root {
  --sans:  "Geist", "Inter", "Segoe UI", -apple-system, system-ui, sans-serif;
  --mono:  "Geist Mono", "JetBrains Mono", "Cascadia Code", Consolas, ui-monospace, monospace;
}
body { font-kerning: normal; text-rendering: optimizeLegibility; -webkit-font-smoothing: antialiased; }
code, pre { font-variant-ligatures: none; }
```

| Role | Face | Size / Line | Weight | Tracking | Use |
|---|---|---|---|---|---|
| `h1` | sans | 34 / 1.15 | 600 | -0.035em | One per page or view |
| `h2` | sans | 26 / 1.2 | 600 | -0.025em | Section, view title |
| `h3` | sans | 17 / 1.35 | 600 | -0.01em | Card title, subsection, modal title |
| `body-lg` | sans | 17 / 1.6 | 400 | 0 | Long-form reading: reports, plans, explainers |
| `body` | sans | 15 / 1.5 | 400 | 0 | UI text, tools, editors, short paragraphs |
| `body-sm` | sans | 13 / 1.5 | 400 | 0 | Table cells, captions, helper text, metadata |
| `label` | sans | 12.5 / 1.3 | 500 | 0 | Sentence case, `--ink-soft`. Badges (at 12px), table headers, stat labels, eyebrows |
| `code` | mono | 13 / 1.55 | 400 | 0 | Inline and block code |
| `stat` | sans | 28 / 1.1 | 600 | -0.03em | Numbers in stat tiles |

**Rules**

- One body size per surface. A document that is read top to bottom uses `body-lg`. A tool that is operated uses `body`. Never both on one page.
- Weights: 400 prose; 500 labels, buttons and tabs; 600 headings, emphasis and `stat`. Nothing heavier than 600.
- Headings tighten as they grow. Never positive tracking, and never uppercase labels: a label is set apart by size, weight and `--ink-soft`, not capitals.
- Numbers in tables and stats use `font-variant-numeric: tabular-nums`.
- Real quotes and dashes in prose. Sentence case everywhere.
- Prose runs full width of its container by default — no `max-width` cap. A narrow text column sitting inside an otherwise full-width view reads as broken layout, not restraint; this was a real complaint against shipped artifacts, not a hypothetical.
- Inline `code` of up to about 20 characters (flags, names, short paths) gets `white-space: nowrap`, so `-e` never splits into `-` and `e` at its hyphen. Longer tokens (a branch name, a dotted method path) get `class="long"`, which wraps with `overflow-wrap: anywhere`, because an unbroken long token in a `1fr` grid column otherwise pushes the column past the viewport at narrow widths. Both are real, repeat bugs; verify at 360–400px with the real tokens in place, not lorem ipsum.

---

## 4. Spacing and layout

Base unit 4px, prefer 8.

| Token | px | Use |
|---|---|---|
| `xxs` | 4 | Icon-to-label gap, badge padding |
| `xs` | 8 | Gap between related controls, inline gaps |
| `sm` | 12 | Input and nav-item horizontal padding |
| `md` | 16 | Button padding, compact card padding, toast padding |
| `lg` | 24 | Card padding, grid gap, gap between unrelated groups |
| `xl` | 32 | Between content blocks |
| `2xl` | 48 | Between sections, view padding vertical |
| `3xl` | 64 | Page-level section gap |

**Whitespace philosophy.** Whitespace groups; rules separate only when whitespace cannot. Related controls sit `xs` apart, unrelated groups `lg`, sections `3xl`. If a layout needs a border to be readable, first try doubling the gap.

**Containers.** Prose runs full width of its pane, no measure cap. Panes and tool layouts cap at 1200px. Rail 220px, master list 280px. Pane padding `2xl` `2xl` desktop, `lg` `md` mobile.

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

**Images.** Frames at `--radius-lg` with a `--rule` edge, scaling within the grid cell. `object-fit: cover` for photos, `contain` for screenshots and diagrams. Diagrams are inline SVG, never bitmaps.

---

## 5. Shape and elevation

```css
:root {
  --radius-sm:   4px;    /* badges, inline code, chips */
  --radius-md:   6px;    /* buttons, inputs, code blocks, nav items */
  --radius-lg:   8px;    /* cards, details, tables */
  --radius-xl:   12px;   /* modals, large panels */
  --radius-full: 9999px; /* avatars, toggles */
}
```

Nested radii shrink: a card at `lg` holds buttons at `md` and badges at `sm`.

| Level | Surface | Border | Shadow | Use |
|---|---|---|---|---|
| 0 | `--page` | none | none | Canvas |
| 1 | `--surface` | `--rule` | none | Rail, panels, TL;DR |
| 2 | `--surface` | `--rule` (cards), `--rule-strong` (inputs) | none | Cards, inputs, details |
| 3 | `--surface` | `--rule-strong` | `0 8px 24px rgba(0,0,0,.12)` | Popover, dropdown, toast |
| 4 | `--surface` | `--rule-strong` | `0 24px 64px rgba(0,0,0,.18)` + backdrop `rgba(0,0,0,.5)` | Modal |

Dark theme shadows double their alpha. No glassmorphism and no `backdrop-filter` except the modal backdrop. Sticky bars are opaque `--surface` with a `--rule` edge.

---

## 6. Motion

```css
:root {
  --ease-out:    cubic-bezier(0.16, 1, 0.3, 1);
  --ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);
  --dur-fast:  120ms;   /* color, border, focus ring */
  --dur-base:  200ms;   /* reveal, fade, view switch */
  --dur-slow:  300ms;   /* modal */
}
@media (prefers-reduced-motion: reduce) { *, *::before, *::after { transition: none !important; animation: none !important; } }
```

| Interaction | Recipe |
|---|---|
| Press | `transform: scale(0.98)` at `--dur-fast` |
| Focus | Ring appears at `--dur-fast` |
| Popover, dropdown | `opacity 0→1` + `translateY(-4px→0)`, `--dur-base --ease-out` |
| Modal | Backdrop fade `--dur-base`, panel `scale(0.96→1)` + fade `--dur-slow --ease-out` |
| Toast | Slide in from edge `--dur-base --ease-out`, exit fade `--dur-fast` |
| View switch | Fade `--dur-base`. Never slide |
| Skeleton | `opacity` pulse 1.5s, never shimmer |

---

## 7. Components

States documented: default, active or pressed, focus, disabled, and error where it applies. Hover is left to `border-color` and `color` shifting at `--dur-fast` and is not specified per component. Variants are separate front-matter entries.

### Button

| Variant | Background | Text | Border | Active |
|---|---|---|---|---|
| Primary | `--accent` (ink) | `--on-accent` | none | `--accent-active` |
| Secondary | `--surface` | `--ink` | `--rule-strong` | `--well` |
| Ghost | transparent | `--ink-soft` | none | `--well`, text `--ink` |
| Danger | `--danger` | `--on-accent` | none | darken 8% |

- Heights `sm` 28, `md` 36, `lg` 44. Horizontal padding `sm` / `md` / `lg`. Icon-only buttons are square.
- `body` at weight 500. Radius `--radius-md`.
- Focus: `outline: 2px solid var(--accent); outline-offset: 2px`. Never remove.
- Disabled: `opacity: .5`, no pointer.
- Loading: swap label for a 16px spinner, preserve width.

### Input

- Height 36, padding `0 sm`, `--surface`, `1px --rule-strong`, radius `--radius-md`, `body`.
- Focus: border `--accent`, `box-shadow: 0 0 0 3px var(--accent-soft)`.
- Error: border `--danger`, helper in `body-sm` `--danger` below.
- Label above in `label` role, `--ink-soft`. Placeholder `--ink-faint`.

### Card

- `--surface`, `1px --rule`, radius `--radius-lg`, padding `20px lg`. No shadow.
- Header row: `h3` plus optional action, then `md` gap.
- Use a card only when a hairline and whitespace would not group the content.

### Badge

- Pill: `label` role at 12px, sentence case, radius `--radius-full`, padding `3px 8px`. Background `currentColor` at 10%, inset 1px ring of `currentColor` at 30% (`color-mix`), so one class sets the hue.
- Color is the meaning: `--danger` blocking, `--warn` at risk, `--ok` done, `--accent` (ink) info or question, `--ink-soft` neutral.

### Chip (filter, toggle)

- Pill, height 28, `label` role, `--surface`, `1px --rule-strong`, `--ink-soft`, padding `0 sm`. A leading dot in a semantic hue when it filters by status, and a trailing count in `--ink-faint`.
- Selected (`aria-pressed="true"`): `--accent-soft` fill, `--accent` border and text. One row of chips above the content they filter.

### Tab bar

- Sticky at `top: 0`, `--page` background, bottom `1px --rule`, `overflow-x: auto`. Sits directly under the header.
- Tab: `body` weight 500, `--ink-soft`, padding `10px 14px`, `2px` transparent bottom border pulled down `-1px` over the rule. Leading 7px status dot in a semantic color or `--rule-strong`. Trailing count in `label` `--ink-faint`.
- Active: `--ink` text, bottom border `--accent`.
- Two to six tabs. Never wrap; scroll. Scrollbar hidden (`overflow-y: hidden; scrollbar-width: none`).
- Only for genuinely separate views (current vs proposed, one view per option). Sections of one page ("Overview, Details, Risks") are stacked, not tabbed.

### Rail (Sidebar shell only)

- Rail 220px, `--surface`, right `--rule`, sticky full height. Title in `h3`, metadata in `body-sm` `--ink-faint`.
- Nav item height 34, padding `7px sm`, radius `--radius-md`, `body`, `--ink-soft`, same dot and count as a tab.
- Active: `--well` background, `--ink` text, weight 600.
- Below `lg`, the rail becomes a horizontal chip strip pinned to the top.

### Table

- Header: `label` role, `--ink-soft`, `--page` background, sticky, bottom `1px --rule-strong` — **only on a table with no horizontal-scroll wrapper.** An `overflow-x: auto` ancestor (needed for a wide table on a narrow screen) silently computes its own `overflow-y` to `auto` too, which makes that wrapper — not the viewport — the sticky containing block. The header still renders `position: sticky` but never visibly pins; it's dead CSS. A table wide enough to need horizontal scroll does not get a sticky header from this rule; it gets one only if you also give the wrapper a bounded height and scope `top` to it, which is a different, heavier pattern — don't reach for it by default.
- Cells: `body-sm`, padding `10px sm`, bottom `1px --rule`. Numeric columns right-aligned, tabular figures.
- Below `sm`, rows become label/value cards.

### TL;DR

- `--surface`, left `3px --accent`, padding `14px 20px`, `body-lg`. Full width of its container; a narrower TL;DR above full-width content reads as a layout mistake, not restraint. One paragraph.
- For pages whose answer is a conclusion in prose: incidents, status reports, plans, audits. Other pages carry the answer in their own header form (a PR head with a verdict badge, an explainer's one-sentence summary).

### Stat strip

- Grid of tiles with 1px `--rule` gaps inside a `--rule` frame at `--radius-lg`. Tile padding `14px md`.
- Number in `stat`, label in `label` `--ink-soft` beneath, optional delta in `body-sm` semantic color.
- Three to six tiles. More is a table.
- Only for real numbers the reader acts on: status metrics, a plan's target and phase counts, audit totals. If filling the tiles needs an invented number, drop the strip.

### Takeaway

- First element after a view heading. `body`, `--ink-soft`, full width, one sentence stating what the view concludes.

### Code block

- `--well`, radius `--radius-md`, padding `md`, `code` role, ligatures off, `overflow-x: auto`. Copy button top-right in `body-sm`.

### Details

- `1px --rule`, radius `--radius-lg`, `--surface`, summary in `body` weight 600 with a chevron. Closed by default for appendices, logs, full code.

### Modal

- Max width 480 dialog, 720 form, 960 content. Radius `--radius-xl`, padding `lg`, level-4 elevation.
- Title `h3`, close as ghost button top-right, actions right-aligned in footer with `xs` gap.

### Toast

- Bottom-right, width 360, `--surface`, `1px --rule-strong`, radius `--radius-lg`, padding `md`, level-3 elevation. Left `3px` semantic edge. Auto-dismiss 5s, pause on hover.

### Empty state

- Centered, max 360, padding `2xl lg`. 40px `--ink-faint` inline SVG glyph, `h3`, `body` in `--ink-faint`, one primary action.

---

## 8. Iconography

- Inline SVG, 1.5px stroke, `currentColor`. Sizes 16 inline and buttons, 20 nav and lists, 24 empty states.
- In product code, Lucide. In artifacts, draw the glyph inline; no icon library requests.
- Icon-to-label gap `xs`. Never multi-color, never filled.

---

## 9. Accessibility

- Contrast AA everywhere, AAA for body text where feasible.
- Every interactive element has a visible focus ring. Keyboard order matches visual order.
- Hit targets minimum 40×40 on touch, 32×32 on pointer.
- Color never the sole carrier of meaning. Pair with text or a glyph.
- `prefers-reduced-motion` collapses all motion. `prefers-color-scheme` selects the theme until overridden.
- All images have `alt`. Decorative ones get `alt=""`. SVG diagrams carry a `<title>`.

---

## 10. Voice

- Sentence case for everything, including buttons and headings.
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
        danger: 'var(--danger)', warn: 'var(--warn)', ok: 'var(--ok)',      },
      borderRadius: { sm: '4px', md: '6px', lg: '8px', xl: '12px' },
      fontFamily: { sans: 'var(--sans)', mono: 'var(--mono)' },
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
| Hairline and whitespace to separate | Card inside card inside card |
| Ink for every action, hue only for status | A brand color, teal or otherwise |
| Geist for text, Geist Mono only for code | Mono labels, or a serif creeping back in |
| Sentence-case labels in `--ink-soft` | Tracked uppercase eyebrows |
| Semantic color as text, edge, or tint | Semantic color as a filled block |
| Tighten heading tracking | Letter-space body text |
| Sentence case | Title Case Everywhere |
| Fade between views | Slide, bounce, or animate layout |
| Lead with the page type's own element | The same header, stat strip, and tabs on every page |
| One focused page, appendices in `<details>` | One long column, or tabs to hide length |
| Load the two fonts from Google Fonts | Mix in a third family or a local-only face |
| `--ink-soft` for secondary text | Pure gray `#888` |

---

# Artifacts

§13–20 (HTML or markdown, universal requirements, shells, structural patterns, page types, base block and starters, workflow, review checklist) live in the `html-artifacts` skill at `~/.agents/skills/html-artifacts/references/design-artifacts.md`, so they load only when an artifact is being built. Section numbers are unchanged. Load that skill before writing any HTML artifact; §1–12 above still apply to every artifact.

---

## 21. Sources

Principles and patterns were adapted from these. Tokens, type, and palette are ours.

- [The unreasonable effectiveness of HTML](https://claude.com/blog/using-claude-code-the-unreasonable-effectiveness-of-html), Anthropic. Why HTML, use cases, workflow.
- [dogum/html-artifacts](https://github.com/dogum/html-artifacts). Triggers, universal requirements, page types, anti-patterns. Installed locally as the `html-artifacts` skill.
- [duyet/codex-claude-plugins good-html](https://github.com/duyet/codex-claude-plugins/blob/master/good-html/SKILL.md). Radio-state tabs, review checklist structure.
- [ChatPRD, How I AI](https://www.chatprd.ai/how-i-ai/claude-code-anthropic-thariq-shihipar-on-replacing-markdown-with-html). Brainstorm → plan → micro-app chain, verification per step, micro-app recovery patterns, living design system from a repo.
- [getdesign.md](https://getdesign.md) DESIGN.md files for x.ai, The Verge, Sentry, OpenCode, Notion, ClickHouse. File format only: YAML token front matter, overview with key characteristics, whitespace philosophy, collapsing strategy, iteration guide, known gaps.
- [VoltAgent/awesome-design-md](https://github.com/VoltAgent/awesome-design-md) DESIGN.md files for Vercel and Linear (2026-10 refresh): monochrome ink as the action color, Geist, 600-weight headings with tight negative tracking, hairline-and-luminance depth, the dark surface ladder. Their Claude entry was the warm alternative, considered and declined.
- [anthropics/skills frontend-design](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md). Its list of generic AI looks retired the tracked uppercase labels and named cream-plus-terracotta as a cliché.
- [html-effectiveness examples](https://thariqs.github.io/html-effectiveness/), Thariq Shihipar. Twenty example artifacts, one palette, twenty different structures. The model for §17: each page type gets its own header and leads with its own element. Structure only; their palette isn't ours.

## 22. Iteration guide

1. **One component at a time.** Change its front-matter entry and its prose together. Every property must reference an existing token.
2. **Variants are separate entries.** `-active`, `-focused`, `-error`, `-disabled` get their own keys.
3. **Tokens, not hex.** In this file and in generated code, reference `{colors.x}` or `--x`. A raw hex outside §2 and the §18.1 base block is a bug.
4. **Chromatic budget is fixed.** Ink as the accent, three semantics. A brand hue is a different system, not an addition.
5. **Section numbers are stable.** AGENTS.md and the `html-artifacts` skill cite §13, §15, §17, §18, §20 by number, in this file and in `html-artifacts/references/design-artifacts.md`. Add at the end or as subsections; never renumber.
6. **Page types, starters, checklist, and `check.mjs` move together.** A type added to §17 needs a §18.3 starter (or a named example) and a lead-element rule in `html-artifacts/scripts/check.mjs`. Anything §20 marks ✓auto must be checked by the script. A token change here must be mirrored in the §18.1 base block.
7. **Re-render after touching the base block or a starter.** Run `node ~/.agents/skills/html-artifacts/scripts/check.mjs <file> --out <dir>`. It frames the page in 400 and 1440 px iframes (Chromium clamps real windows to about 500 px), checks light and dark and every view with `<details>` open, and saves screenshots.

## 23. Known gaps

- Print styles are not specified. Artifacts saved to PDF need `@media print` rules that show all views stacked and hide the rail.
- No shared glyph sheet. Chevron, check, warning, and external-link glyphs are redrawn per artifact.
- Fonts depend on one external request. An air-gapped reader sees the fallback stacks (Inter or Segoe UI, JetBrains Mono or Consolas), which are close but not identical to Geist.
