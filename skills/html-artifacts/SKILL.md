---
name: html-artifacts
description: Build a self-contained HTML artifact for a long, shared, or spatial deliverable such as a plan, spec, report, review, comparison, PR writeup, explainer, diagram, mockup, status or incident report, slide deck, or one-off editor. Also use when the user asks for an HTML page or artifact. Stay in markdown for short replies, code, terminal steps, and files diffed in git.
---

# HTML artifacts

An artifact is a small app, not markdown with nicer fonts. Each one takes its **structure from its content**: a review leads with the diff, an incident with the timeline, an explainer with the diagram. If a page's layout could hold a different type of content unchanged, it came from a template. Rebuild it around the content.

In T3 Code, an answer that belongs in the thread (a verdict board, timeline, matrix or comparison) is an inline visual: use `inline-visuals` instead of this skill. This skill is for full-page deliverables and the publish flow.

## First: whose design?

**The house design system is opt-in.** Use it only when the current request asks for it ("use my design system", "use my tokens", "house style"). An older artifact that used it, or this skill being loaded, is not such a request.

| The request | Do |
|---|---|
| Says nothing about the look, or says not to use the house one | **Own design.** Follow the next section and skip "House design" |
| Asks for the house design system | Follow "House design" |
| Is about a project with its own design system | That project's tokens, unless the user wants something else |

## Own design (the default)

Decide the look from the subject and the reader: a palette, a type pairing, a layout and one memorable element that belong to this page. Say the direction to yourself in one sentence before writing CSS.

- Take nothing from the house system: not Archivo or Spline Sans Mono, the vermilion accent, the 2px ink rules, the 2px corners, the mono kicker with its square, the §18 base block and starters, or the CSS in `visual-parts.html`. Don't open `design-system.md`.
- Don't reuse the look of the last artifact either.
- Avoid the generic look listed in [references/matching-your-style.md](references/matching-your-style.md).
- What still holds, because it is quality and not style: one file with no external scripts, interactive visuals for the main claims with real data (§14.4, §14.11), light and dark themes, AA contrast, a visible focus ring, reduced motion, no horizontal scroll at 400px, no favicon link, editors that export their state.
- Leave out `<meta name="page-type">`. `check.mjs` then checks the quality rules and not the house structure.

## House design (only when asked for)

Every page shares one identity: DESIGN.md tokens, fonts and colour meanings. Read these before drafting. Where anything below or in `references/` disagrees, they win.

1. **[references/design-system.md](references/design-system.md)**, the full DESIGN.md §1–12 (tokens, type, spacing, shape, motion, components, voice). `~/.claude/DESIGN.md` is only a short digest of it. Read the full file once per artifact.
2. **[references/design-artifacts.md](references/design-artifacts.md)**, DESIGN.md §13–20:
   - §13 HTML or markdown
   - §14 universal requirements
   - §15 shells (single page is the default; tabs are opt-in)
   - §16 structural patterns
   - §17 page types: the header, lead element, shell, and whether tabs belong, per type (stat strips are optional on every type)
   - §18 base block (shared) and per-type starters (start from these, never from an older artifact)
   - §19 workflow
   - §20 review checklist

`design-artifacts.md` is about 680 lines. Don't read it whole; read the ranges you need (run `Grep '^##' ` on it if the numbers have drifted):

| Need | Lines |
|---|---|
| §14 universal requirements | 41–75 |
| §16 structural patterns (incl. filter chips) and §16.1 dynamic recipes | 97–157 |
| §17 page types and §17.1 composition variants | 159–201 |
| §18.1 base block (always) | 207–418 |
| §18.3 starter for your page type | 444–638 |
| §20 review checklist | 654–677 |

Non-negotiables from those sections:
- One file, with zero external scripts. The only external request is the Google Fonts stylesheet (Archivo, Spline Sans Mono).
- Pick the page type first (§17), then a composition variant (§17.1), and declare the type: `<meta name="page-type" content="…">`.
- Build the type's lead element first, and put it directly after the header.
- Tabs only for 2–6 genuinely separate views. Stat tiles are never default furniture: add a strip only when three or more real numbers are themselves the answer; otherwise leave it out.
- Detailed, intuitive, and interactive by default (§14.4, §14.11, §16.1): every main claim gets its own interactive visual in the first version, with the full evidence one click away. `check.mjs` operates the page and fails it below the minimum: 4 for plans and audits, 3 for explorations, explainers, incidents and status reports, 2 for PR writeups and decks, 1 for reviews, prototypes, diagrams and editors. The minimum is a floor, not the target. A table, a filter row or `<details>` doesn't count as a visual. Controls say what they do.
- Start visuals from [references/visual-parts.html](references/visual-parts.html): 28 ready-made parts and three layouts: an item list whose layout follows the content (§16.2), charts, heatmap, scatter, treemap, flow, graph, sequence, timeline, schedule, scorecard, radar and estimator, plus software delivery (CI pipeline, build history, flaky tests, test pyramid, requirement coverage, branches, environments), each part drawn from a plain table. Copy the figures, then run `scripts/add-parts.mjs <page.html>` to inline their CSS and script. Vary them: no part more than twice on a page, and not the same set as the last artifact. **List the claims and collect the data each visual needs before writing the page.** Never invent numbers to fill a chart; use a graph, stepper or matrix when there are none.
- The ponytail rules ("shortest diff", "skip it", "fewest files") don't apply to an artifact's content or visuals.
- Vary the skeleton, not just the words: two artifacts of the same type should not share a variant unless the content forces it.
- Prose runs full width (no `ch` cap).
- `class="long"` only on code tokens over about 20 characters. On shorter code it makes the checker fail with "short code split across lines".
- Clean sheet identity: ink prose and ink-fill selection, vermilion action/links, three status hues (danger, warn, ok) plus violet for open questions, as tinted badges, edges or inline text. 2px ink rules, no offset shadows. Archivo at normal width, Spline Sans Mono for code.
- Lay a list of items out by its content (§16.2: margin, split, timeline, columns, boxed) with the `items` part, which lets the reader switch. Frames go only where the content asks for them.
- 2px corners everywhere. Pills only for dots, toggles, progress tracks.
- Sentence-case labels; the mono uppercase kicker (preceded by an 8px accent square) is the one exception, once per header or section. No emoji, gradients, glass, or a hue outside DESIGN.md §2.
- Light (near-white sheet) and dark (Night slate) themes.
- No `<link rel="icon">`: the artifact server injects its own favicon when serving the page.
- No horizontal scroll at 400px.
- Editors export their state (copy as JSON, markdown, or prompt).

