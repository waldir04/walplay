# Phase 0 Research: Release-Gated Deployment

All Technical Context unknowns are resolved below. Each decision records what was chosen, why, and
what was rejected. External facts were checked against upstream documentation on 2026-12-12.

## R1. Render exact-commit deployment

**Decision**: Trigger the deploy through the Render REST API:
`POST https://api.render.com/v1/services/{RENDER_SERVICE_ID}/deploys` with
`Authorization: Bearer {RENDER_API_KEY}` and body `{"commitId": "<released-commit-sha>"}`.
Render's service `Auto-Deploy` setting MUST be `Off`.

**Rationale**:
- Render documents a `commitId` field on the Trigger Deploy endpoint that builds and deploys the
  specified commit instead of the linked branch tip.
- API-triggered commits do **not** disable auto-deploy automatically. With auto-deploy left on, a
  later push to `main` could deploy the branch tip outside the release gate. The setting is
  therefore an owner-only prerequisite, not an optional recommendation.
- Render's zero-downtime sequence builds a new instance and switches traffic only after the new
  instance is healthy; a failed build or failed start leaves the previous deploy serving. This
  satisfies the "failed deployment leaves the previous version serving" requirement without
  custom rollback code.

**Alternatives considered**:
- Deploy hook (`/deploy/srv-...?...&ref=<sha>`): supports a commit ref, but the hook secret lives
  in a URL and the response carries less actionable failure detail. Rejected for the primary path.
- Render CLI: requires installing the CLI in the runner and provides no benefit over the API.
- Branch-tip auto-deploy: rejected; it cannot be release-gated and would deploy commits that were
  never published.

**Consequence recorded in ADR 0011**: exact-tag deployment is claimed because the API supports
`commitId`. The limitation to document is that Render rebuilds the commit on its own
infrastructure, so the deployment's build environment is Render's, and the workflow's local
`npm ci`/`npm run build` is a pre-flight gate, not the artifact source.

Sources: `render.com/docs/deploys` (Trigger Deploy API `commitId`, auto-deploy behavior,
zero-downtime deploy sequence).

## R2. Cloudflare Workers Static Assets for the frontend

**Decision**: Commit `frontend/wrangler.jsonc` as an assets-only Worker:

```jsonc
{
  "name": "walplay-frontend",
  "compatibility_date": "2026-12-12",
  "assets": {
    "directory": "./dist",
    "not_found_handling": "single-page-application"
  }
}
```

Deploy from GitHub Actions with `cloudflare/wrangler-action@v3`, `workingDirectory: frontend`,
`command: deploy`, `apiToken` and `accountId` from secrets, and an explicitly pinned Wrangler 4
version at implementation time. Workers Builds remains disabled so the release-gated workflow is
the only deployment path.

**Rationale**:
- `assets.not_found_handling: "single-page-application"` rewrites unmatched navigation requests to
  `/index.html` with `200 OK`, which is exactly the React Router requirement.
- An assets-only Worker needs no request handler, so no runtime code is introduced and no Worker
  environment variables are needed for client configuration; `VITE_*` values are injected at build
  time by the workflow.
- Wrangler deploys a new Worker version and only moves traffic after the upload succeeds; a failed
  deploy leaves the previous version serving.

**Alternatives considered**:
- Cloudflare Pages: out of scope; the spec fixes Workers Static Assets.
- Adding `wrangler` as a frontend devDependency: rejected to avoid lockfile and dependency churn;
  the action pins the CLI version and keeps the application dependencies unchanged.
- Worker script routing the SPA manually: unnecessary; static-asset SPA handling is native.

Sources: `developers.cloudflare.com/workers/static-assets/routing/single-page-application/`.

## R3. Release Please manifest configuration for two independent packages

**Decision**: Use manifest mode with:

- `release-please-config.json`:
  - top level: `release-type: "node"`, `separate-pull-requests: true`,
    `include-component-in-tag: true`, `tag-separator: "-"`, `draft: false`,
    `prerelease: false`, explicit `changelog-sections`.
  - `packages.frontend`: `component: "frontend"`, `release-as: "1.0.0"`.
  - `packages.backend`: `component: "backend"`, `release-as: "1.0.0"`.
