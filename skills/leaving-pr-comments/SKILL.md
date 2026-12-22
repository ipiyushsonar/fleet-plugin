---
name: leaving-pr-comments
description: Use automatically whenever leaving a PR comment, review reply, close reason, or issue comment on the user's behalf on GitHub or Bitbucket Cloud. Posts as the user with no attribution line and enforces the user's plain style and secret checks.
---

# Leaving PR Comments

Adapted from Theo Browne's [tstack](https://github.com/t3dotgg/tstack) `leaving-pr-comments` (MIT, see `LICENSE`), changed to post as the user with no attribution line and to cover Bitbucket Cloud as well as GitHub.

Post comments as the user. Do not add an attribution line, model or harness name, signature, generated-by footer, or robot/note callout.

Apply this to top-level PR comments, inline review comments, replies to bots or reviewers, written reasons before resolving or dismissing feedback, issue comments, and close or decline reasons. Do not add it to PR descriptions, commit messages, or text the user explicitly asked to post verbatim (PR descriptions follow `open-pr`). The same style rules apply to Jira comments posted on the user's behalf.

## Write the comment

- Lead with the conclusion. Put the answer or verdict in the first sentence.
- Cite the relevant code, behavior, check, or reproduction; use `path:line` for code.
- Keep it short and plain. No filler, canned thanks, status narration, or AI-style phrasing. Run `unslop` on anything longer than a few sentences.
- Distinguish verified facts from judgment. If something is unconfirmed, say so.
- Match the repo's language, tone, and review labels when they exist. No exclamation marks, emoji, or decorative headers unless the surrounding thread uses them.
- Never mention the model, harness, tools, or that a fix was agent-authored.

## Before posting

- Check the whole comment, including quoted text, code, links, and attachments, for secrets and private details. Never paste tokens, credentials, internal hostnames, or customer data; refer to credentials by environment-variable name.
- Write the body to a scratch file and preview it so quoting, code fences, and blank lines render as intended. Post from that file.
- GitHub: follow the `git-workflow` skill (or AGENTS.md) for the repo's account. Set `GH_TOKEN` for that command only from `gh auth token --user <account>` (never `gh auth switch`), and use `GIT_ASKPASS` for git network commands. Use `gh pr comment <n> --body-file <scratch>/reply.md` or `gh issue comment <n> --body-file <scratch>/reply.md`. Inline replies and resolving use the API snippets in `babysit-pr`; use REST if GraphQL is rate-limited.
- Bitbucket Cloud: use the `bb` CLI (on PATH), which reads `~/.agents/atlassian.env`; never print the token. Use `bb pr comment <n> --yes` or `bb issue comment <n> --yes` for one-liners, or `bb api --method POST -F content.raw=@<scratch>/reply.md "repositories/<workspace>/<repo>/pullrequests/<n>/comments"` for a file. Inline replies and resolving need `write:pullrequest:bitbucket` (check `bb auth status`); on 401 or 403, stop retrying and leave the reply ready to paste.
- After posting, verify that the API returned the comment or review URL. Resolve a review thread only after its reply posted, and only when the calling workflow says to resolve it (for example a bot thread in `babysit-pr`). Leave a human's thread open for them to close.
