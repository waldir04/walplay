# Feature Specification: Release-Gated Deployment

**Feature Branch**: `feat/015-release-gated-deployment`

**Created**: 2026-12-12

**Status**: Draft

**Input**: User description: "Establish release management and release-gated deployment for Walplay. Walplay contains two independently deployable applications: frontend/ (Vite + React SPA) and backend/ (Express on Node.js 22). The delivery model is: topic branch → develop (squash merge), develop → main (merge commit), Release Please on main, human-authorized Release Pull Requests, published GitHub Releases, and automatic deployment of the exact release. There are no tags, releases, or deployment workflows yet. The frontend deployment target is Cloudflare Workers Static Assets; the backend deployment target is Render. This feature resolves the previously deferred hosting and deployment topology and records it in ADR 0011."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Release the frontend independently (Priority: P1)

A maintainer integrates completed work into `develop`, integrates `develop` into `main`, and receives a Release Pull Request for the frontend. After the required checks pass, a human approves and merge-commits that Release Pull Request. The automation creates the `frontend-vX.Y.Z` tag and a published GitHub Release, the frontend deployment verifies the release and deploys the exact tagged frontend source to Cloudflare Workers Static Assets, and the backend remains untouched.

**Why this priority**: The frontend is the user-facing application. Releasing and deploying it independently, only from a human-authorized published release, is the core of the feature.

**Independent Test**: On a controlled branch, confirm that a frontend Release Pull Request passes all required checks, creates exactly one component tag and one published non-prerelease Release on merge, and triggers only the frontend deployment with no backend deployment.

**Acceptance Scenarios**:

1. **Given** `develop` contains releasable frontend changes and `main` receives the integration merge, **When** the release automation runs on `main`, **Then** it proposes a separate frontend Release Pull Request with version, changelog, package version, and manifest updates, and it creates no tag or release yet.
2. **Given** a frontend Release Pull Request, **When** all required checks pass and a human merge-commits it, **Then** a `frontend-vMAJOR.MINOR.PATCH` tag and a published, non-draft, non-prerelease GitHub Release are created.
3. **Given** a published frontend release, **When** the frontend deployment runs, **Then** it verifies the release against the tag and package version before building, checks out the exact tag, and deploys only `frontend/`.
4. **Given** a successful frontend deployment, **When** a user opens the production site, **Then** direct navigation to a client-side route is served by the single-page-application fallback and the configured backend API origin is used.

---

### User Story 2 - Release the backend independently (Priority: P1)

A maintainer completes the same release flow for the backend. The merge of the backend Release Pull Request creates the `backend-vX.Y.Z` tag and published release, and the backend deployment verifies the release before triggering the Render service for the exact released commit. The frontend remains untouched.

**Why this priority**: The backend is independently deployable and must be releasable without forcing a frontend release or deployment.

**Independent Test**: Release only the backend on a controlled branch and confirm that exactly one backend tag/release is created, only the backend deployment runs, and the deployed revision matches the released tag.

**Acceptance Scenarios**:

1. **Given** the backend has releasable changes on `main`, **When** the release automation runs, **Then** it proposes a backend Release Pull Request separate from any frontend Release Pull Request.
2. **Given** a backend Release Pull Request, **When** it is merge-committed by a human after required checks pass, **Then** a `backend-vMAJOR.MINOR.PATCH` tag and a published, non-draft, non-prerelease GitHub Release are created.
3. **Given** a published backend release, **When** the backend deployment runs, **Then** release verification passes before the Render service is triggered, and the deployment is requested for the released commit.
4. **Given** a failed backend deployment, **When** the failure is observed, **Then** the previously deployed backend version keeps serving and recovery can be performed without rewriting tags or history.

---

### User Story 3 - Trust the release history from topic Pull Requests (Priority: P2)

A contributor opens a topic Pull Request into `develop` with a Conventional Commit title. A required check validates the title using the same grammar as the local commit-message hook, accepts breaking-change forms, and rejects invalid titles. Pull Requests with other base branches report success with a notice. After the squash merge, the Pull Request title becomes a valid commit subject that the release automation can interpret.

