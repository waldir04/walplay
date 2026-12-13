# Implementation Plan: Release-Gated Deployment

**Branch**: `feat/015-release-gated-deployment` | **Date**: 2026-12-12 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/015-release-gated-deployment/spec.md`

## Summary

Establish two independent release streams for the two deployable applications. Release Please
runs in manifest mode on `main` with one package per application, component tags
(`frontend-vX.Y.Z`, `backend-vX.Y.Z`), separate Release Pull Requests, and per-package
`release-as: 1.0.0` bootstrap. A human merge of a Release Pull Request is the only authorization
for a tag and published GitHub Release.

Deployment is gated on `release: published` with a shared, dependency-free verification script
that fails closed before any install, build, or hosting call. The frontend deploys the exact tag
to Cloudflare Workers Static Assets with an SPA fallback; the backend triggers Render for the
exact tagged commit. Existing CI jobs and names are preserved; `Validate PR title` and
`Release bootstrap check` are added as additive checks that reuse the existing commitlint grammar
and evaluate the Pull Request revision. ADR 0011 records the resolved hosting topology and the
release decisions.

Implementation changes repository configuration, workflows, tooling scripts, and documentation
only. It creates no tag, release, deployment, hosting change, application-code change, or runtime
dependency.

## Technical Context

**Language/Version**: Node.js 22 LTS (root tooling pinned by a new root `.nvmrc`); GitHub Actions
workflow YAML; dependency-free ESM `.mjs` for release tooling; JSON for Release Please
configuration. No application TypeScript, React, or Express source changes.

**Primary Dependencies**: `googleapis/release-please-action@v4` (Release Please v17 lineage),
`actions/create-github-app-token`, `actions/checkout@v4`, `actions/setup-node@v4`,
`cloudflare/wrangler-action@v3` (Wrangler 4 line, pinned at implementation), Render REST API v1,
and the existing root `@commitlint/cli` plus `@commitlint/config-conventional`. No new runtime
dependency and no new development dependency.

**Storage**: `.release-please-manifest.json` (per-package last-released version), the per-package
`package.json` version, the committed `package-lock.json` versions, and per-package
`CHANGELOG.md`. No database, repository layer, or persistence change.

**Testing**: `node --test` suites for the PR title grammar adapter, bootstrap evaluation, and tag
verification parsing; fixture-based accept/reject tables; existing application suites unchanged.
Manual: workflow YAML review, dry run, and a controlled-repository deployment drill.

**Target Platform**: GitHub Actions on `ubuntu-latest`; Cloudflare Workers Static Assets; Render
Node.js 22 web service whose health check is the existing `GET /api/health`.

**Project Type**: Delivery and release configuration for a two-application web repository
(`frontend/` plus `backend/`).

**Performance Goals**: Release verification completes before dependency installation and adds no
build step to the release workflow; each deployment job keeps its application's canonical build
(`npm ci`, `npm run build`) within the standard job timeouts.

**Constraints**: No runtime dependency; no application code, content, design, routing, or
localization change; deployment only from a published, non-draft, non-prerelease release whose
tag matches the checked-out commit; fail closed on missing token or API failure; non-cancelling
per-application deployment concurrency; all external settings documented, never automated.

**Scale/Scope**: Two release packages; one release workflow; two deployment workflows; one
additive PR-check workflow; three release CLI scripts plus their shared helper modules; ADR 0011 and
release/CI documentation updates.

**Clarifications**: None outstanding. Render exact-commit deployment is supported through the
Trigger Deploy API `commitId` field, and Cloudflare SPA routing is supported through
`assets.not_found_handling: "single-page-application"`. Both are recorded in `research.md`.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Check | Result |
|---|---|---|
| I. Clean Code, SOLID, and Simplicity | One verification script parameterized by application; one commitlint grammar consumed by the local hook and CI; bootstrap logic is a pure function over committed config and local tags. No duplicated release logic per application. | PASS |
| II. Strict TypeScript and Type Safety | No application TypeScript changes. Release tooling is plain ESM because verification runs before `npm ci` and must not depend on the applications' toolchains; it is outside frontend and backend application source. Tests use `node:test` and assert behavior, not implementation. | PASS |
| III. Frontend Architecture (FSD) | Not applicable: no frontend source change. | N/A |
| IV. Frontend Function Syntax | Not applicable: no frontend source change. | N/A |
| V. Backend Architecture | Not applicable: no backend source change; `/api/health` already exists. | N/A |
| VI. React Component Design | Not applicable: no UI change. | N/A |
| VII. Styling and Design Tokens | Not applicable: no UI change. | N/A |
| VIII. Testing, Quality Assurance, Zero-Warning | New tooling logic has `node --test` coverage for grammar parity, bootstrap outcomes, and verification parsing. Existing application `lint`, `typecheck`, `test`, and `build` gates are unchanged and must pass. No warnings may be introduced. | PASS |
| IX. Performance and Resource Efficiency | No runtime or bundle impact. Verification is a short, dependency-free step; the release workflow performs no production build. | PASS |
| X. Scalability, Resilience, Fault Isolation | Verification fails closed before build or hosting; Render deploys with zero downtime and Cloudflare switches assets atomically, so a failed deployment leaves the previous version serving; deployments serialize through a non-cancelling group. | PASS |
| XI. API Contracts and Independent Deployment | Frontend and backend remain independently deployable; no endpoint or contract change; CORS origin is supplied per environment. | PASS |
| XII. Constants and Configuration Management | Tag grammar, component prefixes, and verification assertions live in named modules; workflow values come from repository variables and secrets, not hardcoded origins. | PASS |
| XIII. Security and Data Protection | No secret is committed. The GitHub App private key, Cloudflare token, and Render key live in GitHub secrets; the App token is narrowed to the repository; verification requires a token and never logs it. | PASS |
| XIV. Accessibility | Not applicable: no interface change. | N/A |
| XV. Internationalization | Not applicable: no user-facing string change. | N/A |
| XVI. Documentation and Technical Communication | ADR 0011 records the hosting topology and release decisions; `docs/release-management.md` covers lifecycle, bootstrap, deployment, recovery, and troubleshooting; `docs/ci.md`, READMEs, `AGENTS.md`, and the PR template are updated. | PASS |
| XVII. Automated Quality Gates, Hooks, Commits | Local `commit-msg` and CI `Validate PR title` execute the same commitlint configuration; checks are additive and no bypass or auto-merge is introduced; the merge policy is documented. | PASS |
| XVIII. Frontend Server State and Async UX | Not applicable: no frontend change. Render cold starts and cache resets are documented as accepted limitations handled by existing loading and degraded states. | N/A |
| XIX. Data Integrity and Prisma | Not applicable: no persistence or schema change. | N/A |
| XX. External Integrations and Content Providers | Not applicable: no content-provider change. Cloudflare and Render are hosting targets, and the backend credential handling is unchanged. | N/A |
| XXI. Technology Stack and Dependency Discipline | No runtime or development dependency is added; Release Please and Wrangler are invoked through GitHub Actions, and the existing commitlint stack supplies the grammar. The hosting additions resolve a deferred architectural decision through ADR 0011. | PASS |

No violations; Complexity Tracking is empty. The constitution's deferred entry for hosting,
deployment, and environment topology is now resolved by ADR 0011; no constitutional amendment is
required for this feature, and pruning the deferred list is left as a future documentation
amendment.

**Post-design re-check (after Phase 1)**: All gates remain PASS. The data model and contracts add
no application code, persistence, dependency, UI, or API surface. The workaround-free choices
(`commitId` targeting and SPA asset routing) were verified against upstream documentation during
Phase 0, so no clarification gate remains.

## Project Structure

### Documentation (this feature)

```text
specs/015-release-gated-deployment/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── release-configuration.md
│   ├── release-checks.md
│   ├── release-verification.md
│   ├── workflow-triggers.md
│   └── deployment-targets.md
└── tasks.md              # created by /speckit.tasks
```

### Source Code (repository root)

```text
.github/workflows/
├── ci.yml                              # modified: Release Please branch-name exceptions
├── pr-source-validation.yml            # modified: develop-only rule with the two release heads
├── pr-checks.yml                       # new: Validate PR title + Release bootstrap check
├── release.yml                         # new: Release Please on main
├── frontend-deploy.yml                 # new: release-gated Cloudflare deployment
└── backend-deploy.yml                  # new: release-gated Render deployment

