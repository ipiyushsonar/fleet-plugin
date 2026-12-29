# Hosts

Detect the host from `git remote get-url origin`:

| Remote contains | Host | Section |
|---|---|---|
| `github.com` | GitHub | [GitHub](#github) |
| `bitbucket.org` | Bitbucket Cloud | [Bitbucket Cloud](#bitbucket-cloud) |
| anything else (GitLab, self-hosted) | Plain git | [Other hosts](#other-hosts) |

Parse `<owner>/<repo>` (GitHub) or `<workspace>/<repo>` (Bitbucket) from the remote URL or the PR URL. Strip `.git` and any `user@` prefix.

In every case the diff itself is computed locally with `git diff <base>...<head>`. The host API is only for PR metadata and comments.

## GitHub

Needs `gh auth status` to pass.

```bash
# Metadata
gh pr view <N> --json number,title,body,author,baseRefName,headRefName,headRefOid,isCrossRepository,additions,deletions,changedFiles,commits,url,state,mergeCommit

# Head and base refs (works for fork PRs too)
git fetch origin "+pull/<N>/head:pr-<N>" "<baseRefName>"
# head = pr-<N>, base = origin/<baseRefName>

# Comments: top-level, reviews, and inline threads
gh pr view <N> --json comments,reviews
gh api "repos/<owner>/<repo>/pulls/<N>/comments" --paginate \
  --jq '.[] | {user: .user.login, path, line, body, in_reply_to_id}'
```

Resolved state for inline threads is only in GraphQL:

```bash
gh api graphql -f query='query($o:String!,$r:String!,$n:Int!){repository(owner:$o,name:$r){pullRequest(number:$n){reviewThreads(first:100){nodes{isResolved isOutdated path line comments(first:20){nodes{author{login} body}}}}}}}' -F o=<owner> -F r=<repo> -F n=<N>
```

## Bitbucket Cloud

Use the `bb` CLI (on PATH; `bb --help`), which reads `BITBUCKET_EMAIL` and `BITBUCKET_TOKEN` from the environment or `~/.agents/atlassian.env`. Check `bb auth status` first; never print the token.

If `bb auth status` fails or the token is missing, tell the user once how to set it up:

> Create an API token with scopes at https://id.atlassian.com/manage-profile/security/api-tokens. Choose Bitbucket and grant `read:pullrequest:bitbucket` and `read:repository:bitbucket`. Then add `BITBUCKET_EMAIL` and `BITBUCKET_TOKEN` to `~/.agents/atlassian.env`.

Then fall back to plain git: ask for the source and destination branch names and continue with [Other hosts](#other-hosts). Don't stop the review over a missing token.

```bash
# Metadata: source and destination branch, state, author
bb pr view <N> --json \
  | jq '{id, title, description, state, author: .author.display_name,
         source: .source.branch.name, dest: .destination.branch.name,
         source_repo: .source.repository.full_name, url: .links.html.href}'

# Refs (same-repo PRs; for a fork, add the fork as a remote first)
git fetch origin "<source>" "<dest>"
# head = origin/<source>, base = origin/<dest>

# Diff and per-file stats
bb pr diff <N>
bb pr diff <N> --stat

# Commits
bb api "repositories/<workspace>/<repo>/pullrequests/<N>/commits?pagelen=100" \
  | jq -r '.values[] | "\(.hash[0:10]) \(.message | split("\n")[0])"'

# Comments (use bb api with pagelen/page if there may be more than 50)
bb pr comments <N> --json \
  | jq '.[] | select(.deleted | not)
        | {user: .user.display_name, path: .inline.path, line: (.inline.to // .inline.from),
           body: .content.raw, parent: .parent.id, resolved: (.resolution != null)}'

# Build statuses on the PR head
bb pr checks <N> --json
```

## Other hosts

No PR API. Review a branch or range with git alone:

```bash
git fetch origin "<head-branch>" "<base-branch>"
git log --oneline "origin/<base>..origin/<head>"
git diff --stat "origin/<base>...origin/<head>"
git diff "origin/<base>...origin/<head>"
```

Comments mode isn't available here. Say so. For GitLab, use `glab mr view <N> --comments` if `glab` is installed.