**Why this priority**: Release Please derives versions and changelogs from commit history. If local and CI grammars diverge or titles are not validated, releases become unpredictable.

**Independent Test**: Run the title validation check against valid and invalid titles, including `!`, `BREAKING CHANGE:`, and `BREAKING-CHANGE:`, and compare results with the local commit-message hook on the same messages.

**Acceptance Scenarios**:

1. **Given** a Pull Request with base `develop` and a valid conventional title, **When** the title check runs, **Then** it succeeds.
2. **Given** a Pull Request with base `develop` and a non-conventional title, **When** the title check runs, **Then** it fails and reports the violation.
3. **Given** a Pull Request with a base other than `develop`, **When** the title check runs, **Then** it reports success with a notice that the check does not apply.
4. **Given** a message accepted by the local commit-message hook, **When** the same message is evaluated by CI, **Then** CI accepts it; breaking-change markers are treated identically in both places.

---

### User Story 4 - Bootstrap the first release safely (Priority: P2)

The maintainer establishes both release streams at 1.0.0. Both manifest entries start at 0.0.0, the backend application version is normalized from 0.1.0 to 0.0.0, and each package carries an independent `release-as: 1.0.0` bootstrap. A dry run on `develop` proposes frontend 1.0.0 and backend 1.0.0 with the component tags and creates nothing. After the first releases, a reviewed cleanup change removes both `release-as` entries, and that cleanup change itself passes the release bootstrap check.

**Why this priority**: A deliberately pinned first version prevents an accidental 0.x release and prevents the two applications from being coupled by a shared bootstrap.

**Independent Test**: Run the release automation in dry-run mode on `develop` and confirm it proposes exactly 1.0.0 for both components and performs no writes. Then simulate a forgotten `release-as` after the component tag exists and confirm the bootstrap check fails.

**Acceptance Scenarios**:

1. **Given** both packages are at 0.0.0 with independent `release-as: 1.0.0`, **When** a dry run executes on `develop`, **Then** it proposes `frontend-v1.0.0` and `backend-v1.0.0` and creates no branch, Pull Request, tag, or release.
2. **Given** the first releases exist, **When** a cleanup change removes both `release-as` entries, **Then** the bootstrap check passes for that change and the next release is derived from commit history.
3. **Given** a package still has `release-as` and its component tag already exists, **When** a Pull Request is evaluated, **Then** the bootstrap check fails without creating a duplicate tag, release, or deployment.

---

### User Story 5 - Recover from a failed or regressed deployment (Priority: P3)

An operator observes a failed deployment or a bad release and restores service by redeploying an older published release. The previously deployed version keeps serving throughout the failure, and the recovery follows the documented procedure without deleting or moving tags, rewriting history, or bypassing release authorization.

**Why this priority**: Release gating is only trustworthy if failure is safe and recovery is repeatable.

**Independent Test**: In a non-production drill, force a deployment failure and confirm the prior version remains active; then redeploy an older published release using only the documented procedure.

**Acceptance Scenarios**:

1. **Given** a deployment fails after release verification, **When** the failure completes, **Then** the previously deployed version continues serving.
2. **Given** a need to roll back, **When** an operator redeploys an older published release, **Then** the documented procedure restores the older version without rewriting tags or history.

---

### User Story 6 - Operate both release streams from documentation (Priority: P3)

A maintainer who did not design the pipeline performs a first release, a routine release, a dry run, bootstrap cleanup, deployment verification, and a recovery using only `docs/release-management.md` and ADR 0011, with owner-only settings clearly separated from repository changes.

**Why this priority**: The feature is operationally complete only if it can be run without tribal knowledge.

**Independent Test**: Have a maintainer execute a scripted release walkthrough using only the documentation and report every step that required undocumented knowledge.

**Acceptance Scenarios**:

