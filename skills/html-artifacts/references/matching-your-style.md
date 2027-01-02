# Matching the user's style

This file covers what to do when a project has its own visual system, and what "generic AI output" looks like so you can avoid it.

## Order of precedence

1. What the current request says about the look.
2. The project's own design system (tokens in code, a committed `design-system.html`, a brand guide), for work on that project.
3. A design made for this page's subject. This is the default everywhere else.

DESIGN.md, the house system, is not in this list: it applies only when the request asks for it, and then it takes place 1.

## Extracting a design system from a codebase

When a project has a real visual identity, don't approximate it. Build a reference file once and reuse it.

1. Read the sources: Tailwind config, CSS custom properties, `theme.ts`/`colors.ts`, component library tokens. When they conflict (Tailwind config vs hand-written CSS vs component library), say which layer is authoritative.
2. Generate `design-system.html` using the Sidebar shell. It has one view per token category (colour, type, spacing, radii, shadows, breakpoints) and one per core component, rendered in every state. Each token shows its value and source path, with a copy button. See `design-and-prototypes.md`.
3. Save it in the project (root or `.claude/`) and commit it.
4. For every later artifact in that project, read `design-system.html` first and use its tokens under their own names.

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

A look that could only belong to this subject, and real diagrams instead of icon decoration. Things that look like someone read them: Stripe Press, Bartosz Ciechanowski's explainers, the NYT graphics desk, good reference docs.