- `.release-please-manifest.json`: `{"frontend":"0.0.0","backend":"0.0.0"}`.
- `.` (repository root) is never configured as a package; the root `package.json` remains private
  tooling with no version.
- No workspace plugin and no linked-versions plugin.

**Rationale**:
- The default node tag shape is `<component>-v<version>`; an explicit `component` per package
  prevents the package name (`walplay-frontend`) from becoming the tag prefix.
- `separate-pull-requests` gives one reviewable Release PR per application, so releasing one
  application cannot tag or deploy the other.
- `release-as` per package pins the first release at 1.0.0 without coupling the two streams. The
  cleanup change removes both values; from then on, Conventional Commits drive versions.
- The node release strategy updates `package.json` and the committed `package-lock.json` version,
  which is why the backend lock version must be normalized to 0.0.0 before bootstrap.

**Alternatives considered**:
- A single manifest PR for both packages: violates the separate-Release-PR requirement and couples
  releases.
- `node-workspace` plugin: the packages have no local dependency relationship; a workspace would
  add complexity the spec prohibits.
- `linked-versions`: rejected; versions must be independent.

Sources: `googleapis/release-please` manifest and configuration documentation.

## R4. Release authorization and workflow triggering

**Decision**: The release workflow runs on `push` to `main` and `workflow_dispatch`, and
authenticates Release Please with a GitHub App installation token created by
`actions/create-github-app-token` from `RELEASE_PLEASE_APP_ID` and
`RELEASE_PLEASE_APP_PRIVATE_KEY`. The workflow declares read-only `GITHUB_TOKEN` permissions and
does not build, deploy, or modify hosting. No auto-merge is configured.

**Rationale**:
- Release Please needs to create branches, Pull Requests, tags, and Releases. An App installation
  token provides exactly those permissions and produces activity attributed to the App.
- Events produced with the workflow's `GITHUB_TOKEN` do not trigger downstream workflows. Because
  tags and Releases must trigger the deployment workflows on `release: published`, the release
  action must use the App token.
- Keeping release and deployment in separate workflows keeps human merge authorization as the
  single gate between them.

**Alternatives considered**: a long-lived personal access token (broader scope, rotation burden);
`GITHUB_TOKEN` (cannot trigger deployment workflows); auto-merge (explicitly prohibited).

## R5. One grammar for local and CI commit validation

**Decision**: Keep `commitlint.config.js` with `@commitlint/config-conventional` as the single
grammar. The new `Validate PR title` job invokes the same commitlint CLI, through
`scripts/release/validate-pr-title.mjs`, on a temporary file containing the PR title. The local
`commit-msg` Husky hook continues to invoke `commitlint --edit`. The same wrapper is used by
`node --test` fixtures covering valid headers, invalid headers, `!`, and messages with
`BREAKING CHANGE:` / `BREAKING-CHANGE:` footers. The check reports success with a notice when the
base branch is not `develop`.

**Rationale**: Agreement is guaranteed by construction because both paths load the identical
config; no second regex or type list can drift. Wrapping the CLI keeps the workflow declarative
and gives tests a single entry point. The wrapper passes the title through a file and an
environment variable to avoid shell quoting problems.

**Alternatives considered**:
- A dependency-free hand-written grammar: risks divergence from commitlint and would need a new
  shared package for the hook; rejected.
- A custom commitlint plugin with a hand-written header rule: replaces well-tested rules with a
  new parser; rejected.

## R6. Release bootstrap check design

**Decision**: A dependency-free script reads `release-please-config.json` and
`.release-please-manifest.json` from the checked-out Pull Request head, derives each package's
effective `release-as` (package value, then top-level fallback), lists local tags with
`git tag --list "<component>-v*"`, and fails when an effective `release-as` is set and at least one
matching component tag exists. Otherwise it passes. The check job checks out
`github.event.pull_request.head.sha` with full history and tags so the evaluated revision is the
Pull Request revision, including the cleanup change.