1. **Given** the repository documents and external prerequisites, **When** a maintainer follows the documented first-release checklist, **Then** both applications reach a published 1.0.0 release without bypassing protection.
2. **Given** a routine release, **When** the maintainer follows the lifecycle section, **Then** no undocumented action is required.

---

### Edge Cases

- A tag with the component prefix already exists while `release-as` remains in the manifest: the bootstrap check fails and the release run must not create a duplicate tag, release, or deployment.
- The release is edited to draft or prerelease after publication: the deployment must fail closed and must not deploy.
- The tag is moved or the checked-out commit does not match the tag commit: deployment verification fails and nothing is built or deployed.
- The tag commit is not an ancestor of `origin/main`: verification fails.
- The tag version and the application `package.json` version differ: verification fails before install or build.
- The release event tag does not match the workflow's component prefix: that workflow does nothing; the other application is never deployed.
- The release verification token is missing or the hosting/release API fails: the workflow fails closed and does not deploy.
- A deployment fails while a previous version is serving: the previous version remains active.
- A second release is published while a deployment is in flight: the non-cancelling concurrency group queues it instead of cancelling the in-progress deployment.
- A Release Pull Request is opened by the automation: only the exact allowed release head branches, base `main`, same repository, and bot author or `autorelease: pending` label are accepted; all other Pull Requests to `main` remain rejected.
- A human opens a Pull Request from `develop` to `main`: it remains the only normal integration path; the release exception does not admit any other branch.
- Production smoke-check URLs are not configured: smoke checks are skipped with a visible notice rather than failing the deployment.
- The Render free tier is asleep: the first request after idle is slow, the in-memory cache is empty, and the frontend must keep a usable loading/degraded state during that latency.
- A package is released but `main` is not back-merged into `develop`: versions, lockfiles, and changelogs drift; this is documented as a recommendation, not a gate.

## Requirements *(mandatory)*

### Release Units and Versioning

- **FR-001**: The repository MUST treat `frontend/` and `backend/` as two independent release packages in manifest mode. The repository root MUST NOT be a release package.
- **FR-002**: The release configuration MUST use component-prefixed tags `frontend-vMAJOR.MINOR.PATCH` and `backend-vMAJOR.MINOR.PATCH`, with the component included in the tag and a separate Release Pull Request per package.
- **FR-003**: Both manifest entries MUST start at 0.0.0 with an independent per-package `release-as: 1.0.0` bootstrap. `backend/package.json` MUST be normalized from 0.1.0 to 0.0.0 before the pipeline is enabled. After the first release of both packages, `release-as` MUST be removed from both packages in a reviewed change.
- **FR-004**: Each package MUST keep its own `CHANGELOG.md`. Releases MUST be published, not drafts and not prereleases. Changelog sections for `feat`, `fix`, and `perf` MUST be visible; `docs`, `style`, `test`, `build`, `ci`, `chore`, and `refactor` MUST be hidden.
- **FR-005**: No workspace, monorepo tool, or root versioning MUST be introduced to manage the two packages.

### Release Automation and Authorization

- **FR-006**: Exactly one release workflow MUST run the release automation. It MUST run only on a push to `main` and on manual dispatch from `main`. It MUST authenticate with a GitHub App installation token, not `GITHUB_TOKEN`, and MUST NOT deploy, build for production, or modify hosting.
- **FR-007**: A human merge of each Release Pull Request MUST be the only authorization for that application's tag and GitHub Release. No auto-merge configuration MUST exist.
- **FR-008**: The merge policy MUST be: topic branch → `develop` uses squash merge; `develop` → `main` uses a merge commit; Release Pull Request → `main` uses a merge commit; and `main` MUST allow merge commits.
- **FR-009**: The repository MUST document the `autorelease: pending` and `autorelease: tagged` label lifecycle and how the release automation applies it.

### History and Required Checks

