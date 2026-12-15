# Matching the user's style

Styling defaults come from `~/.claude/DESIGN.md` (§2 colour, §3 type, §7 components) and the §18 skeleton in `design-artifacts.md`. This file covers what to do when a project has its own visual system, and what "generic AI output" looks like so you can avoid it.

## Order of precedence

1. The project's own design system (tokens in code, a committed `design-system.html`, a brand guide).
2. DESIGN.md.
3. Nothing else. Don't invent a third palette, font pairing, or accent.

When a project has its own system, use its tokens but keep DESIGN.md's structure rules: the shell, the one-screen overview, full-width prose, colour only for meaning, and light and dark themes.

## Extracting a design system from a codebase

When a project has a real visual identity, don't approximate it. Build a reference file once and reuse it.

1. Read the sources: Tailwind config, CSS custom properties, `theme.ts`/`colors.ts`, component library tokens. When they conflict (Tailwind config vs hand-written CSS vs component library), say which layer is authoritative.
2. Generate `design-system.html` using the Sidebar shell. It has one view per token category (colour, type, spacing, radii, shadows, breakpoints) and one per core component, rendered in every state. Each token shows its value and source path, with a copy button. See `design-and-prototypes.md`.
3. Save it in the project (root or `.claude/`) and commit it.
4. For every later artifact in that project, read `design-system.html` first and map its tokens onto the DESIGN.md token names (`--page`, `--surface`, `--ink`, `--accent`, and so on), so the §18 base block and starters work unchanged.

Suggest this the first time an artifact is built in a project with its own system.

## The generic AI look: avoid it

If a draft has three or more of these, restart it:

- Cards everywhere, with rounded corners and shadows, on a grey background.
- A full-bleed gradient hero.
- Emoji as section headers or status markers.
- Several shades of indigo or violet doing nothing in particular.
- Shadcn-shaped components when no component library is involved.
- Glassmorphism, frosted blur, animated background gradients.
- Everything centred.
- A header with a logo placeholder.
- A narrow text column inside an otherwise full-width layout.

## What good looks like

Calm typography, restrained ink, one accent, real diagrams instead of icon decoration. Things that look like someone read them: Stripe Press, Bartosz Ciechanowski's explainers, the NYT graphics desk, good reference docs.