scripts/release/
├── validate-pr-title.mjs               # base-gated title check using the local grammar
├── check-release-bootstrap.mjs         # release-as + existing component tag guard
├── verify-release.mjs                  # shared fail-closed release verification
├── lib/
│   ├── conventional-message.mjs        # single commitlint invocation shared by check and tests
│   └── release-manifest.mjs            # config/manifest loading, tag parsing, assertions
└── __tests__/
    ├── conventional-message.test.mjs
    ├── release-bootstrap.test.mjs
    └── verify-release.test.mjs

release-please-config.json              # new: two manifest packages, component tags
.release-please-manifest.json           # new: frontend/backend at 0.0.0
.nvmrc                                  # new: root tooling Node 22
package.json                            # modified: tooling test script
backend/package.json                    # modified: 0.1.0 -> 0.0.0 bootstrap normalization
backend/package-lock.json               # modified: version normalization only
frontend/wrangler.jsonc                 # new: worker name and SPA asset fallback

docs/
├── release-management.md               # new: lifecycle, bootstrap, deployment, recovery
├── ci.md                               # modified: new checks, workflow, settings
└── adr/0011-release-gated-deployment.md# new: hosting topology and release decisions

README.md                               # modified: release flow, merge policy, docs links
AGENTS.md                               # modified: release/deployment ground rules
frontend/README.md                      # modified: Cloudflare deployment section
backend/README.md                       # modified: Render deployment section
.github/pull_request_template.md        # modified: release-impact line
```

**Structure Decision**: Configuration and tooling live at the repository root because release and
deployment coordinate both applications. Application source trees are untouched. The only
application-directory additions are the Cloudflare Worker configuration in `frontend/` and version
normalization in `backend/` metadata.

## Implementation Approach

1. **Release configuration and bootstrap.** Add the manifest-mode config with `frontend` and
   `backend` packages, explicit components, `-` tag separator, component-in-tag, separate Pull
   Requests, published non-prerelease releases, visible `feat`/`fix`/`perf` changelog sections,
   and hidden `docs`/`style`/`test`/`build`/`ci`/`chore`/`refactor` sections. Normalize
   `backend/package.json` and its lockfile to 0.0.0 and pin both manifest entries at 0.0.0 with
   per-package `release-as: 1.0.0`.
2. **Release workflow.** One workflow on `push` to `main` and `workflow_dispatch`, using a GitHub
   App installation token, running Release Please only; no build, production action, or hosting
   change. Non-cancelling concurrency.
3. **Additive checks.** Add the title check that short-circuits with a notice for non-`develop`
   bases and otherwise lints the title with the same commitlint config as the local hook, plus the
   bootstrap check that reads the Pull Request revision and local tags. Extend branch-name and
   source-branch validation with only the two exact Release Please heads under the bot/label,
   same-repository, base-`main` conditions.
4. **Deployment workflows and verification.** Implement the shared verification script and both
   deployment workflows: checkout the released tag, verify before install, run the canonical
   `npm ci` and `npm run build` in the application directory, then deploy to Cloudflare or trigger
   Render with `commitId`. Add optional smoke checks that skip with a notice when the production
   URL variable is unset.
5. **Documentation and ownership.** Write ADR 0011, the release-management guide, and the CI,
   README, AGENTS, PR-template, and application README updates, keeping owner-only settings
   explicitly separate from repository changes.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

No violations. The table is intentionally empty.
