---

description: "Task list for Release-Gated Deployment"
---

# Tasks: Release-Gated Deployment

**Input**: Design documents from `/specs/015-release-gated-deployment/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: `node:test` suites are required by FR-013 and `contracts/` for the shared grammar, bootstrap evaluation, and verification parsing. They are included below. Workflow behavior itself is validated through the dry run and controlled drill in `quickstart.md`, not unit tests.

**Organization**: Tasks are grouped by user story so each release stream and each check can be implemented and validated independently.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependency on an incomplete task)
- **[Story]**: User story label (US1–US6); setup, foundational, and polish tasks have no story label
- All paths are repository-relative

## Path Conventions

Single repository, two applications (`frontend/`, `backend/`), root-level delivery tooling:

- Workflows: `.github/workflows/`
- Release tooling: `scripts/release/` and `scripts/release/lib/`
- Tests: `scripts/release/__tests__/`
- Documentation: `docs/`, `docs/adr/`, application READMEs, `AGENTS.md`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Runtime pin and the tooling test entry point

- [X] T001 Add root `.nvmrc` containing `22` so the new release jobs and local tooling share the Node 22 LTS runtime stated in plan.md
- [X] T002 Add `"test:release": "node --test scripts/release/__tests__/"` to the `scripts` block of root `package.json` (private tooling package; no dependency added)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Committed release configuration, shared release tooling, and the release workflow that both P1 stories depend on

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T003 [P] Create `release-please-config.json` with `$schema`, `"release-type": "node"`, `"separate-pull-requests": true`, `"include-component-in-tag": true`, `"tag-separator": "-"`, `"draft": false`, `"prerelease": false`; `packages.frontend = { "component": "frontend", "release-as": "1.0.0" }` and `packages.backend = { "component": "backend", "release-as": "1.0.0" }`; `changelog-sections` with `feat`/`fix`/`perf` `"hidden": false` and `docs`/`style`/`test`/`build`/`ci`/`chore`/`refactor` `"hidden": true`; no `.` package and no top-level `release-as`
- [X] T004 [P] Create `.release-please-manifest.json` with `{"frontend": "0.0.0", "backend": "0.0.0"}`
- [X] T005 Normalize `backend/package.json` `version` from `0.1.0` to `0.0.0`, and in `backend/package-lock.json` set both `version` and `packages[""].version` to `0.0.0` (do not touch dependency versions)
- [X] T006 [P] Implement `scripts/release/lib/release-manifest.mjs` (dependency-free ESM): load and validate `release-please-config.json` and `.release-please-manifest.json`; export the tag grammar `^(frontend|backend)-v(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)$`; helpers for component/`tagPrefix` (`"<component>-v"`), app↔prefix match, version extraction, version equality against `<app>/package.json`, effective `release-as` resolution (package value, then top-level fallback), and error formatting that never prints secrets
- [X] T007 [P] Implement `scripts/release/lib/conventional-message.mjs`: one exported function that writes a message to a temporary file and invokes the root commitlint CLI (`@commitlint/config-conventional` via `commitlint.config.js`) with inherited `stdio`, returning the exit status. No regex, type list, or second rule set
- [X] T008 [P] Write `scripts/release/__tests__/verify-release.test.mjs` covering tag grammar acceptance/rejection (both components, leading-zero and malformed versions), app/prefix mismatch, version equality, and rejection of draft/prerelease/missing `published_at` release records
- [X] T009 Implement `scripts/release/verify-release.mjs` per `contracts/release-verification.md`: `--app <frontend|backend>` and `--event-tag`; ordered fail-closed assertions 1–13 (tag grammar, prefix/app, event tag, `GITHUB_EVENT_NAME`, `GH_TOKEN`/`GITHUB_REPOSITORY`, GitHub releases-by-tag API, release state, tag commit resolution, `HEAD == tag`, `git describe --tags --exact-match`, ancestry of `origin/main`, package version equality); write `version` and `commit` to `GITHUB_OUTPUT` only on success and exit 1 otherwise
- [X] T010 [P] Create `.github/workflows/release.yml`: triggers `push` to `main` and `workflow_dispatch` only; `permissions: contents: read`; concurrency group `release-please` with `cancel-in-progress: false`; create an App installation token from `RELEASE_PLEASE_APP_ID` / `RELEASE_PLEASE_APP_PRIVATE_KEY`; run `googleapis/release-please-action@v4` with `target-branch: main`, `config-file: release-please-config.json`, `manifest-file: .release-please-manifest.json`; no build, deploy, or hosting step
- [X] T011 [P] Add the narrow release-head exception to the `Branch name validation` job in `.github/workflows/ci.yml`, accepting only `release-please--branches--main--components--frontend` and `...--backend`, with base `main`, same-repository head, and bot author or `autorelease: pending`; keep `Frontend checks` and `Backend checks` untouched
- [X] T012 [P] Add the same narrow exception to `.github/workflows/pr-source-validation.yml`, preserving the `develop`-only rule and `Validate PR Source Branch` on `main`; no other head branch may pass

**Checkpoint**: Release configuration, verification tooling, and the release workflow exist. Deployment and check stories can now proceed.

---

## Phase 3: User Story 1 - Release the frontend independently (Priority: P1) 🎯 MVP

**Goal**: A human-merged frontend Release PR creates `frontend-vX.Y.Z` and deploys only `frontend/` to Cloudflare Workers Static Assets from the exact tag.

**Independent Test**: On a controlled branch, confirm a frontend Release PR passes all required checks, creates exactly one component tag and one published non-prerelease Release on merge, and triggers only the frontend deployment.

- [X] T013 [P] [US1] Create `frontend/wrangler.jsonc` with `"name": "walplay-frontend"`, `"compatibility_date": "2026-12-12"`, and `"assets": { "directory": "./dist", "not_found_handling": "single-page-application" }`; reference only `./dist`
- [X] T014 [US1] Create `.github/workflows/frontend-deploy.yml` shell: trigger `release: published` only; job-level guard for the `frontend-v` prefix; concurrency `frontend-deploy` with `cancel-in-progress: false`; `permissions: contents: read`; `actions/checkout@v4` on `${{ github.event.release.tag_name }}` with `fetch-depth: 0` and `persist-credentials: false`; `actions/setup-node@v4` from the app `.nvmrc`; explicit `git fetch origin main`; run `node scripts/release/verify-release.mjs --app frontend --event-tag "${{ github.event.release.tag_name }}"` with `GH_TOKEN` before any install
- [X] T015 [US1] Extend `.github/workflows/frontend-deploy.yml` with the deployment steps: fail the job when `FRONTEND_API_BASE_URL` is unset; run `npm ci` and `npm run build` in `frontend/` with `VITE_APP_ENV=production`, `VITE_APP_VERSION` from the verified version output, and `VITE_API_BASE_URL`; deploy with `cloudflare/wrangler-action@v3` (`workingDirectory: frontend`, `command: deploy`, pinned Wrangler 4 version, `apiToken`/`accountId` from secrets); add the optional smoke check on `FRONTEND_PRODUCTION_URL` that prints a notice and succeeds when unset

**Checkpoint**: The frontend stream is independently releasable and deployable; the backend is untouched.

---

## Phase 4: User Story 2 - Release the backend independently (Priority: P1)

**Goal**: A human-merged backend Release PR creates `backend-vX.Y.Z` and triggers Render for the exact released commit, without deploying the frontend.

**Independent Test**: Release only the backend on a controlled branch and confirm exactly one backend tag/release, only the backend deployment runs, and the deployed revision matches the released tag.

- [X] T016 [US2] Create `.github/workflows/backend-deploy.yml` shell: trigger `release: published` only; job-level guard for the `backend-v` prefix; concurrency `backend-deploy` with `cancel-in-progress: false`; `permissions: contents: read`; checkout of `${{ github.event.release.tag_name }}` with `fetch-depth: 0` and `persist-credentials: false`; `actions/setup-node@v4` from the app `.nvmrc`; `git fetch origin main`; run `node scripts/release/verify-release.mjs --app backend --event-tag "${{ github.event.release.tag_name }}"` with `GH_TOKEN` before any install
- [X] T017 [US2] Extend `.github/workflows/backend-deploy.yml` with the deployment steps: `npm ci` and `npm run build` in `backend/`; fail closed when `RENDER_API_KEY` or `RENDER_SERVICE_ID` is missing; `POST https://api.render.com/v1/services/${RENDER_SERVICE_ID}/deploys` with `Authorization: Bearer ${RENDER_API_KEY}` and body `{"commitId": "<verified commit>"}`; add the optional smoke check on `BACKEND_PRODUCTION_URL` + `/api/health` that prints a notice and succeeds when unset

