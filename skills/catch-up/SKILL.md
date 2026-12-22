---
name: catch-up
description: Get back into an old thread, branch, worktree, or PR. Checks whether the work is still needed, then either drops and cleans up obsolete work or modernizes it with a rebase and summarizes where it stands. Use for "catch up", "catch me up", "where does this stand", or /catch-up.
argument-hint: "[PR, branch, ticket, or focus]"
---

# Catch Up

Get the user back into flow on an old thread with minimal cognitive load, or clear it out if the work is no longer needed.

Adapted from Theo Browne's [tstack](https://github.com/t3dotgg/tstack) `catch-up` (MIT, see `LICENSE`), adjusted to work across harnesses, on GitHub and Bitbucket Cloud, and with the repo's worktree and comment rules.

A catch-up request authorizes rebasing this thread's own branch with `--force-with-lease`, cleaning up task-started resources, posting the teammate handoff comment once a close is confirmed, and settling the thread where the harness supports it. Never close or decline any PR or issue without the user's confirmation, and never merge or close a teammate's PR: when work should be dropped, give the evidence and your recommendation and let the user decide. Use the `leaving-pr-comments` skill for every PR or issue comment.

## Target

Use the current thread by default, or the PR, branch, issue, worktree, or ticket the user names. Resolve it before fetching; ask one clarifying question if it is ambiguous. Look for the thread's own notes (`TASKS.ai.md`, `HANDOFF-*.ai.md`, or the repo's git-excluded notes folder per AGENTS.md) alongside git state.

## 1. Check if the work is still needed

Fetch the latest `origin` and verify against live state and the current base branch (the PR's base when there is one; otherwise confirm the repo default; never assume `main`).

- GitHub: use `gh` with the account for this repo as the `git-workflow` skill (or AGENTS.md) describes; never `gh auth switch`. Use REST when GraphQL is rate-limited.
- Bitbucket Cloud: use the `bb` CLI (`bb pr view`, `bb pr list`, `bb issue view`), which reads `~/.agents/atlassian.env`. Never print the token.

Ask:

- Was our PR already merged or closed?
- Does the problem still exist on the base branch (not fixed, removed, or obsoleted by newer architecture)?
- Is a core teammate already further along (merged fix or further-along open PR)?
- Is it still significant enough to deserve the user's attention?

Choose **DROP** only when the evidence is clear. Choose **CONTINUE** when the work is still needed or when dropping is a borderline call.

## 2A. DROP — recommend, then close only on confirmation

1. **Recommend.** Stop and tell the user what you found: which PR(s) and issue(s) should be closed or declined, why, and your recommendation. Ask for confirmation with the harness's question tool. Do not close or decline anything until the user confirms; if they decline or do not confirm, leave everything open and follow their direction.
2. **Close (after confirmation).** Close only the PR(s) and obsolete issues the user confirmed, with a one-line reason written per `leaving-pr-comments`. Post the reason first, then close (`gh pr close` / `gh issue close`; on Bitbucket `bb pr comment` then `bb pr decline --yes`, and `bb issue close` where the deprecated issues API still answers). If closing in favor of a teammate's open PR, leave the shared bug/feature issue open for their PR to close.
3. **Notify.** If closed in favor of a teammate's open PR, comment on their PR saying ours (link it) was closed in favor of theirs and asking them to let the user know directly if theirs will not merge. Leave their PR alone otherwise.
4. **Clean up.** Stop task-started processes and resources (dev servers, watchers, tunnels, preview processes, temp databases/branches) strictly by recorded handle (task ID, PID after checking its command line, DB/branch name) — never by port, process name, or pattern. Before deleting a task-started branch or worktree, cross-check that it is clean and merged from at least two independent sources (`git status`, `git worktree list`, `git branch --merged`, the PR state), list the evidence, and confirm the destructive command first unless the user already named it. Leave shared data, unhandled items, and user-owned dirty worktree files untouched and note them. In T3 Code, call `unwatch_pull_request` if watching.
5. **Settle.** If every close and comment succeeded, call `t3_thread_organize` with `settle` as the last tool call when in T3 Code, then post a brief receipt. In other harnesses skip the organize call and post the receipt. On any failure, report the blocker and leave the thread unsettled.

## 2B. CONTINUE — modernize and ELI5

1. **Modernize.**
   - Check base-branch changes since divergence for conceptual conflicts (changed APIs, invariants, or deleted/moved paths). A clean rebase does not prove the implementation still fits.
   - If the goal still holds but the implementation no longer fits, stop before pushing and note the smallest credible rewrite in the ELI5.
   - Otherwise rebase onto the freshly fetched base. If the active worktree has uncommitted user edits, use a disposable worktree; never stash or discard the user's dirty files. Follow the worktree path and branch rules in the `git-workflow` skill (or AGENTS.md).
   - Verify intent with `git range-diff` against the pre-rebase head, then run focused checks for the touched area using the repo's verify recipe. Scope builds and tests to the changed module. If checks fail or a conflict needs a change in intent, stop and report instead of pushing.
   - Push this branch only with `--force-with-lease` pinned to the pre-rebase head SHA, using the account and `GIT_ASKPASS` rules from the `git-workflow` skill (or AGENTS.md). Report the branch and commit SHAs after force-pushing.
   - With no PR yet, rebase the clean local branch onto the latest base and leave dirty edits untouched.
   - Do not start a watcher or wait for CI here. Read the live PR, checks, and review state once (`gh pr view`/`gh pr checks`, `bb pr view`/`bb pr checks`/`bb pr comments`); hand continuous watching to `babysit-pr`.
2. **ELI5.** Leave the thread unsettled and summarize in plain English so the user can scan it in 15 seconds (no commit logs or diff play-by-play). Keep it plain and human; run `unslop` on anything longer than a few sentences:
   - **What this is:** one sentence on the problem and why it still matters.
   - **Where it's at:** PR/issue link, what's built, rebase/rework status, and live CI/review state.
   - **What's left:** 1–3 bullets on actual blockers or remaining work.
   - **Next step:** one concrete action or single decision, recommendation first.
