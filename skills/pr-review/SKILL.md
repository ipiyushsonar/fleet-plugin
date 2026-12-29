---
name: pr-review
description: Review a PR, branch, or ref range (GitHub, Bitbucket Cloud, any git repo) against repo rules, stack packs, and its spec (Jira, GitHub, Azure DevOps, or a file). Markdown, terse, or HTML output; can summarise existing PR comments, or explain the change as a guided tour. Use for "review this PR", "review my branch", "code review", "check this diff", "summarise the PR comments", "PR guide", "walk me through this PR".
---

# PR review

Review what CI cannot check: correctness, design, security, tests, compatibility, and whether the change does what its spec asked. Report problems only.

## Invocation

```
/pr-review <target> [spec <ref>] [terse|html] [detailed] [blast]
/pr-review comments [<target>]
/pr-review guide <target>
```

- `<target>`: PR number, PR URL, branch name, `A..B` ref range, or `branch` for the current branch.
- `spec <ref>`: Jira key, GitHub issue or project item, Azure DevOps work item, or a file path. Optional; otherwise detected.
- `terse`: one paste-ready line per finding. `html`: interactive walkthrough. Default: markdown report.
- `detailed`: adds line-level comments too small for their own finding.
- `blast`: adds a blast-radius pass on what the change breaks outside the diff. See [Step 6](#step-6-blast-radius-only-with-blast).
- `comments`: summarise existing review feedback instead of reviewing. See [Comments mode](#comments-mode).
- `guide`: explain the change as an interactive tour instead of reviewing it. See [Guide mode](#guide-mode).

## Step 0: Resolve inputs. Ask, don't assume

Before reading any diff, resolve all three. When one is missing or ambiguous, ask the user in **one** combined question with your best guess offered as the first option. Never guess silently.

1. **Target.** No argument → ask what to review (PR number/URL, branch, or ref range). Don't default to the current branch.
2. **Base.** Use the PR's destination branch when there is a PR. For a branch or range with no base, detect candidates (`git symbolic-ref refs/remotes/origin/HEAD`, plus `integration/*`, `develop*`, `release/*` branches whose merge-base is closest to HEAD) and ask the user to confirm one. Many repos don't branch from `main`.
3. **Spec.** Detect it with [specs.md](specs.md). If nothing is found, ask where it is. If the user says there isn't one, skip the spec check and say so in the report.

Then check that the refs resolve (`git rev-parse`) and that the diff is not empty. Fail here, not inside subagents.

## Step 1: Fetch

Pick the host from `git remote get-url origin` and follow [hosts.md](hosts.md) (GitHub via `gh`, Bitbucket Cloud via REST API v2, anything else via plain git).

Always compute the diff locally with three dots against the merge-base: `git diff <base>...<head>`. When `<head>` is not the checked-out branch, read head-side files with `git show <head>:<path>`, not from the working tree. Otherwise you are reviewing the wrong version.

## Step 2: Load the rules

In precedence order, highest first:

1. **Repo rules.** `AGENTS.md`, `CLAUDE.md`, `CONTRIBUTING.md`, `CODING_STANDARDS.md`, and module-level `AGENTS.md` files for the paths the diff touches. A documented repo rule overrides everything below it, including suppressing a checklist item it endorses.
2. **Stack packs.** Load only the ones whose files appear in the diff:
   - `*.java`, `pom.xml` → [packs/java-maven.md](packs/java-maven.md)
   - `*.sql`, `*.pks`, `*.pkb`, `*.pls`, `*.plsql` → [packs/plsql.md](packs/plsql.md)
   - `*.ts`, `*.tsx`, `*.js`, `*.jsx`, `*.mjs`, `package.json` → [packs/ts-js.md](packs/ts-js.md)
3. **Generic checklist.** [checklist.md](checklist.md), which always applies. Its code-smell section is judgement calls, never hard violations.

Skip anything a linter, formatter, compiler, or CI job already enforces.

## Step 3: Review

Scale effort to the diff. Don't spawn agents for a one-file change.

| Diff size | Approach |
|---|---|
| Under ~200 changed lines | Review inline. No subagents |
| ~200–1000 | Two subagents in parallel: **Standards** and **Spec** |
| Over ~1000 | Standards split by area (2–4 agents), plus Spec, plus investigators for unfamiliar infrastructure |

**Standards brief.** Give the agent the diff command, the commit list, the head ref and how to read head files, the loaded rule files pasted in full, and this ask: "Report every place the diff breaks a loaded rule (cite file and rule) and every checklist or pack item it violates. Tag each finding with a severity from the table below and one category. Quote `file:line`. Investigate before claiming: read the surrounding code and callers. Under 500 words."

**Spec brief.** Give the agent the diff command, the commit list, the full fetched spec (description, acceptance criteria, linked subtasks and comments), and this ask: "Report (a) requirements that are missing or partial, (b) behaviour not asked for (scope creep), (c) requirements that look implemented but wrong. Quote the spec line for each. Under 400 words."

Go through every changed line. Read how the same thing is already done nearby: a pattern mismatch within one file is a finding.

## Step 4: Consolidate

Before writing anything, flatten every candidate into `(file:line, one-line claim)` pairs and collapse them:

- Same root cause → one finding. Two agents describing one defect is expected overlap, not two defects.
- Same fix → one finding with several consequences.
- Same `file:line` twice → merge, unless you can name two independent defects.

Keep spec findings separate from code findings. The two checks exist so one can't mask the other: code can meet every standard and still implement the wrong thing.

## Step 5: Fact-check

For medium and large diffs, verify each **consolidated** blocking or risk finding with one parallel subagent per finding. Each returns valid, invalid, or needs rewording. Drop the invalid ones. When still unsure, keep the finding as a `question`. Inline reviews fact-check themselves by re-reading the code.

## Step 6: Blast radius (only with `blast`)

Run the `blast-radius` skill's steps 2–5 on the change, or on its riskiest file when the diff is wide: find the one fact the change is safe because of, look where grep stops (library source, wire formats, DB columns, flags, code three hops away), and prove that fact with a throwaway script that calls the real code. Keep scripts in the scratchpad, never in the repo. Breakage it confirms becomes a normal finding with a severity; the safety fact goes in its own section.

## Severity

| Tier | Meaning | Effect on verdict |
|---|---|---|
| `blocking` | Wrong behaviour, data loss, security hole, broken compatibility, new behaviour without tests, bug fix without a regression test | Any one → **Request changes** |
| `risk` | Works today but fragile: race, unhandled error path, missing guard, perf cliff, a pattern that will mislead the next change | Several, or one serious → **Request changes**; otherwise author's call |
| `nit` | Naming, local clarity, small duplication. The author may ignore it | None |
| `question` | You can't tell if it's a problem without the author's intent | **Needs discussion** if it could hide a blocker |

Categories, first match wins: security, concurrency, compatibility, API design, spec, testing, performance, code quality.

Every `blocking` finding also says **how to show it fails**: the input, call sequence, or test that produces the wrong result. If you can't describe a failing case, the finding is a `risk` or a `question`, not `blocking`.

## Output

Every sentence names a problem or asks for a change. No praise, no "looks good", no restating what the code does. Omit empty sections.

### Markdown (default)

```markdown
## Review: <PR #N | branch-name> (<base>...<head>)

**Summary.** What the change does, in one sentence. Then the verdict and the worst problem.

### Blocking
- `path/File.java:88` [security] Problem. Concrete fix.

### Risk
### Nit
### Question

### Spec (<spec ref>)
- Missing: "<quoted requirement>". Where it should be handled.
- Scope creep: `path:line` adds X, which the spec doesn't ask for.
- Wrong: "<quoted requirement>" vs `path:line` behaviour.

### Safety fact   <!-- only when "blast" -->
The one fact the change is safe because of, how far it got on blast-radius's "how sure are you" scale, and the script and its output, or **unproven**.

### Specific comments   <!-- only when "detailed" -->
- `path:line` Small local note.

**Recommendation:** Approve | Request changes | Needs discussion. One line on what blocks approval.
```

### Terse

One line per finding, ready to paste as a PR comment:

```
path/File.java:L88: blocking: user can be null after find(). Guard before .getEmail().
path/Util.ts:L23: risk: no retry on 429. Wrap in withBackoff(3).
L140: nit: 50-line method does 4 things. Extract validate/normalise/persist.
L12: question: is the cache meant to be per-tenant?
```

- No hedging ("maybe", "I think"). If you're unsure, it's a `question`.
- Exact symbol names in backticks. A concrete fix, not "consider refactoring".
- Switch to a full paragraph only for security findings and architectural disagreements, then go back to terse.
- End with one line: `verdict: <recommendation>. <n> blocking, <n> risk, <n> nit, <n> question.`

### HTML

Follow [html/README.md](html/README.md). It produces a split-view walkthrough with the rendered diff and findings pinned to lines. It saves locally, and publishes only when the user asks. In T3 Code, render the assembled page inline per `inline-visuals` instead of publishing: `html_preview` at 728 px, then `html_render` with the title and `contentHeight`.

## Comments mode

`/pr-review comments [<target>]` summarises existing feedback instead of reviewing. Fetch comments with [hosts.md](hosts.md), drop deleted and resolved threads, then output:

1. **Action list**, highest priority first: `path:line`, the reviewer, what they asked for, and whether the current head already addresses it (check with `git show <head>:<path>`).
2. **Open questions** that still need an answer from the author.
3. **Disagreements** where reviewers contradict each other.

## Guide mode

`/pr-review guide <target>` helps someone understand a change and decide on it: numbered stops through the diff in reading order, with the calls only a maintainer can make. It explains instead of reporting problems, so Steps 2 to 6, the severity table and the output rules above don't apply. Follow [guide/README.md](guide/README.md).

## Boundaries

- Read-only (`blast` scratch scripts aside). Don't edit code, push, approve, or post comments to the PR unless the user explicitly asks. When they ask you to post, show the exact comments first.
- Redact tokens and secrets from any command output you show.