**Checkpoint**: Both release streams work independently and never deploy the other application.

---

## Phase 5: User Story 3 - Trust the release history from topic Pull Requests (Priority: P2)

**Goal**: The required `Validate PR title` check enforces the same Conventional Commit grammar as the local hook on `develop` and passes with a notice on other bases.

**Independent Test**: Run the title check against valid and invalid titles, including `!`, `BREAKING CHANGE:`, and `BREAKING-CHANGE:`, and compare verdicts with `npx commitlint` / `.husky/commit-msg`.

- [X] T018 [P] [US3] Write `scripts/release/__tests__/conventional-message.test.mjs` fixtures through the shared invocation path: valid headers, invalid headers, `feat(api)!: ...`, and full messages with `BREAKING CHANGE:` and `BREAKING-CHANGE:` footers
- [X] T019 [US3] Implement `scripts/release/validate-pr-title.mjs`: read `BASE_REF` and `PR_TITLE`; when `BASE_REF` is not `develop`, print a notice and exit 0; otherwise lint the title through `scripts/release/lib/conventional-message.mjs`, surface commitlint diagnostics, and exit with its status (never mutate the PR)
- [X] T020 [US3] Create `.github/workflows/pr-checks.yml` with the `Validate PR title` job: `pull_request` on all bases with types `opened`, `edited`, `synchronize`, `reopened`; `permissions: contents: read` and `pull-requests: read`; concurrency `pr-checks-${{ github.event.pull_request.number }}` with `cancel-in-progress: true`; checkout, `npm ci` at the root, then run the script with `BASE_REF` and `PR_TITLE` from the event

