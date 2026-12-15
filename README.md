# Fleet

Agent skills for reviewing, diagnosing, shipping and writing code. One folder per skill: a
`SKILL.md` with frontmatter, plus scripts and references where the workflow needs them. The same
`skills/` folder serves Claude Code, Codex, pi and Copilot CLI.

## Install the plugin

Claude Code:

```
/plugin marketplace add ipiyushsonar/fleet-plugin
/plugin install fleet@fleet-plugin
```

Codex:

```
codex plugin marketplace add ipiyushsonar/fleet-plugin
```

then install **fleet** from the Plugins directory. Codex loads skills only; its plugin format
has no agent definitions.

pi:

```
pi install git:github.com/ipiyushsonar/fleet-plugin
```

Copilot CLI reads the Claude manifest:

```
copilot plugin marketplace add ipiyushsonar/fleet-plugin
copilot plugin install fleet@fleet-plugin
```

Anything else: copy the skill folder into that tool's skills directory. Nothing here depends on
the plugin format.

## What each skill does

| Skill | What it does |
|---|---|
| `adversarial-review` | Red-team a diff or a plan: fresh zero-context reviewers explain the change back, then attack it, and every finding is checked against the source |
| `babysit-pr` | Watch a PR through CI and review, size and validate each comment, then fix, reply or resolve |
| `blast-radius` | Find what a change could break beyond the diff, and prove the one fact it relies on by running real code |
| `caveman` | Terse caveman voice: answer first, fluff gone, every technical fact kept |
| `conflicts` | Resolve merge conflicts non-interactively, then validate build and tests |
| `deslop` | Strip AI-generated slop from a branch diff and clean up code style |
| `diagnose` | Find and fix a bug or performance regression: red feedback loop, minimal repro, ranked hypotheses, regression test |
| `floci` | Start the local cloud emulator and load its endpoints before any code touches AWS, Azure, GCP or OCI |
| `html-artifacts` | Build a self-contained interactive HTML artifact: plan, spec, report, review, comparison, deck or editor |
| `pr-review` | Review a PR, branch or ref range against repo rules, stack packs and its spec |
| `pr-tidy` | Make a PR easy to review: cleaner history, better description, annotated diff, no behaviour change |
| `prove` | Prove existing work meets its acceptance conditions without widening scope |
| `retro` | Run a retrospective on a coding session |
| `tdd` | Only when explicitly asked: a failing test first, then the fix, then the regression test |
| `unslop` | Edit user-facing prose until it reads like a person wrote it |

Skills are written for an agent that has a shell, a file editor and a subagent tool. Where a
skill needs a specific tool it says so, and offers a fallback.

## Licence and terms

MIT for this repository, see `LICENSE`. A skill that carries its own `LICENSE` file keeps it.

## Where these skills came from

Five skills came from elsewhere and ship their own licence text beside them:

| Skill | Source | Licence | Text |
|---|---|---|---|
| `babysit-pr` | Theo Browne | MIT | `skills/babysit-pr/LICENSE` |
| `blast-radius` | [cursor/plugins](https://github.com/cursor/plugins) | MIT | `skills/blast-radius/LICENSE` |
| `caveman` | [JuliusBrussee/caveman](https://github.com/JuliusBrussee/caveman) | Apache-2.0 | `skills/caveman/LICENSE` |
| `retro` | [mattpocock/skills](https://github.com/mattpocock/skills) | MIT | `skills/retro/LICENSE` |
| `tdd` | [cursor/plugins](https://github.com/cursor/plugins) | MIT | `skills/tdd/LICENSE` |

`html-artifacts` takes its page-type structure from [Thariq Shihipar's html-effectiveness examples](https://thariqs.github.io/html-effectiveness/) — structure only; the design tokens here are this repository's own. The other ten skills were written for this repository.
