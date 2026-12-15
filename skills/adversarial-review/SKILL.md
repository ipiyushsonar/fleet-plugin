---
name: adversarial-review
description: Adversarial review of a diff (PR, branch, ref range) or a plan or design doc, using a light Elephant-Goldfish model. This session is the Elephant and keeps the context. Fresh zero-context Goldfish subagents explain the change back and then attack it, and the Elephant checks every finding against the source. Use for "adversarial review", "goldfish review", "red-team this PR/plan", "poke holes in this", or /adversarial-review.
argument-hint: "<PR | branch | A..B | path/to/plan.md> [spec <ref>]"
---

# Adversarial review

This is a light version of Google's [Elephant-Goldfish Model](https://opensource.googleblog.com/2026/10/introducing-elephant-goldfish-model-plugin.html). It keeps the review phase only: no brainstorm, no draft, no fix loop.

- **Elephant:** this session. It holds the intent, the history, and the conversation. It never writes findings of its own during the Goldfish round. It only judges theirs.
- **Goldfish:** fresh subagents that see only the artifact and the repository, never the conversation. They don't share the Elephant's blind spots, so they catch what the author has stopped seeing.

Read-only. Don't edit code, push, or post comments unless the user asks.

## Step 0: Resolve the target

- **Diff** (PR number or URL, branch, `A..B`): resolve the base and spec, fetch, and compute `git diff <base>...<head>` exactly as `pr-review` Steps 0–1 do ([SKILL.md](../pr-review/SKILL.md), [hosts.md](../pr-review/hosts.md), [specs.md](../pr-review/specs.md)). Save the diff to a scratch file.
- **Plan or design doc** (a file path): the doc is the artifact. Note the repo it targets.

Then write the **intent statement**, 3–5 sentences on what the change or plan is meant to do and why, taken from the spec, the PR description, and this conversation. It is the yardstick for the comprehension check. **Never give it to a Goldfish.**

## Step 1: Release the Goldfish

Spawn every Goldfish in parallel, in one message. Each one must start with no context: in Claude Code, use `Agent` with `general-purpose`, **never `fork`**, since a fork inherits this conversation. In other harnesses, use a fresh session.

**Packet** (the only things a Goldfish gets):
- the repo path, the scratch diff file or doc path, the head ref, and how to read head-side files (`git show <head>:<path>`),
- for the adversarial and readiness Goldfish only: the spec text, pasted in full.

**Never put these in a packet:** the intent statement, the conversation, the PR description, your own suspicions, or "check whether X". A Goldfish told what to look for comes back agreeing.

Every brief ends with: "Read-only. Don't edit files. Under 400 words."

| Goldfish | Runs for | Brief |
|---|---|---|
| **G1 Comprehension** | diff, plan | "Explain what this change does, why it was likely made, and what behaviour changes for callers, users, or data. Then list anything you couldn't work out from the artifact and the code." No spec. It must work from the artifact alone. |
| **G2 Breaker** | diff, plan | "Try to break this. Find wrong behaviour, unhandled inputs and error paths, edge cases, races, and spec requirements that are missing or wrong. For each, give `file:line` (or the plan section), the claim, and the concrete input or call sequence that shows it fails. Read the surrounding code before claiming." |
| **G3 Outsider** | diff, plan | "Find what this breaks outside the artifact: callers, overrides, contracts, wire formats, DB columns, config, migrations, and other modules that assume the old behaviour. Grep for every changed symbol. For each finding, cite both the changed line and the affected `file:line`. For a plan, check every claim it makes about existing code against the repo." |
| **G4 Readiness** | plan only | "Could an engineer implement this with no questions? Answer `go` or `no-go`. List every file path that doesn't exist or isn't named, every data structure, signature, or migration left unspecified, and every ambiguous step." |

Ask G2 and G3 to return one line per finding: `location | claim | how to show it fails`.

## Step 2: Elephant judges

1. **Comprehension.** Compare G1's explanation with the intent statement. A mismatch is a finding: either the code does something other than what was intended (`blocking` or `risk`), or the intent can't be read from the change (`question`). Each item G1 couldn't work out goes into the candidate list.
2. **Consolidate** the G2, G3, and G4 candidates as `pr-review` Step 4 does: same root cause or same fix → one finding.
3. **Verify each finding** by reading the cited code at the head yourself. Mark it:
   - **valid**: the code confirms it. Assign a severity from the `pr-review` [severity table](../pr-review/SKILL.md#severity).
   - **invalid**: only when you can cite the line or fact that disproves it. "That's not what we meant" is not a disproof. The Goldfish read what the code says, not what you meant.
   - **question**: you can't settle it either way.
4. **Guard against your own bias.** Before dropping anything, ask whether you are dropping it because of evidence or because of context the Goldfish didn't have. Context the code never shows is itself a finding: missing documentation, a comment, or a test.

Don't add findings of your own in this step. If you spot something new, label it `elephant` so the user can see it didn't come from a cold read.

## Output

Lead with the verdict, then the evidence. Every sentence names a problem or asks for a change.

```markdown
## Adversarial review: <PR #N | branch | plan.md> (<base>...<head>)

**Verdict:** Approve | Request changes | Needs discussion (plans: go | no-go). The worst problem in one line.

**Comprehension:** match | mismatch. One line on what G1 understood vs the intent.

| Sev | Location | Finding | Source | How it fails / evidence |
|---|---|---|---|---|
| blocking | `path/File.java:88` | ... | G2 | input X → NPE at L91 |

**Readiness** (plans only): go | no-go, with the missing items.

<details><summary>Dropped (n)</summary>

- `path:line` G3 claim. Invalid: `path:line` shows ...
</details>
```

Source is `G1`–`G4`, or `elephant` for anything you added. Omit empty sections. For a long review, offer `pr-review html` to render the same findings.

## Boundaries

- Light means four Goldfish at most, one round. If the user wants another round after fixes, run Step 1 again with new Goldfish. Never reuse one, because it is no longer a Goldfish.
- Redact tokens and secrets from anything shown or put in a packet.
