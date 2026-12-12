# Contract: Workflow Triggers, Permissions, and Concurrency

## Workflow inventory

| Workflow | File | Trigger | Purpose |
|---|---|---|---|
| CI (existing) | `.github/workflows/ci.yml` | push/pull_request to `develop`/`main`, workflow_dispatch | Unchanged jobs; branch-name exception only |
| PR Source Validation (existing) | `.github/workflows/pr-source-validation.yml` | pull_request to `main` | `develop`-only rule plus the two release-head exceptions |
| PR Checks (new) | `.github/workflows/pr-checks.yml` | pull_request, all bases, types opened/edited/synchronize/reopened | `Validate PR title`, `Release bootstrap check` |
| Release (new) | `.github/workflows/release.yml` | push to `main`; workflow_dispatch | Release Please only |
| Frontend Deploy (new) | `.github/workflows/frontend-deploy.yml` | `release: published` | Verify and deploy `frontend/` to Cloudflare |
| Backend Deploy (new) | `.github/workflows/backend-deploy.yml` | `release: published` | Verify and trigger Render for `backend/` |

Deployment workflows have **no** push, pull_request, or tag-push trigger. The release workflow has
**no** deployment, production build, or hosting step.

## Permissions

| Workflow | `permissions` | Notes |
|---|---|---|
| PR Checks | `contents: read`, `pull-requests: read` | Commitlint runs from the checked-out repository; no writes |
| Release | `contents: read` | Writes use the GitHub App installation token, created per run |
| Frontend Deploy | `contents: read` | Cloudflare credentials come from secrets |
| Backend Deploy | `contents: read` | Render credentials come from secrets |

## Concurrency

| Workflow | Group | `cancel-in-progress` |
|---|---|---|
| PR Checks | `pr-checks-${{ github.event.pull_request.number }}` | `true` |
| Release | `release-please` | `false` |
| Frontend Deploy | `frontend-deploy` | `false` |
| Backend Deploy | `backend-deploy` | `false` |

A second published release while a deployment is in flight enters the same per-application group
and queues; it is never cancelled. Releasing the frontend does not touch the backend group, and
vice versa.

## Release workflow steps

1. Create a GitHub App installation token from `RELEASE_PLEASE_APP_ID` and
   `RELEASE_PLEASE_APP_PRIVATE_KEY`.
2. Run `googleapis/release-please-action@v4` with `token`, `target-branch: main`,
   `config-file: release-please-config.json`, and
   `manifest-file: .release-please-manifest.json`.
3. Stop. No checkout-driven build, no deploy, no hosting call.

A push to `main` and a manual dispatch both run the same job. Manual dispatch is the recovery path
for a missed release run; it does not authorize a release on its own, because the App only opens or
updates Release Pull Requests, and a human merge remains the tag/release authorization.

## Deployment workflow steps

Both workflows, in this order:

1. `actions/checkout@v4` with `ref: ${{ github.event.release.tag_name }}`, `fetch-depth: 0`,
   `persist-credentials: false`.
2. `actions/setup-node@v4` with the application `.nvmrc`.
3. Verify the release with `scripts/release/verify-release.mjs` (see `release-verification.md`).
4. `npm ci`.
5. `npm run build` in the application directory.
6. Hosting action: Cloudflare Wrangler deploy (frontend) or Render Trigger Deploy with `commitId`
   (backend).
7. Optional smoke check.

Any failure before step 6 leaves the previous deployment serving. Step 7 failure marks the run
failed but cannot roll back automatically; recovery is documented.

## Event and authorization rules

- The only release trigger is the `release` event with action `published`.
- A job-level guard requires the tag prefix of the application; the tag is still re-verified in
  the script. Draft/prerelease state is rejected by verification, not silently skipped.
- Release Please must create tags and Releases with the App token. `GITHUB_TOKEN`-created releases
  do not trigger downstream workflows.
- No workflow merges, approves, enables auto-merge, or edits a Pull Request.
- Branch protection and tag rulesets are external owner settings and are never modified by these
  workflows.

## Failure isolation

| Failure | Result |
|---|---|
| Release workflow fails | No tag/release is created or updated; no deployment is triggered |
| Frontend deploy fails | Backend unaffected; previous frontend version serving |
| Backend deploy fails | Frontend unaffected; Render keeps the previous instance serving |
| Both releases published at once | Two workflows run in parallel with separate groups |
| Verification token/API unavailable | Both deployment workflows fail closed before build |
| Production URL variable unset | Smoke step reports a notice and succeeds |