**Rationale**: The failure mode is a forgotten `release-as` after the first release, which would
otherwise propose a duplicate 1.0.0 tag. Reading local tags avoids API calls and rate limits, and
evaluating the head revision lets the cleanup change itself pass. Pure functions over config,
manifest, and a tag list make every outcome testable without git.

**Alternatives considered**: a GitHub API tag query (network failure and token dependency for a
check that can be local); relying on Release Please to fail (it would fail after proposing the
duplicate).

## R7. Concurrency, trigger matrix, and required checks

**Decision**:
- Release workflow: group `release-please`, `cancel-in-progress: false`.
- Each deployment workflow: one group per application (`frontend-deploy`, `backend-deploy`) with
  `cancel-in-progress: false`, so two releases queue instead of cancelling an in-flight deploy.
- Deployments trigger only on `release: published`; a job-level prefix guard (`frontend-v*` or
  `backend-v*`) keeps each workflow scoped to its application, and verification rejects
  draft/prerelease state.
- New check jobs are `Validate PR title` and `Release bootstrap check`; `Validate PR Source Branch`
  remains `main`-only; existing `Frontend checks`, `Backend checks`, and `Branch name validation`
  names are preserved.

**Rationale**: Non-cancelling groups match the required "queue, do not cancel" behavior.
Per-application groups serialize the same application without blocking the other one. A shared
group per tag would allow concurrent deployments of two releases to the same host.

**Owner-only settings** (documented, not automated): required checks, tag rulesets for both
component prefixes, merge policy, Actions policy, App installation/secrets, Cloudflare Worker and
tokens with Workers Builds disabled, Render service with auto-deploy off and environment, CORS
origin, and optional production URLs.

## R8. Dry-run and cleanup procedure

**Decision**: Document a local dry run with the Release Please CLI against `develop`
(`npx --yes release-please@<pinned-major> release-pr --dry-run ...` with a read-capable token; pin the
major line used by the action at implementation time). Do not add a
`develop` trigger to the workflow; FR-006 restricts the workflow to `main` push and manual dispatch.

**Rationale**: The official CLI is the same engine as the action and supports `--dry-run`, which
proposes the 1.0.0 releases and performs no writes. Adding a branch trigger to the release workflow
would violate the workflow contract and risk accidental writes from Actions.

**Alternatives considered**: a `workflow_dispatch` dry-run input on `main` (kept out of scope; the
workflow's job is release, and dry-run needs the `develop` history); creating a throwaway release
branch (creates repository state the spec forbids).

## R9. Release tooling language and tests

**Decision**: Implement release checks and verification as dependency-free Node.js 22 ESM
(`.mjs`) with `node:test` suites, and add a root `test:release` script. Root `.nvmrc` pins Node 22
for the new jobs.

**Rationale**: Verification must run before `npm ci` and before any build, so it cannot rely on
TypeScript compilation or installed application tooling. The scripts are repository delivery
tooling, not frontend or backend application source, so Principle II's application-wide TypeScript
requirement is not weakened. `node:test` adds no dependency and satisfies the testing gate for the
new logic.

**Alternatives considered**: TypeScript with `tsx` or `ts-node` (new dependency and install before
verification); shell-only checks (harder to unit test); adding a test framework at the root
(unnecessary).

## R10. Documentation and decision record

**Decision**: Record the resolved topology and release decisions in
`docs/adr/0011-release-gated-deployment.md`, and write `docs/release-management.md` as the
operator guide. Update `docs/ci.md`, `README.md`, `AGENTS.md`, both application READMEs, and the
Pull Request template. Owner-only prerequisites are a separate checklist that states which steps
are manual.

**Rationale**: ADR 0011 resolves the deferred hosting/deployment decision. The operations guide is
the only place a maintainer needs for first release, routine release, dry run, bootstrap cleanup,
deployment verification, recovery, and troubleshooting, satisfying the documentation success
criterion. Keeping manual settings separate prevents the documentation from claiming automation
that does not exist.

**Alternatives considered**: extending `docs/ci.md` alone (mixes CI validation with release
operations and recovery); putting the procedure in the ADR (decision records are not runbooks).
