# Spec sources

Look for the spec in this order and stop at the first hit:

1. The `spec <ref>` argument.
2. The PR title and description.
3. The branch name (for example `feature/ECDEV-937-review-phase`).
4. Commit messages in the range.
5. A spec file under `docs/`, `specs/`, `plans/` or `.scratch/` whose name matches the branch or feature.

Recognise references with these patterns:

| Pattern | Source |
|---|---|
| `[A-Z][A-Z0-9]+-\d+` (for example `ECDEV-937`), or `*.atlassian.net/browse/...` | Jira |
| `#123`, `owner/repo#123`, `github.com/.../issues/123`, `github.com/orgs/.../projects/...` | GitHub Issues / Projects |
| `AB#123`, `dev.azure.com/<org>/<project>/_workitems/edit/123`, `<org>.visualstudio.com/...` | Azure DevOps |
| A path that exists in the repo | File |

If several references are found, or a bare `#123` appears in a repo that isn't on GitHub, ask which one is the spec. Fetch the full body **and** the acceptance criteria, subtasks or checklist, and comments. Requirements often get changed in the comments.

## Jira

Use the Atlassian MCP tools:

1. `getAccessibleAtlassianResources` once, to get the `cloudId`.
2. `getJiraIssue` with the key and `view: "full"` (acceptance criteria often live in a custom field that the compact view omits).
3. For an epic or story with subtasks, fetch the children with `searchJiraIssuesUsingJql`, `parent = <KEY>`.

If the Atlassian MCP isn't connected, ask the user to paste the story and acceptance criteria.

## GitHub Issues / Projects

```bash
gh issue view <N> --repo <owner>/<repo> --json title,body,comments,labels,url
# Project item: find the linked issue, or read a draft item's body
gh project item-list <project-number> --owner <owner> --format json --limit 200 \
  | jq '.items[] | select(.content.number == <N> or .title == "<title>")'
```

## Azure DevOps

Use the REST API with a personal access token (Work Items: Read) in `AZURE_DEVOPS_EXT_PAT`. Basic auth takes an empty username:

```bash
curl -sf -u ":$AZURE_DEVOPS_EXT_PAT" \
  "https://dev.azure.com/<org>/<project>/_apis/wit/workitems/<id>?\$expand=relations&api-version=7.1" \
  | jq '{title: .fields["System.Title"], state: .fields["System.State"],
         description: .fields["System.Description"],
         acceptance: .fields["Microsoft.VSTS.Common.AcceptanceCriteria"]}'
curl -sf -u ":$AZURE_DEVOPS_EXT_PAT" \
  "https://dev.azure.com/<org>/<project>/_apis/wit/workItems/<id>/comments?api-version=7.1-preview.4" \
  | jq '.comments[] | {by: .createdBy.displayName, text}'
```

If `az` with the `azure-devops` extension is installed, `az boards work-item show --id <id> --org https://dev.azure.com/<org>` works too. If there's no token, ask the user to paste the work item.

## Nothing found

Ask the user where the spec is. If there isn't one, skip the spec check and write "Spec: none provided" in the summary.
