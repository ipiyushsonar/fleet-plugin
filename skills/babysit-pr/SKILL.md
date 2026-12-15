---
name: babysit-pr
description: Watch a PR through CI and review until it is ready, opening it with `open-pr` first if it doesn't exist. Validates each review comment, sizes the fix, its impact and blast radius, then fixes, replies, and resolves, or replies with a reason. GitHub and Bitbucket Cloud. Use for "babysit this PR", "watch/monitor the PR", "get this PR green", or /babysit-pr.
argument-hint: "[PR number or URL] [merge]"
---

# Babysit PR

Adapted from Theo Browne's [tstack](https://github.com/t3dotgg/tstack) `babysit-pr` (MIT, see `LICENSE`), with its `leaving-pr-comments` rules folded in. `pr-wait` adds a Windows lock and a Bitbucket Cloud mode.

Many repos have AI review bots. They're helpful, even if they are not always right.

## Start

1. **Find the PR.** Use the one the user named. Otherwise look for an open PR from the current branch: `gh pr view --json url` on GitHub, or `pullrequests?q=source.branch.name="<branch>" AND state="OPEN"` on Bitbucket (see [Bitbucket API](#bitbucket-api)).
2. **No PR yet?** Run the `open-pr` skill to branch, commit, push, and open it, then continue here. On Bitbucket without a write-scoped token, `open-pr` hands back a link. Ask the user to open the PR from it and give you the URL.
3. **Note the base branch** from the PR itself. Never assume `main`.

Invoking this skill is the user's permission to commit fixes, push them to **this PR's own branch**, post replies, and resolve threads. It is not permission to force-push, merge, close the PR, or touch other branches. Ask for those with `AskUserQuestion`, unless the user already said so (`merge` in the arguments allows a merge once the PR is ready).

## Waiting

Never write your own watcher, polling loop, or `sleep` loop. Use one watcher per PR: `scripts/pr-wait` from this skill's directory. Never run two on the same PR. Every watcher on a GitHub account shares one rate limit. (In T3 Code, use its `watch_pull_request` instead.)

```bash
PYTHONUTF8=1 uv run --no-project python ~/.agents/skills/babysit-pr/scripts/pr-wait <pr> [--repo owner/name] [--until ready|green|any-change]
```

Run it from the PR's checkout. Bitbucket conflict checks use local git, and a bare PR number takes the repo from `origin`.

It prints one line per real event. It exits 0 when the `--until` condition is met or the PR merges, 1 when it needs you (a required check failed, conflicts, unresolved threads, PR closed), and 2 on bad input.

- `ready` (default): required checks green, Greptile or Macroscope reviewed the head, and no unresolved threads. On Bitbucket there are no review bots: every build on the head green, no open inline thread or task, nobody requesting changes, not behind. Use this to babysit.
- `green`: required checks only. Use it on GitHub when the repo has no Greptile or Macroscope.
- `any-change`: exit on the first event. Use it when the PR has no CI at all, since `ready` and `green` wait for at least one check.

In Claude Code, run it with the Monitor tool (`timeout_ms: 1800000`, the cap), so each line wakes you. When the monitor expires, start it again. Without a monitor, run it as one long command. It ends on its own.

Start it again after you push, after you handle an exit 1, and after a resume. It remembers what it already reported (`~/.local/state/pr-wait/`), so nothing that arrived in between is lost. If it says another pid already watches the PR, do not start a second one. Kill the old one only if its events do not reach you.

When an event needs no action, end your turn without a message. Never post or say "still waiting".

## GitHub rate limits

`gh pr create`, `gh pr view`, and `gh pr checks` use GraphQL. When GraphQL is used up, the REST limit is separate and usually still has room. Use `gh api repos/<owner>/<repo>/pulls/<n>` to read a PR, and `gh api repos/<owner>/<repo>/commits/<sha>/check-runs` for checks. Check with `gh api rate_limit --jq .resources.graphql`.

## Handling each comment

Only act on checks and comments newer than the latest push. Take every new review comment, bot finding, and failed check through these steps, in order:

1. **Validate.** Read the code it cites at the PR head. Is the claim true, and does it make sense for this PR's goal? Verify every bot finding against the source before changing code. If the repo has `.macroscope/check-run-agents/*.md`, read those rules first, since Macroscope's findings cite them. For a failed check, read the log (the event carries the link; Jenkins credentials are in `~/.agents/jenkins.env`) and tell a repository failure from an infrastructure flake.
2. **Assess the fix.** Find the smallest change that resolves it. Prefer the fix that deletes or narrows code.
3. **Size the impact.** What the comment and the fix change: lines touched, behavior, public API, wire formats or DB columns, and how much the PR grows.
4. **Blast radius.** Run `blast-radius` steps 2–5 on the proposed fix, with any scripts in the scratchpad. When the fix has no runtime effect (a comment, a doc, a local rename), one line saying so is enough.
5. **Decide.**
   - **All clear** (valid, small, inside the PR's goal, safety fact proven or the risk is low): implement it, prove it with the focused test or check that covers it, commit with the user's commit rules, push, reply with what changed and the commit SHA, and resolve the thread.
   - **Not worth it, or wrong:** reply with a written reason. Resolve a bot's thread after the reply. Leave a human's thread open for them to close. List what you declined as follow-ups.
   - **Unsure, too big, or risky** (blast radius found a real risk, or the fix outgrows the goal): reply on the thread with what you found and what you propose, leave it open, and ask the user with `AskUserQuestion` when the call is theirs.

Batch independent fixes from one round into one push so CI runs once. Restart the watcher after the push.

CodeRabbit is advisory. Treat its findings like any other finding, but never wait for it and never hold a merge for it.

Keep the PR at the size the user's goal needs. Review loops tend to grow a PR one cheap-looking fix at a time. Fix real bugs in the intended case. Decline the rest with a written reason, and list them as follow-ups: unneeded tests, guards for edge cases that do not matter, extra integration or compatibility, and small performance costs.

Screenshots and videos help as well, when you have a way to upload them.

## Leaving comments

Post comments as the user, with no attribution line, model name, signature, or generated-by footer.

- Write the reply plainly: lead with the conclusion, cite the code, check, or reproduction, keep it short with no filler or canned thanks, and separate verified facts from judgment.
- Check the whole comment, quotes included, for secrets and private details before posting.
- Write the body to a scratch file and preview it so quoting and blank lines render as shown. After posting, confirm the API returned the comment URL. Resolve a thread only after its reply posted.

### GitHub API

```bash
# Reply to an inline review comment (its numeric id) / a top-level comment
gh api repos/<o>/<r>/pulls/<n>/comments/<comment-id>/replies -F body=@<scratch>/reply.md
gh pr comment <n> --body-file <scratch>/reply.md

# Resolve: find the thread id from its first comment, then resolve it
gh api graphql -f query='query($o:String!,$r:String!,$n:Int!){repository(owner:$o,name:$r){pullRequest(number:$n){reviewThreads(first:100){nodes{id isResolved comments(first:1){nodes{databaseId}}}}}}}' -F o=<o> -F r=<r> -F n=<n>
gh api graphql -f query='mutation($id:ID!){resolveReviewThread(input:{threadId:$id}){thread{isResolved}}}' -f id=<thread-id>
```

### Bitbucket API

Credentials are `BITBUCKET_EMAIL` and `BITBUCKET_TOKEN` in `~/.agents/atlassian.env`. Never print the token.

```powershell
$e = Get-Content ~/.agents/atlassian.env | ConvertFrom-StringData
$h = @{ Authorization = 'Basic ' + [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes("$($e.BITBUCKET_EMAIL):$($e.BITBUCKET_TOKEN)")) }
$bb = 'https://api.bitbucket.org/2.0/repositories/<workspace>/<repo>/pullrequests/<n>'

# Reply to a comment, then resolve its thread (the root comment's id)
$body = @{ content = @{ raw = (Get-Content -Raw <scratch>/reply.md) }; parent = @{ id = <comment-id> } } | ConvertTo-Json -Depth 4
Invoke-RestMethod -Method Post "$bb/comments" -Headers $h -ContentType 'application/json' -Body $body
Invoke-RestMethod -Method Post "$bb/comments/<root-comment-id>/resolve" -Headers $h
```

Replying and resolving need a token with `write:pullrequest:bitbucket`. If a write returns 401 or 403, keep going with the fixes, and put each reply in your report ready to paste, with which threads to resolve. Tell the user once: create an API token at https://id.atlassian.com/manage-profile/security/api-tokens with `read:repository:bitbucket`, `read:pullrequest:bitbucket`, and `write:pullrequest:bitbucket`, and replace `BITBUCKET_TOKEN` in `~/.agents/atlassian.env`.

## Base branch and merging

Keep an eye on changes to the base branch. `pr-wait` reports when new base commits touch this PR's files, and when the PR becomes BEHIND or DIRTY. Update the branch the way the repo does: merging the base in is a normal push; a rebase needs `--force-with-lease`, so ask first.
If an overlapping PR makes this one obsolete, stop monitoring, report it to the user, and ask before closing the PR unless closure was explicitly authorized.

If nothing has changed, stay quiet rather than posting filler comments. Stop when `pr-wait` exits 0. Merge only when the user explicitly requested it; otherwise report that the PR is ready. Right before a merge, run `git fetch` and check the PR again. Never merge when it is BEHIND or DIRTY, or when base commits that landed after the last green run touch this PR's files. Update the branch, push, and wait for green again. Never use `--admin` or other bypasses.

## Report

When you stop (ready, merged, blocked, or asking), give the PR link and head SHA, then one table: comment or check, verdict, action, evidence (commit SHA, reply URL, test output). Then the follow-ups you declined, and any replies left for the user to paste.
