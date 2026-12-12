# ADR 0011: Release-Gated Deployment

- **Status**: Accepted
- **Date**: 2026-12-12
- **Feature**: `015-release-gated-deployment`
- **Context**: `spec.md`, `plan.md`, `research.md`, `contracts/`, constitution v1.x

## Context

Walplay ships two independently deployable applications from one repository: a React single-page
application in `frontend/` and an Express API in `backend/`. The constitution deferred the hosting,
deployment, and environment topology decision. The repository needed an explicit release workflow
that keeps the applications independently releasable, makes a human merge the only release
authorization, and never deploys uncommitted or unverified code.

Two hosting targets were required: static SPA assets for the frontend and a Node.js web service for
the backend. The release automation also had to create component-prefixed tags, publish releases
that can trigger downstream workflows, support a safe first release, and recover from failed or
regressed deployments without rewriting history.

## Decision

### 1. Two independent release units

- Release Please runs in manifest mode with exactly two packages: `frontend` and `backend`.
- Each package has an explicit `component`, so tags are `frontend-vX.Y.Z` and `backend-vX.Y.Z`
  (component included, `-` separator).
- `separate-pull-requests` is `true`: one Release Pull Request per application.
- Versions are independent. There is no workspace, linked-versions plugin, or root version.
- Releases are published: `draft: false` and `prerelease: false`.
- Each package has its own `CHANGELOG.md`; only `feat`, `fix`, and `perf` sections are visible.

### 2. Human merge is the release authorization

- `.github/workflows/release.yml` runs only on `push` to `main` and `workflow_dispatch`.
- Release Please authenticates with a GitHub App installation token built from
  `RELEASE_PLEASE_APP_ID` and `RELEASE_PLEASE_APP_PRIVATE_KEY`, because Releases created with the
  workflow `GITHUB_TOKEN` would not trigger downstream workflows.
- The workflow declares `contents: read` and performs no build, deployment, or hosting change.
- Auto-merge is prohibited. A human merges each Release Pull Request with a merge commit after all
  required checks pass.

### 3. Additive Pull Request checks

- `Validate PR title` invokes the same commitlint configuration as the local `commit-msg` hook. It
  enforces the grammar only on `develop` and passes with a notice on other bases.
- `Release bootstrap check` reads the Pull Request revision's configuration and local tags. A
  package that still pins `release-as` while a matching component tag exists fails, which catches a
  forgotten bootstrap cleanup.
- `Branch name validation` and `Validate PR Source Branch` accept only the two exact Release Please
  heads into `main`, with base `main`, same-repository head, and the App bot author or
  `autorelease: pending` label. All other Pull Requests to `main` must come from `develop`.

### 4. Release-gated deployment

- `frontend-deploy.yml` and `backend-deploy.yml` trigger only on `release: published`, guard on their
  own tag prefix, and use a non-cancelling per-application concurrency group.
- Both check out the released tag with full history, fetch `origin/main`, and run
  `scripts/release/verify-release.mjs` before any install or build. Verification fails closed on the
  tag grammar, prefix/application match, published non-draft non-prerelease release, tag commit,
  exact-tag checkout, `origin/main` ancestry, and package version equality.
- The frontend deploys `frontend/dist` to Cloudflare Workers Static Assets with
  `not_found_handling: "single-page-application"`, using `cloudflare/wrangler-action@v3` and a pinned
  Wrangler 4 version. Workers Builds is disabled; the release workflow is the only deployment path.
- The backend triggers Render with `POST /v1/services/{id}/deploys` and
  `{"commitId":"<verified tag commit>"}`. Render Auto-Deploy must be off; the API does not disable it.
- A failed verification, build, or hosting call leaves the previous version serving. Recovery
  re-runs the deployment workflow for an older published release; tags and history are immutable.

### 5. Owner-only external settings

Branch protection, required-check selection, tag rulesets, the GitHub App and its secrets, the
Cloudflare Worker and tokens, and the Render service configuration are documented in
[`docs/release-management.md`](../release-management.md) and are never automated by a workflow.

## Consequences

- Releasing one application cannot tag, release, or deploy the other.
- Every deployment is traceable to a published release and an exact tag commit.
- A forgotten `release-as` cleanup is caught before it proposes a duplicate tag.
- The PR title grammar cannot drift from the local hook because both execute one commitlint
  configuration.
- Render rebuilds the released commit on its own infrastructure; the workflow's local build is a
  pre-flight gate, not the artifact source. This exact-commit limitation is accepted.
- The Render free tier sleeps after idle and loses its in-memory cache on restart; existing frontend
  loading and degraded states handle that latency.
- Back-merging `main` into `develop` after release is recommended to keep versions and changelogs
  aligned, but it is not a gate.
- Pruning the constitution's deferred hosting entry is left to a later documentation amendment; this
  ADR resolves the decision without changing the constitution.

## Alternatives considered

- A single Release Please Package for both applications: couples versions and violates independent
  release and separate Release Pull Requests.
- Branch-tip or push-triggered deployment: cannot be release-gated and can deploy unpublished code.
- `GITHUB_TOKEN`-created releases: do not trigger the deployment workflows.
- Cloudflare Pages: the specification fixes Workers Static Assets.
- A Render deploy hook as the primary path: the hook secret lives in a URL and its response gives
  less actionable failure detail than the Trigger Deploy API.
- A hand-written title grammar or a second commitlint rule set: risks divergence from the local hook.
- Auto-merge of Release Pull Requests: removes the human authorization the feature requires.