- **FR-010**: Conventional Commits MUST remain the source of release history. Because topic Pull Requests are squash-merged, the Pull Request title MUST become the commit subject.
- **FR-011**: A required `Validate PR title` check MUST enforce the conventional header only when the base branch is `develop`, and MUST report success with a notice for any other base branch.
- **FR-012**: The `Validate PR title` grammar MUST agree with the local commit-message validation, including `!`, `BREAKING CHANGE:`, and `BREAKING-CHANGE:`. A commit that passes the local hook MUST NOT fail CI because of a different grammar.
- **FR-013**: The shared grammar MUST be covered by tests and MUST be executed both locally and in CI. The implementation MAY reuse the existing commitlint configuration or add a dependency-free validator, but MUST NOT introduce a runtime dependency.
- **FR-014**: A required `Release bootstrap check` MUST fail on a Pull Request when any package still has `release-as` and a matching component tag already exists, and MUST pass otherwise. It MUST evaluate the Pull Request revision so the cleanup change itself passes.
- **FR-015**: All existing CI jobs and job names MUST be preserved. Changes to CI MUST be additive.
- **FR-016**: Branch validation MUST accept exactly two Release Please exceptions: head branch `release-please--branches--main--components--frontend` or `release-please--branches--main--components--backend`, base `main`, the same repository, and an author that is a bot or a Pull Request carrying `autorelease: pending`. Every other Pull Request to `main` MUST remain rejected by both branch-name validation and source-branch validation.
- **FR-017**: `Validate PR Source Branch` MUST be required on `main` only. `Validate PR title` and `Release bootstrap check` MUST run on every Pull Request and be eligible for required status on both `develop` and `main`.
- **FR-018**: The release bootstrap and title checks MUST NOT bypass or weaken branch protection, and MUST NOT auto-merge any Pull Request.

### Release-Gated Deployment

- **FR-019**: Exactly one release workflow and two separate deployment workflows MUST exist: one for the frontend and one for the backend.
- **FR-020**: Each deployment workflow MUST trigger only on `release: published` and only for its own tag prefix (`frontend-v*` or `backend-v*`). It MUST NOT trigger on pushes, Pull Requests, or tag pushes.
- **FR-021**: Before installing dependencies or building, each deployment MUST verify, and fail closed on any failure: tag format; release exists; release is published; release is not a draft; release is not a prerelease; requested tag matches the release tag; checked-out commit matches the tag commit; tag commit is an ancestor of `origin/main`; and the tag version equals the application `package.json` version.
- **FR-022**: The verification MUST be implemented once as a shared, dependency-free script parameterized by application, and MUST fail closed on a missing token, API failure, or any failed assertion.
- **FR-023**: Each deployment MUST check out the exact release tag before building and MUST run `npm ci` and the existing `npm run build` within the application directory, preserving the canonical build steps without skipping, replacing, or reordering them.
- **FR-024**: The frontend deployment MUST use Cloudflare Workers Static Assets deployed with Wrangler from GitHub Actions, build only `frontend/`, configure a single-page-application fallback for unknown routes, inject `VITE_APP_ENV=production`, `VITE_APP_VERSION` from the release tag, and the backend API URL, keep the Worker configuration scoped to the frontend application, and use a non-cancelling concurrency group.
- **FR-025**: The backend deployment MUST target Render, build only `backend/`, and disable auto-deploy from the branch. It MUST trigger the deployment only after release verification passes, using Render's API with the resolved commit SHA when supported. If Render cannot deploy the exact commit, the limitation MUST be surfaced before implementation and the feature MUST NOT claim exact-tag deployment.
- **FR-026**: The Render service MUST use health check `/api/health`, Node.js 22, build command `npm ci && npm run build`, start command `npm start`, and server-side environment variables for `NODE_ENV`, `TMDB_ACCESS_TOKEN`, and the exact frontend origin in `CORS_ALLOWED_ORIGINS`. The backend deployment MUST use a non-cancelling concurrency group.
- **FR-027**: Each application MUST deploy independently: releasing the frontend MUST NOT deploy the backend, and releasing the backend MUST NOT deploy the frontend.
- **FR-028**: A failed deployment MUST leave the previously deployed version serving. Recovery and redeployment of an older published release MUST be documented and MUST NOT rewrite tags or history.
- **FR-029**: Optional smoke checks for the frontend root and backend `/api/health` MUST run when production URLs are configured and MUST be skipped with a notice when they are not.
- **FR-030**: The documentation MUST recommend back-merging `main` into `develop` after each release to keep versions, lockfiles, and changelogs aligned, and MUST state that this is not a release gate.
- **FR-031**: The Render free-tier cold start and in-memory cache reset MUST be documented as accepted operational limitations, and the frontend MUST continue to handle the resulting first-request latency with its existing loading and degraded states.

