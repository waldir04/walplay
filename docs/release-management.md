# Release Management

This guide is the operator reference for the two independent Walplay release streams. It covers the
lifecycle, the first release, routine releases, the dry run, bootstrap cleanup, verification,
failure recovery, troubleshooting, and the owner-only external settings. The decisions behind the
topology are recorded in [ADR 0011](adr/0011-release-gated-deployment.md). Continuous integration
details are in [CI](ci.md).

## Release units

| Application | Component | Tag | Container | Deployment |
| ----------- | --------- | --- | --------- | ---------- |
| Frontend | `frontend` | `frontend-vX.Y.Z` | `.github/workflows/frontend-deploy.yml` | Cloudflare Workers Static Assets |
| Backend | `backend` | `backend-vX.Y.Z` | `.github/workflows/backend-deploy.yml` | Render web service |

- Versions are independent. Releasing one application never tags, releases, or deploys the other.
- Release Please runs only on `push` to `main` and manual `workflow_dispatch` in
  `.github/workflows/release.yml`. It opens or updates Release Pull Requests and never builds or
  deploys.
- A human merge of a Release Pull Request is the only authorization for a component tag and a
  published GitHub Release.
- Deployment workflows trigger only on `release: published` and verify the release before any
  install, build, or hosting call.

## Release lifecycle

1. A topic branch is reviewed into `develop`. The required checks include `Frontend checks`,
   `Backend checks`, `Branch name validation`, `Validate PR title`, and `Release bootstrap check`.
2. A human opens `develop` → `main`. The same checks plus `Validate PR Source Branch` must pass.
3. After the merge to `main`, the `Release` workflow runs Release Please with the GitHub App token.
   It opens one Release Pull Request per application that has unreleased Conventional Commits (or a
   bootstrap pin). The Release Pull Request carries the `autorelease: pending` label.
4. A human reviews and merges each Release Pull Request with a merge commit. A dedicated Release
   Please head exception allows only these two exact heads into `main`; every other Pull Request
   must come from `develop`.
5. Release Please creates the component tag and a published, non-draft, non-prerelease Release.
6. The matching deployment workflow checks out the tag, verifies it, builds the application, and
   deploys the exact release. The other application is untouched.

Auto-merge, tag moves, force-pushes, and history rewrites are not part of this flow.

## Dry run

Use the official Release Please CLI with a read-capable token. The pinned major line is
**Release Please 17.x**, the line used by `googleapis/release-please-action@v4` (17.12.0 was
resolved when this command was recorded):

```bash
GH_TOKEN=<read-token> npx --yes release-please@17 release-pr \
  --token="$GH_TOKEN" \
  --repo-url=waldir04/walplay \
  --target-branch=develop \
  --config-file=release-please-config.json \
  --manifest-file=.release-please-manifest.json \
  --dry-run
```

Expected before the first release: it proposes `frontend-v1.0.0` and `backend-v1.0.0` and writes
no branch, Pull Request, tag, or release. Confirm with:

```bash
git ls-remote --tags origin 'frontend-v*' 'backend-v*'
gh pr list --base develop
```

The release workflow has no `develop` trigger; the dry run is local only.

## First release checklist

1. Complete the owner-only settings checklist below.
2. Confirm `release-please-config.json` has `release-as: "1.0.0"` for both packages and
   `.release-please-manifest.json` records `0.0.0` for both.
3. Confirm `backend/package.json` and both version fields in `backend/package-lock.json` are
   `0.0.0`.
4. Run the dry run above and confirm both 1.0.0 proposals.
5. Merge the bootstrap change into `main` through the normal `develop` → `main` path.
6. Merge the frontend Release Pull Request and confirm `frontend-v1.0.0` and only the frontend
   deployment run. Then merge the backend Release Pull Request and confirm `backend-v1.0.0` and only
   the backend deployment run.
7. Run the bootstrap cleanup described next.

## Bootstrap cleanup

`release-as` exists only to pin the first version. After both first releases:

1. Remove `"release-as": "1.0.0"` from both packages in `release-please-config.json`. Do not change
   anything else.
