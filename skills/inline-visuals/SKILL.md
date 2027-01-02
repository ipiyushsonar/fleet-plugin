---
name: inline-visuals
description: Prefer an inline interactive visual over a wall of text when the reply is a comparison, a status across items, a verdict with evidence, a pass/fail matrix, a ranked list, a timeline or a graph. In T3 Code render it in the thread with html_preview then html_render; in Antigravity save it as an artifact and embed it; elsewhere save the file and give the path. Use for "show me", "visualize", "chart", "diagram", "as a table", or when a skill's report would run past about 15 lines of lists and tables.
---

# Inline visuals

Prefer an interactive, intuitive visualizer over a wall of text. Design and layout are your call: choose whatever makes this particular content easiest to understand and explore.

Don't use the user's design system (`~/.claude/DESIGN.md`, the `html-artifacts` design files) here: not its tokens, fonts, rules or layouts. Use it only when the current request asks for it, such as "use my design system".

## When

| Situation | Do |
|---|---|
| A few lines, code to copy, terminal steps, anything diffed in git | markdown |
| Anything that would otherwise be a long run of prose, lists or tables | inline visual |
| A deliverable to share, keep, print or send | `html-artifacts`, then `publish` |

## Deliver

One self-contained `.html` file or string, no external fonts or scripts. It must read in light and dark, so take colours from the host's theme variables.

- **T3 Code:** `html_preview`, fix what the screenshot and console show, then `html_render`. Check that the controls work. Keep the text reply to what the visual doesn't already say.
- **Antigravity:** write the file into the conversation's artifact directory (`UserFacing: true`, `RequestFeedback: false`) and embed it with `<agent-embed src="file:///<absolute path>/name.html"></agent-embed>`. The built-in `generative_ui` skill is the authority on its limits.
- **No inline render tool:** write `visuals/<topic>.html` in the scratchpad (or `notes/` in `ec-application`), give the absolute path and say it opens in a browser.
