---
name: deslop
description: Remove AI-generated code slop from the branch diff and clean up code style. Use for "deslop", "remove the AI slop", "clean up unnecessary comments", or before shipping a branch.
---

# Remove AI code slop

Check the branch diff against its base and remove AI-generated slop it introduced. The base is the PR destination branch, or the branch the current one forked from (closest merge-base among `origin/HEAD`, `integration/*`, `develop*`, `release/*`, `main`). If that is ambiguous, ask. Diff with `git diff <base>...HEAD`.

## Focus Areas

- Extra comments that are unnecessary or inconsistent with local style
- Defensive checks or try/catch blocks that are abnormal for trusted code paths
- Casts to `any` used only to bypass type issues
- Deeply nested code that should be simplified with early returns
- Other patterns inconsistent with the file and surrounding codebase

## Guardrails

- Keep behavior unchanged unless fixing a clear bug.
- Prefer minimal, focused edits over broad rewrites.
- Keep the final summary concise (1-3 sentences).