2. Open the cleanup Pull Request to `develop`. The `Release bootstrap check` evaluates the Pull
   Request revision, so it passes even though `frontend-v1.0.0` and `backend-v1.0.0` exist.
3. Merge it through the normal flow. From then on, Conventional Commits drive each version.

If `release-as` is left in place after a tag exists, `Release bootstrap check` fails every Pull
Request that still evaluates that pin and names the package, the pin, and the existing tag.

## Routine release

1. Land reviewed changes on `develop`, then merge `develop` → `main`.
2. Wait for the `Release` workflow to open one or two Release Pull Requests.
3. Review the proposed versions and changelogs. `feat`, `fix`, and `perf` entries are visible;
   `docs`, `style`, `test`, `build`, `ci`, `chore`, and `refactor` are hidden.
4. Merge only the Release Pull Request for the application you intend to release.
5. Confirm the matching tag, Release, and deployment run. The deployment verifies the tag grammar,
   the published release state, the checked-out commit, exact-tag checkout, `origin/main` ancestry,
   and the package version before doing any work.

`workflow_dispatch` on the `Release` workflow is the recovery path for a missed Release Please run.
It only opens or updates Release Pull Requests; it never authorizes a release by itself.

## Verify versions and tags

```bash
# What the deployment will verify
node scripts/release/verify-release.mjs --app frontend --event-tag frontend-v1.0.0

# Local release tooling tests
npm ci
npm run test:release

# Published tags
git ls-remote --tags origin 'frontend-v*' 'backend-v*'

# Release and run status
gh release view frontend-v1.0.0
gh run list --workflow=frontend-deploy.yml
gh run list --workflow=backend-deploy.yml
```

`verify-release.mjs` needs `GH_TOKEN`, `GITHUB_REPOSITORY`, a full checkout of the tag, and
`origin/main` in the checkout. It writes `version` and `commit` to `GITHUB_OUTPUT` only on success.

## Failure behavior and recovery

| Failure | Behavior |
| ------- | -------- |
| Verification fails | The run stops before install, build, or hosting. The previous version keeps serving. Fix the release or rerun the deployment for a valid release. |
| Frontend build fails | Cloudflare keeps the previous Worker version serving. Backend is unaffected. |
| Frontend upload fails | Cloudflare keeps the previous Worker version serving. |
| Backend build or start fails on Render | Render keeps the previous instance serving. Frontend is unaffected. |
| Render API call fails | The run fails; the previous deployment keeps serving. |
| Smoke check fails | The run is marked failed after deployment and cannot roll back automatically. Use the recovery path. |

Redeploy an older published release without creating new tags:

1. List runs for the application workflow:
   `gh run list --workflow=frontend-deploy.yml` or `gh run list --workflow=backend-deploy.yml`.
2. Choose the successful run for the release you want to restore.
3. Use **Re-run jobs** (`gh run rerun <run-id>`) in GitHub. Re-running verifies the same tag again
   and deploys that published release.
4. Confirm the smoke check or the production URL.

If the deployment run for that release is no longer listed, re-run **Verify release** logic locally
as above, then redeploy through the documented hosting console path only as a last resort. Never
move, delete, recreate, or force-push a tag, and never rewrite `main`.

What not to do: no tag move or deletion, no release edits that make a release draft or prerelease,
no bypass of required checks, no auto-merge, no direct push to `main`, and no editing of owner-only
settings from a workflow.

### Smoke-check troubleshooting

`FRONTEND_PRODUCTION_URL` and `BACKEND_PRODUCTION_URL` are optional repository variables. When unset,
the smoke step prints a notice and succeeds. When set, the frontend check retries `GET <origin>/`
and the backend check retries `GET <origin>/api/health`. A configured URL that never returns 2xx
fails the run. Confirm the URL, DNS, and the provider dashboard before re-running.

## Troubleshooting