**Checkpoint**: Title grammar is enforced where it matters and provably matches the local hook.

---

## Phase 6: User Story 4 - Bootstrap the first release safely (Priority: P2)

**Goal**: Both streams pin 1.0.0 via per-package `release-as`, and the required `Release bootstrap check` fails any Pull Request that would duplicate a component tag.

**Independent Test**: Dry-run on `develop` proposes `frontend-v1.0.0` and `backend-v1.0.0` with no writes; a simulated leftover `release-as` with an existing tag fails the check, and the cleanup change passes.

- [X] T021 [P] [US4] Write `scripts/release/__tests__/release-bootstrap.test.mjs` covering: no pin/no tag, pin/no tag, pin/tag (fails), no pin/tag, top-level fallback, missing package entry, and malformed/missing config or manifest, asserting evaluated outcomes only
- [X] T022 [US4] Implement `scripts/release/check-release-bootstrap.mjs`: resolve each package's effective `release-as`, pass when absent/empty, otherwise run `git tag --list "<component>-v*"` and fail naming the package, the pin, and one existing tag when any match exists; dependency-free, read-only, and exit 0 only when every package passes
- [X] T023 [US4] Add the `Release bootstrap check` job to `.github/workflows/pr-checks.yml` (same workflow, secondary job): checkout `github.event.pull_request.head.sha` with `fetch-depth: 0` and tags fetched, then run `node scripts/release/check-release-bootstrap.mjs`; create no tag, release, branch, or repository change