## Category references

Read the one that matches (several if the request spans categories) for layout patterns and common mistakes. Their structural advice applies to both kinds of page. Where they name house tokens, fonts or badges, that is for house pages only. For a worked example of each page type, open the matching page at [thariqs.github.io/html-effectiveness](https://thariqs.github.io/html-effectiveness/) (numbers in §17). Take its structure, not its look.

| Request | Read |
|---|---|
| Options, comparisons, brainstorms, implementation plans | [references/exploration-and-planning.md](references/exploration-and-planning.md) |
| Annotated diffs, PR writeups, code review, module maps | [references/code-review-and-pr.md](references/code-review-and-pr.md). For a full PR review, use the `pr-review` skill with `html` |
| Design systems, component sheets, mockups, animation prototypes | [references/design-and-prototypes.md](references/design-and-prototypes.md) |
| Inline SVG figures, flowcharts, architecture diagrams | [references/diagrams-and-illustrations.md](references/diagrams-and-illustrations.md) |
| Status reports, incidents, post-mortems, explainers | [references/reports-and-research.md](references/reports-and-research.md) |
| Slide decks | [references/decks.md](references/decks.md) |
| Triage boards, flag toggles, prompt tuners, other one-off editors | [references/custom-editors.md](references/custom-editors.md) |
| Extracting a design system from a codebase | [references/matching-your-style.md](references/matching-your-style.md) |

## Before you build

- **Purpose and audience decide the page type.** A plan for the author and a plan for leadership are different artifacts. If the audience or the target shell is unclear and the repo can't answer it, ask one question.
- **Reference artifact.** If the user points at an existing artifact or says "like the last one", open it and match its structure and look, if it's the same page type. Don't carry one type's layout over to another.
- **Surface the weak claim.** Find the assumption a reader would challenge and put it where the reader looks first: in the header, or as the first finding or risk. A beautiful page can hide a weak argument.
- **Plans feed a fresh session.** When a plan or exploration is approved, implement it in a new session that starts from the plan's HTML files (and the explorations before it) as context, not in the long session that produced it.

## Output

1. Save a descriptive kebab-case `.html` file in the working directory, or in the scratchpad for throwaway pages. For a chain (brainstorm → plan → editor), use `NN-stage-topic.html` in one folder.
2. **Verify in a browser** (§19, §20): run `node ~/.agents/skills/html-artifacts/scripts/check.mjs <file.html> --out <scratch>/shots`.
   - **What it checks:** the number of visuals that respond when operated, and controls that change nothing, including those inside steps, tabs and panels it has to open first. It names the controls it couldn't reach; try those by hand. The declared page type and its lead element on the first screen, plus tabs on a single-view type and 1–2 tile stat strips (warnings). Also external scripts and links, `<title>`, no own favicon, viewport, dark theme, emoji, and horizontal overflow on every view at 400 and 1440 px in light and dark, with every `<details>` open.
   - **Layout defects it catches:** text crushed into a narrow column, panels stretched past their content, side-by-side columns of very different heights, code lines cut off, and SVG labels that are clipped, crossed by a connector, overflowing their box, or overlapping.
   - Fix every failure and rerun until it prints PASS.
   - **Then read every full-page screenshot it saves** (each view at 1440, light and dark at 400), top to bottom, and list what you see against the §20 screenshot items (on a page with its own design, skip those about house style): numbering in order, alignment, empty areas, clipped content, diagram labels on their connectors, dark-mode legibility. PASS alone doesn't mean done; the script can't judge alignment, spacing, or wording. Fix, rerun, look again.
   - The script knows that a control changes something, not that it changes the right thing. Try each one yourself.
3. **Host it** with the `publish` skill, which picks the host, and return the link together with the local file's full path. Without that skill, use the harness's own artifact tool if it has one, else report the local path. Make it public only when the user says "publish" in the current turn. If they said not to upload, report the local path.

## Cost

HTML costs 2 to 4 times the tokens of markdown. Spend them on the interactive visuals, not on prose, and don't cut visuals to save tokens. Don't manufacture a use case, and bad-looking HTML is worse than good markdown.