| Symptom | Check |
| ------- | ----- |
| No deployment after a release | The release must be published, not draft or prerelease; the tag must start with the matching component prefix; the workflow run must exist for `release: published`. |
| Verification reports an ancestry failure | The checkout must have full history and `origin/main` fetched; redeploy from the tag rather than a branch. |
| Verification reports a version mismatch | The tag and `<app>/package.json` must be updated by the Release Pull Request; do not retag. |
| Release Please opens no Pull Request | It needs the App token secrets and at least one Conventional Commit (or the bootstrap pin) touching the package. |
| Release Pull Request fails branch/source checks | Only the exact Release Please heads with base `main`, same repository, and the App bot author or `autorelease: pending` label are exempt. |
| `Release bootstrap check` fails | Remove the leftover `release-as` in the same Pull Request; the check evaluates that revision. |
| `Validate PR title` fails | Rewrite the Pull Request title as a Conventional Commit; the grammar matches the local `commit-msg` hook. |
| Cloudflare deploy fails | Confirm `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`, the Worker name, and that Workers Builds is disabled. |
| Render deploy fails | Confirm `RENDER_API_KEY`, `RENDER_SERVICE_ID`, Auto-Deploy `Off`, Node 22, and the build/start commands. |

## Accepted limitations

- The Render free tier sleeps after idle, so the first request after a restart is slow, and the
  in-memory cache is empty after a restart. The frontend's existing loading and degraded states
  handle this latency.
- Render rebuilds the released commit on its own infrastructure. The workflow's local `npm ci` and
  `npm run build` are a pre-flight gate; they are not the deployed artifact source.
- Back-merging `main` into `develop` after each release keeps versions, lockfiles, and changelogs
  aligned. It is recommended and is not a release gate.

## Owner-only external settings checklist

These steps are manual GitHub, Cloudflare, and Render configuration. They are not automated by this
repository and must not be added to a workflow.

### GitHub

- [ ] Create a GitHub App installed on this repository with Contents, Pull Requests, and Issues
      read/write, then add the secrets `RELEASE_PLEASE_APP_ID` and
      `RELEASE_PLEASE_APP_PRIVATE_KEY`.
- [ ] Add required checks on `develop` and `main`: `Frontend checks`, `Backend checks`,
      `Branch name validation`, `Validate PR title`, `Release bootstrap check`; add
      `Validate PR Source Branch` on `main`.
- [ ] Create tag rulesets protecting `frontend-v*` and `backend-v*` from updates and deletion;
      allow creation by the release App only.
- [ ] Set the `main` merge policy to allow merge commits (Release Please Release Pull Requests are
      merged with merge commits) and forbid auto-merge.
- [ ] Keep the Actions default token read-only and allow only the actions the workflows use.
- [ ] Add repository variables `FRONTEND_API_BASE_URL` (required for frontend builds) and,
      optionally, `FRONTEND_PRODUCTION_URL` and `BACKEND_PRODUCTION_URL`.
- [ ] Optionally add `FRONTEND_AVAILABILITY_ENABLED`, `FRONTEND_TRAILERS_ENABLED`, and
      `FRONTEND_RECOMMENDATIONS_ENABLED` (default `false`) to inject the matching `VITE_*` build flags.
      Enabling them is a product decision: availability and trailers also require their backend
      flags on Render and remain gated by ADR 0006 and ADR 0007.

### Cloudflare

- [ ] Create the Worker `walplay-frontend` (Workers Static Assets) and add the secrets
      `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` to the repository.
- [ ] Disable Workers Builds so the release-gated workflow is the only deployment path.
- [ ] Confirm the custom domain or Workers URL used for `FRONTEND_PRODUCTION_URL`.

### Render

- [ ] Create the web service from this repository with root directory `backend`, Node.js 22,
      build command `npm ci && npm run build`, start command `npm start`, health check path
      `/api/health`.
- [ ] Set Auto-Deploy to `Off`. API deploys do not disable it.
- [ ] Add the secrets `RENDER_API_KEY` and `RENDER_SERVICE_ID` to the repository.
- [ ] Set server environment: `NODE_ENV=production`, `TMDB_ACCESS_TOKEN`,
      `CORS_ALLOWED_ORIGINS` to the exact frontend origin, and the optional capability flags with
      their existing variables defaulted to `false`.
- [ ] Confirm the service URL used for the optional `BACKEND_PRODUCTION_URL`.