### Documentation and Ownership

- **FR-032**: ADR 0011 MUST record the two independent release units, component tags, separate Release Pull Requests, merge policy, GitHub App authorization, Cloudflare Workers Static Assets for the frontend, Render for the backend, release-gated deployment, and the exact-tag limitation decision.
- **FR-033**: `docs/release-management.md` MUST document the lifecycle, dry run, first-release checklist, bootstrap cleanup, deployment, verification, recovery, and troubleshooting for both applications.
- **FR-034**: `docs/ci.md`, `README.md`, `AGENTS.md`, `.github/pull_request_template.md`, and the application READMEs MUST be updated where release process or deployment environment is described.
- **FR-035**: Repository changes MUST be clearly separated from owner-only external settings, and the documentation MUST NOT claim that external settings are automated.
- **FR-036**: The external prerequisites MUST at minimum cover: a GitHub App with Contents, Pull Requests, and Issues write access plus `RELEASE_PLEASE_APP_ID` and `RELEASE_PLEASE_APP_PRIVATE_KEY`; required checks; tag rulesets for `frontend-v*` and `backend-v*`; the `main` merge policy; the Actions policy; the Cloudflare Worker name, `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN`, and Workers Builds disabled; the Render service with auto-deploy disabled, `RENDER_API_KEY` and `RENDER_SERVICE_ID` or a deploy hook, environment variables, region, and TMDB token; the exact frontend origin for CORS; and optional production URLs.

### Scope Constraints

- **FR-037**: Application code, content, design, routing, and localization MUST NOT change, and no runtime dependency MUST be added.
- **FR-038**: The implementation MUST NOT create a tag, publish a release, deploy, change hosting, perform the first `develop` → `main` merge, add prerelease channels, add release or hotfix branches, or auto-merge any Pull Request.

### Key Entities

- **Release package**: One independently versioned application (`frontend` or `backend`) with its own manifest entry, package version, changelog, component tag prefix, and Release Pull Request.
- **Release manifest entry**: The per-package version and optional bootstrap `release-as` value that determines the proposed next version.
- **Component tag**: An immutable `frontend-v*` or `backend-v*` reference created only by the authorized release merge.
- **GitHub Release**: The published, non-draft, non-prerelease record that carries the component tag and authorizes deployment.
- **Release Pull Request**: The automation-owned proposal that updates one application's version, lockfile, manifest, and changelog, gated by required checks and human approval.
- **Release label**: The `autorelease: pending` and `autorelease: tagged` markers that track the lifecycle of a Release Pull Request.
- **Deployment run**: One verification-plus-deployment execution for one application and one published release.
- **Verification result**: The pass/fail outcome of the release assertions, including tag, release state, commit identity, ancestry, and version equality.
- **Hosting target**: The Cloudflare Worker with static assets for the frontend or the Render service for the backend.

## Conflicts and Resolutions

