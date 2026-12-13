# Quickstart: Release-Gated Deployment Validation

These scenarios prove the feature without creating any tag, release, deployment, or hosting
change. Contract details are in [contracts/](./contracts/) and [data-model.md](./data-model.md).

## Prerequisites

- Node.js 22 (`nvm use` at the repository root after implementation adds the root `.nvmrc`).
- Root dependencies installed (`npm ci`) for the commitlint-backed checks.
- Git with full history locally; no network access is required for the bootstrap scenarios.
- A read-capable GitHub token only for the optional dry run.

## 1. Validate the committed configuration

```bash
node -e "
  const fs = require('node:fs');
  const config = JSON.parse(fs.readFileSync('release-please-config.json', 'utf8'));
  const manifest = JSON.parse(fs.readFileSync('.release-please-manifest.json', 'utf8'));
  console.log(Object.keys(config.packages).sort().join(','));
  console.log(manifest.frontend, manifest.backend);
  console.log(config.packages.frontend.component, config.packages.backend.component);
"
```

Expected: `backend,frontend`; `0.0.0 0.0.0`; `frontend backend`. Also confirm that
`backend/package.json` and both `backend/package-lock.json` version fields are `0.0.0`.

## 2. Run the release tooling tests

```bash
npm ci
npm run test:release
```

Expected: all `node:test` suites pass with no warnings. Coverage includes the title grammar
(valid/invalid headers, `!`, both breaking-footer spellings), bootstrap outcome matrix, and tag
parsing/version equality helpers.

## 3. Exercise the title check

```bash
# Enforced on develop, both must behave as stated
BASE_REF=develop PR_TITLE='feat(catalog): add search' node scripts/release/validate-pr-title.mjs
# exit 0

BASE_REF=develop PR_TITLE='Add search' node scripts/release/validate-pr-title.mjs
# exit 1 with commitlint diagnostics

BASE_REF=develop PR_TITLE='feat(api)!: drop legacy field' node scripts/release/validate-pr-title.mjs
# exit 0

# Not enforced on other bases
BASE_REF=main PR_TITLE='Add search' node scripts/release/validate-pr-title.mjs
# exit 0 with a notice that the check does not apply
```

Expected: the same verdicts as `printf '%s\n' "<message>" | npx commitlint` (or the local
`.husky/commit-msg` hook), because the script invokes the same configuration.

## 4. Exercise the bootstrap check

Current state (no component tags exist locally):

```bash
node scripts/release/check-release-bootstrap.mjs
```

Expected: exit `0`, each package passes because no matching tag exists.

Simulate the forgotten-cleanup failure in a throwaway clone, never in this repository:

```bash
TMP="$(mktemp -d)"
git clone . "$TMP/walplay-bootstrap"
cd "$TMP/walplay-bootstrap"
git tag frontend-v1.0.0
node scripts/release/check-release-bootstrap.mjs
# exit 1: frontend still pins release-as while frontend-v1.0.0 exists
git tag -d frontend-v1.0.0
```

Then simulate the reviewed cleanup change:

```bash
# remove "release-as" from both packages in release-please-config.json
node scripts/release/check-release-bootstrap.mjs
# exit 0
```

## 5. Dry run on develop (no writes)

Requires a GitHub token that can read the repository and its Pull Requests:

```bash
GH_TOKEN=<read-token> npx --yes release-please@latest release-pr \
  --token="$GH_TOKEN" \
  --repo-url=waldir04/walplay \
  --target-branch=develop \
  --config-file=release-please-config.json \
  --manifest-file=.release-please-manifest.json \
  --dry-run
```

At implementation time, pin `release-please` to the major line used by
`googleapis/release-please-action@v4` and record the pinned command in
`docs/release-management.md`.

Expected: it proposes `frontend-v1.0.0` and `backend-v1.0.0`, and creates no branch, Pull
Request, tag, or release. Confirm with `git ls-remote --tags origin 'frontend-v*' 'backend-v*'`
(no output) and `gh pr list --base develop` (no new release PR).

## 6. Review the workflows against the trigger contract

- `release.yml` runs only on `push` to `main` and `workflow_dispatch`; it creates an App token,
  runs Release Please, and has no build, deploy, or hosting step.
- `frontend-deploy.yml` and `backend-deploy.yml` trigger only on `release: published`, guard on
  their own tag prefix, verify before install/build, and use `cancel-in-progress: false`.
- `pr-checks.yml` runs on every Pull Request; the title job short-circuits with a notice unless the
  base is `develop`; the bootstrap job checks out the head SHA with full tags.
- `ci.yml` keeps `Frontend checks`, `Backend checks`, and `Branch name validation`; the branch job
  adds only the two exact release heads under the bot/label, same-repo, base-`main` conditions.
- `pr-source-validation.yml` keeps the `develop`-only rule and adds the same narrow exception.
- No workflow enables auto-merge, approves a Pull Request, or edits repository settings.

## 7. Confirm no application regression

```bash
cd frontend && npm ci && npm run lint && npm run typecheck && npm run test && npm run build
cd ../backend && npm ci && npm run lint && npm run typecheck && npm run test && npm run build
```

Expected: both suites pass exactly as before. The only application-directory changes are
`frontend/wrangler.jsonc` and the backend version normalization.

## 8. Controlled deployment drill (optional, non-production)

In a scratch repository that mirrors the workflows and uses test hosting credentials:

1. Publish a `frontend-v0.0.1` release and confirm the frontend workflow deploys only the
   frontend and that the backend workflow does not run.
2. Publish a `backend-v0.0.1` release and confirm only the backend workflow runs.
3. Edit a test release to draft or prerelease and re-run its deployment workflow; verification
   must fail before install and the previous version must remain active.
4. Force a build failure after verification and confirm the previous deployment keeps serving;
   then redeploy the previous published release to confirm the documented recovery path.

Expected: each scenario matches [contracts/release-verification.md](./contracts/release-verification.md)
and [contracts/deployment-targets.md](./contracts/deployment-targets.md).

## 9. Post-merge operational walkthrough

After the required external settings exist, follow
[docs/release-management.md](../../docs/release-management.md) for the first-release checklist,
routine release, bootstrap cleanup, and recovery. That walkthrough is intentionally not executed
by this feature because it creates tags, releases, and deployments.