**Checkpoint**: Bootstrap failure is caught on the Pull Request, and the cleanup change itself passes.

---

## Phase 7: User Story 5 - Recover from a failed or regressed deployment (Priority: P3)

**Goal**: A failed deployment leaves the previous version serving, and an operator can redeploy an older published release using documentation alone.

**Independent Test**: In a non-production drill, force a deployment failure and confirm the prior version stays active; then redeploy an older published release using only the documented procedure.

- [X] T024 [US5] Create `docs/release-management.md` with the failure/recovery sections: previous-version behavior for Cloudflare and Render, redeploying an older published release by re-running that release's deployment workflow run (`gh run list` / "Re-run jobs") without new tags, immutable tags and no history rewrite, what not to do (no tag move/delete, no bypass, no auto-merge), optional smoke-check troubleshooting, the pinned release-please dry-run command, and the accepted Render free-tier cold-start and in-memory cache reset limitations handled by existing frontend loading/degraded states

**Checkpoint**: Failure is safe and recovery is repeatable without rewriting release history.

---

## Phase 8: User Story 6 - Operate both release streams from documentation (Priority: P3)

**Goal**: A maintainer who did not design the pipeline can perform first release, routine release, dry run, bootstrap cleanup, verification, and recovery from the docs, with owner-only settings separated.

**Independent Test**: Execute a scripted release walkthrough using only `docs/release-management.md` and ADR 0011 and record every step that needed undocumented knowledge.

- [X] T025 [US6] Extend `docs/release-management.md` with lifecycle, dry run, first-release checklist, bootstrap cleanup, version/tag verification, troubleshooting, and the back-merge `main` → `develop` recommendation (explicitly not a gate); add an owner-only external settings checklist separate from repository changes covering GitHub App + `RELEASE_PLEASE_APP_ID`/`RELEASE_PLEASE_APP_PRIVATE_KEY`, required checks, `frontend-v*`/`backend-v*` tag rulesets, `main` merge policy, Actions policy, Cloudflare Worker/tokens and Workers Builds disabled, Render auto-deploy off + `RENDER_API_KEY`/`RENDER_SERVICE_ID` + env + CORS origin + TMDB token, and optional `FRONTEND_API_BASE_URL`/`FRONTEND_PRODUCTION_URL`/`BACKEND_PRODUCTION_URL`
- [X] T026 [US6] Write `docs/adr/0011-release-gated-deployment.md` recording the resolved hosting/deployment topology: two independent release units, component tags, separate Release PRs, merge policy, GitHub App authorization, Cloudflare Workers Static Assets for the frontend, Render for the backend, release-gated deployment, and the Render `commitId` exact-commit limitation
- [X] T027 [US6] Update `docs/ci.md` with the new workflows, `Validate PR title` and `Release bootstrap check`, the required-check mapping per base branch, and the narrow release-head exception (owner-only settings referenced, not automated)
- [X] T028 [P] [US6] Update `README.md` with the release flow, merge policy, and links to `docs/release-management.md` and ADR 0011
- [X] T029 [P] [US6] Update `AGENTS.md` with the release/deployment ground rules (no tag/release/deploy by agents, human merge authorization, fail-closed verification)
- [X] T030 [P] [US6] Update `frontend/README.md` with the Cloudflare Workers Static Assets deployment section and required build-time variables
- [X] T031 [P] [US6] Update `backend/README.md` with the Render service requirements and release-triggered deployment section
- [X] T032 [P] [US6] Update `.github/pull_request_template.md` with the release-impact line (which application/version is affected, or none)

**Checkpoint**: The pipeline is operationally complete from documentation alone.

---

## Phase 9: Polish & Cross-Cutting Concerns

**Purpose**: Verification that the feature is complete with zero production side effects

