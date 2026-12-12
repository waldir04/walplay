# Contract: Release Verification Script

**File**: `scripts/release/verify-release.mjs` (shared by both deployment workflows)
**Runtime**: Node.js 22, dependency-free. Runs after checkout and `setup-node`, before any
install, build, or hosting call.

## Invocation

```bash
node scripts/release/verify-release.mjs --app <frontend|backend> --event-tag <release-tag>
```

| Argument | Required | Rule |
|---|---|---|
| `--app` | yes | `frontend` or `backend`; selects the tag prefix and package path |
| `--event-tag` | yes | `github.event.release.tag_name`; must equal the tag being verified |

## Environment

| Variable | Required | Use |
|---|---|---|
| `GH_TOKEN` | yes | GitHub API release lookup; missing is a fail-closed assertion |
| `GITHUB_REPOSITORY` | yes | `owner/repo` for the API call |
| `GITHUB_OUTPUT` | optional | Receives `version` and `commit` on success |
| `GITHUB_EVENT_NAME` | optional | When present, must be `release` |

Secrets are never printed. Logs contain assertion names, the tag, the version, and the commit SHA
only.

## Assertions (in order, all fail closed)

1. `--app` is `frontend` or `backend`.
2. The tag matches `^(frontend|backend)-v(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)$`.
3. The tag prefix is `frontend-v` or `backend-v` and matches `--app`.
4. `--event-tag` equals the verified tag.
5. `GITHUB_EVENT_NAME`, when set, is `release`.
6. `GH_TOKEN` and `GITHUB_REPOSITORY` are non-empty.
7. `GET https://api.github.com/repos/{GITHUB_REPOSITORY}/releases/tags/{tag}` succeeds; any network
   or non-2xx response fails.
8. The release `tag_name` equals the tag; `draft` is `false`; `prerelease` is `false`;
   `published_at` is set.
9. `git rev-parse --verify "refs/tags/{tag}^{commit}"` resolves.
10. `git rev-parse HEAD` equals that tag commit.
11. `git describe --tags --exact-match HEAD` equals the tag (the checkout is the exact tag, not a
    branch that happens to contain it).
12. `git merge-base --is-ancestor <tagCommit> origin/main` succeeds. `origin/main` must be present
    in the checkout (`fetch-depth: 0` plus an explicit `git fetch origin main`).
13. `<app>/package.json` parses and its `version` equals the tag version.

## Success output

```text
verified release <tag>: version=<X.Y.Z> commit=<sha>
version=<X.Y.Z>        # appended to GITHUB_OUTPUT when available
commit=<sha>           # appended to GITHUB_OUTPUT when available
```

## Failure behavior

- Print `::error::<assertion> ...` with the tag, expected value, and observed value where safe.
- Exit `1` without writing `version`/`commit` to `GITHUB_OUTPUT`.
- No dependency installation, build, deployment API call, or hosting mutation occurs after a
  failure, because the step precedes them.

## Non-goals

- The script does not create, move, or delete tags or releases.
- The script does not decide the deployment target; it only verifies the release and the checkout.
- The script does not call Render or Cloudflare.

## Unit coverage

`scripts/release/__tests__/verify-release.test.mjs` covers tag grammar and prefix parsing, version
equality, and the pure assertion helpers. Git and API calls are exercised in the controlled
deployment drill described in `quickstart.md`, not by unit tests.