- **README develop-only rule vs. automation Release Pull Requests.** `README.md` states that Pull Requests into `main` must originate from `develop`, and `Validate PR Source Branch` currently enforces exactly that. Release Please cannot open its Release Pull Request from `develop` while the release workflow is triggered by `main`. Narrowest resolution: keep the develop-only rule for all human Pull Requests and admit only the two exact automation head branches, only when the base is `main`, the repository is the same, and the author is a bot or the Pull Request has `autorelease: pending`. No other branch gains access to `main`.
- **Branch-name validation vs. release head names.** The current branch-name patterns reject the Release Please head names. Narrowest resolution: add the same two exact names as a narrow exception in branch-name validation rather than widening the accepted prefix grammar.
- **Backend source version vs. bootstrap.** `backend/package.json` is at 0.1.0 while the required bootstrap starts at 0.0.0. Narrowest resolution: normalize the backend application version to 0.0.0 in the same reviewed change that introduces the bootstrap, before the pipeline is enabled.
- **main merge policy is currently implicit.** The repository does not state that `main` must allow merge commits. Narrowest resolution: document the merge policy explicitly in the release documentation and record it in ADR 0011; the repository setting remains an owner-only external prerequisite.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A dry run on `develop` proposes frontend 1.0.0 and backend 1.0.0 with tags `frontend-v1.0.0` and `backend-v1.0.0`, and creates zero branches, Pull Requests, tags, or releases.
- **SC-002**: 100% of Release Pull Requests require a human approval and pass all required checks without bypassing branch protection.
- **SC-003**: Merging each Release Pull Request creates exactly the matching tag and one published, non-prerelease GitHub Release, and updates that application's `package.json`, `package-lock.json`, manifest entry, and `CHANGELOG.md`.
- **SC-004**: A package that still has `release-as` while its component tag exists fails the bootstrap check in 100% of evaluated Pull Requests; the corresponding tagging run produces zero duplicate tags, releases, or deployments.
- **SC-005**: 100% of deployments originate from a published release with the matching component tag and from the exact tagged commit; zero deployments originate from a push, Pull Request, or tag push.
- **SC-006**: Releasing one application results in zero deployments of the other application.
- **SC-007**: The frontend serves direct navigation to a client-side route through the single-page-application fallback, and the backend exposes `/api/health` and accepts only the configured frontend origin.
- **SC-008**: A failed deployment leaves the previously deployed version serving, and an operator completes recovery by redeploying an older published release following the documentation only.
- **SC-009**: The implementation introduces zero tags, releases, deployments, hosting changes, application-code changes, or other production side effects.
- **SC-010**: A maintainer completes a first release, a routine release, bootstrap cleanup, and a recovery using only `docs/release-management.md` and ADR 0011, with no undocumented step.

## Assumptions

- The repository owner can create and install a GitHub App with Contents, Pull Requests, and Issues write access, and can store `RELEASE_PLEASE_APP_ID` and `RELEASE_PLEASE_APP_PRIVATE_KEY` as repository secrets.
- Required checks, tag rulesets for `frontend-v*` and `backend-v*`, the `main` merge policy, the Actions policy, and hosting-account settings are owner-only external configurations. They are documented, not automated.
- A Cloudflare account, Worker name, `CLOUDFLARE_ACCOUNT_ID`, and `CLOUDFLARE_API_TOKEN` are available, and Workers Builds is disabled so the only deployment path is the release-gated workflow.
- A Render service exists with auto-deploy disabled, a region, a TMDB access token, and either `RENDER_API_KEY` plus `RENDER_SERVICE_ID` or a deploy hook. Whether Render can deploy a specific commit SHA is verified during planning; if it cannot, the limitation is recorded in ADR 0011 and the feature does not claim exact-tag deployment.
- Production URLs for optional smoke checks may be unavailable; in that case smoke checks are skipped with a notice and do not block deployment.
- Both applications continue to use Node.js 22 and their existing `lint`, `typecheck`, `test`, and `build` script contract. The canonical deployment build steps are `npm ci` and `npm run build`.
- The first `develop` → `main` integration merge is outside this feature's implementation scope and is performed later by a human.
- Version numbers are independent per application; no relationship between frontend and backend version numbers is implied.
- Application behavior, API contracts, API versioning, and runtime dependencies remain unchanged; this feature changes release, check, deployment, and documentation configuration only.