- [X] T033 [P] Run `npm ci && npm run test:release` and the quickstart §1 configuration check; confirm `backend,frontend`, `0.0.0 0.0.0`, and that `backend/package.json` plus both `backend/package-lock.json` version fields are `0.0.0`
- [X] T034 [P] Run the canonical application gates unchanged: `npm ci && npm run lint && npm run typecheck && npm run test && npm run build` in both `frontend/` and `backend/`
- [X] T035 [P] Review every workflow against `contracts/workflow-triggers.md` and `contracts/release-checks.md`: no push/PR/tag-push deployment trigger, no auto-merge, no approval, no settings edit, `cancel-in-progress: false` on release/deploy groups, permissions read-only
- [ ] T036 Run the quickstart §5 dry run on `develop` (read token) and confirm `frontend-v1.0.0` / `backend-v1.0.0` are proposed with zero branches, PRs, tags, or releases; pin and record the release-please major line in `docs/release-management.md`
  - Partial: Release Please 17.x is pinned and recorded in `docs/release-management.md` (17.12.0 resolved locally). The dry run itself was not executed because this environment provides no GitHub token; run it once a read-capable token is available.
- [X] T037 Confirm zero production side effects: `git ls-remote --tags origin 'frontend-v*' 'backend-v*'` is empty and no release PR or deployment was created

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies
- **Foundational (Phase 2)**: Depends on Setup; BLOCKS all user stories
- **US1 (Phase 3)** and **US2 (Phase 4)**: Depend on Foundational; independent of each other
- **US3 (Phase 5)**: Depends on Foundational (`lib/conventional-message.mjs`); independent of US1/US2
- **US4 (Phase 6)**: Depends on Foundational (`lib/release-manifest.mjs`) and on T020 (same workflow file)
- **US5 (Phase 7)**: Depends on US1 + US2 (documents their behavior)
- **US6 (Phase 8)**: Depends on US5 (extends the same guide) and on all implemented workflows
- **Polish (Phase 9)**: Depends on all desired stories

### Within Each Story

- Tests fail before implementation (T008 → T009; T018 → T019; T021 → T022)
- Shared helpers before consumers (T006/T007 → T008/T009, T018/T019, T021/T022)
- Workflow skeleton and verify step before deploy steps in the same file

### Parallel Opportunities

- Phase 1: T001, T002
- Phase 2: T003, T004, T005, T006, T007, T008, T010, T011, T012 (T009 after T006 + T008)
- After Phase 2: US1 (T013–T015), US2 (T016–T017), US3 (T018–T020), and US4's T021–T022 can proceed in parallel; T023 waits for T020
- Phase 8 docs updates T028–T032 are independent files

---

## Parallel Example: User Story 1

```bash
# Launch the independent frontend artifact alongside the workflow skeleton:
Task: "Create frontend/wrangler.jsonc with SPA asset fallback"
Task: "Create .github/workflows/frontend-deploy.yml shell + verification"

# Then sequentially in the same file:
Task: "Create .github/workflows/frontend-deploy.yml shell + verification"
Task: "Extend .github/workflows/frontend-deploy.yml with build, Cloudflare deploy, smoke check"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (release config, tooling, release workflow, branch exceptions)
3. Complete Phase 3: US1 (Cloudflare frontend deployment)
4. **STOP and VALIDATE**: dry run + workflow review; confirm no tags, releases, or deployments created
5. Demo/deliver the frontend release stream

### Incremental Delivery

1. Setup + Foundational → shared release engine ready
2. US1 → frontend release + deploy (MVP)
3. US2 → backend release + Render deploy
4. US3 → title check parity
5. US4 → safe 1.0.0 bootstrap and cleanup gate
6. US5 → recovery procedure
7. US6 → operator documentation and ADR 0011

---

## Notes

- No task creates a tag, publishes a release, deploys, or changes hosting (FR-038, SC-009)
- No runtime or development dependency is added; release tooling is dependency-free ESM using `node:test`
- Application source under `frontend/src` and `backend/src` is never modified
- Stop at any checkpoint to validate a story independently
