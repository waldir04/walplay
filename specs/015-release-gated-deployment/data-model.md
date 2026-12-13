# Phase 1 Data Model: Release-Gated Deployment

This feature has no database. The "model" is the set of committed release artifacts and the
states the automation derives from them. It defines the invariants the checks and workflows
enforce.

## Entities

### Release package

One independently versioned application.

| Field | Source | Rules |
|---|---|---|
| `component` | `release-please-config.json` → `packages[path].component` | Exactly `frontend` or `backend`; drives the tag prefix. |
| `path` | Package key in `packages` | Exactly `frontend` or `backend`; the repository root `.` is prohibited. |
| `packageName` | `<path>/package.json` `name` | `walplay-frontend` or `walplay-backend`; never the root package. |
| `currentVersion` | `<path>/package.json` `version` and `package-lock.json` versions | SemVer `MAJOR.MINOR.PATCH`; both files agree. |
| `manifestVersion` | `.release-please-manifest.json` `[path]` | Starts at `0.0.0`; equals the last released version after each release. |
| `releaseAs` | `packages[path].release-as` (fallback: top-level `release-as`) | Optional bootstrap pin; starts at `1.0.0` for both packages; removed after the first release. |
| `tagPrefix` | Derived: `"<component>-v"` | `frontend-v` or `backend-v`. |
| `changelogPath` | Default: `<path>/CHANGELOG.md` | Per package; created by the first release; never shared. |

Invariants:
- Two packages exist and only two.
- The root `package.json` is tooling only: `private: true`, no `version`, not in the manifest.
- Package versions are independent; no equality or lockstep rule exists.
- `release-as` is per package; a shared/top-level bootstrap is prohibited by the spec and must not
  be introduced.

### Release manifest entry

The per-package record that determines the proposed next version.

| Field | Rule |
|---|---|
| Package key | Must match a configured package path. |
| Version | Valid SemVer, no leading `v`, no prerelease or build metadata. |
| Version source order | `release-as` if present, else next version derived from Conventional Commits since the last release. |
| Bootstrap state | `manifestVersion = 0.0.0` and `releaseAs = 1.0.0` until the first merge of each Release PR. |

Proposed-version outcomes:

| Manifest | `release-as` | Component tag exists | Proposed result |
|---|---|---|---|
| `0.0.0` | `1.0.0` | no | `1.0.0` (dry run proposes, writes nothing) |
| `0.0.0` | `1.0.0` | yes | Bootstrap check fails; no tag/release/deployment |
| `1.0.0` | absent | yes | Next version from commits |
| `1.0.0` | `1.0.0` | yes | Bootstrap check fails |

### Component tag

An immutable GitHub tag created only when an authorized Release PR merge runs the release
workflow.

| Field | Rule |
|---|---|
| `name` | `^(frontend|backend)-v(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)$` |
| `commit` | The merge commit of the Release PR on `main`; must be an ancestor of `origin/main`. |
| Mutability | Immutable. Tags are never moved, deleted, or rewritten by this feature or its recovery path. |
| Ownership | Created only by Release Please using the GitHub App token. |

### GitHub Release

| Field | Rule |
|---|---|
| `tagName` | Equals the component tag exactly. |
| `draft` | `false`; `true` must fail verification. |
| `prerelease` | `false`; `true` must fail verification. |
| `publishedAt` | Set (published), not null. |
| Role | The only event and record that authorizes deployment for that application. |

### Release Pull Request

| Field | Rule |
|---|---|
| Head branch | `release-please--branches--main--components--frontend` or `...--backend` only. |
| Base branch | `main`. |
| Repository | Same repository as the base; forks are rejected. |
| Author/label | GitHub App bot author or `autorelease: pending` label. |
| Merge method | Merge commit, by a human, after all required checks pass. |
| Auto-merge | Prohibited. |
| Effect | Merge is the sole authorization for that application's tag and release. |

### Release label

| Label | Applied by | Meaning |
|---|---|---|
| `autorelease: pending` | Release Please when opening/updating the Release PR | Release PR is awaiting review and merge. |
| `autorelease: tagged` | Release Please after the release is created | Release PR lifecycle complete. |

Labels are part of the lifecycle documentation and the narrow branch-validation exception; the
feature adds no label automation of its own.

### Deployment run

One verification-plus-deployment execution for one application and one published release.

| Field | Rule |
|---|---|
| `application` | `frontend` or `backend`; selects the workflow and script parameter. |
| `releaseTag` | Event release tag; must match the application prefix and the tag grammar. |
| `releaseCommit` | Commit resolved from the tag; must equal `HEAD` and be an ancestor of `origin/main`. |
| `verification` | `VerificationResult`; must pass before install, build, or hosting call. |
| `concurrency` | Per-application group, non-cancelling; queued runs deploy in release order. |
| `outcome` | `succeeded`, `failed-before-deploy`, or `failed-after-deploy` (smoke only). |

State transition:

```text
release: published
  -> verification pending
  -> verification failed ----------> terminal: no install/build/deploy; previous version serving
  -> verification passed
  -> install + build
  -> hosting deploy
  -> smoke check (optional)
  -> terminal: succeeded, or failed-after-deploy (hosting outcome reported)
```

### Verification result

The pass/fail outcome of the release assertions.

| Assertion | Failure behavior |
|---|---|
| Tag matches `^(frontend|backend)-vX.Y.Z$` | fail closed |
| Tag prefix matches the workflow's application | fail closed |
| Event is `release` with action `published` and event tag equals the requested tag | fail closed |
| A GitHub token is present | fail closed |
| Release exists for the tag and its tag matches | fail closed on API error or mismatch |
| Release is published (`draft: false`, `prerelease: false`, `published_at` set) | fail closed |
| Checked-out commit equals the tag commit | fail closed |
| Checked-out commit is exactly the tag (`git describe --tags --exact-match`) | fail closed |
| Tag commit is an ancestor of `origin/main` | fail closed |
| Tag version equals `<application>/package.json` version | fail closed |

The result exposes `version` and `commit` to later steps only on success.

### Hosting target

| Field | Frontend | Backend |
|---|---|---|
| Provider | Cloudflare Workers Static Assets | Render web service |
| Deployment unit | `frontend/` build output (`dist/`) | `backend/` repository path at the released commit |
| Exact revision | Released tag checkout | Tag commit SHA passed as `commitId` |
| Routing/health | SPA fallback for unknown navigation routes | `GET /api/health` |
| Previous-version behavior | Previous Worker version remains until the new upload succeeds | Zero-downtime swap; failed build/start keeps the previous instance |
| Required owner setting | Worker name, account ID, API token, Workers Builds disabled | Auto-Deploy `Off`, service ID, API key, Node 22, build/start commands, server env |

## Configuration inventory

### Committed repository files

| File | Purpose |
|---|---|
| `release-please-config.json` | Packages, component tags, changelog sections, bootstrap |
| `.release-please-manifest.json` | Last-released version per package |
| `frontend/wrangler.jsonc` | Worker name and SPA asset behavior |
| `.github/workflows/release.yml` | Release Please on `main` |
| `.github/workflows/frontend-deploy.yml` | Release-gated Cloudflare deployment |
| `.github/workflows/backend-deploy.yml` | Release-gated Render deployment |
| `.github/workflows/pr-checks.yml` | Title and bootstrap checks |
| `scripts/release/*` | Verification, title, bootstrap tooling and tests |

### Owner-only external settings (documented, not committed)

GitHub App ID and private key secrets; required checks; tag rulesets for `frontend-v*` and
`backend-v*`; `main` merge policy (merge commits allowed); Actions policy; Cloudflare Worker and
`CLOUDFLARE_ACCOUNT_ID` / `CLOUDFLARE_API_TOKEN`; Render service with auto-deploy off,
`RENDER_API_KEY` / `RENDER_SERVICE_ID`, build/start/health, Node 22, server environment, CORS
origin, TMDB token; optional `FRONTEND_API_BASE_URL`, `FRONTEND_PRODUCTION_URL`, and
`BACKEND_PRODUCTION_URL` repository variables.

## Validation rules

- Tag grammar and prefix are validated in one shared module and asserted before any side effect.
- Component tags are immutable; recovery redeploys an older published release and never rewrites
  tags or history.
- A release is deployable only when published, non-draft, and non-prerelease.
- The checked-out commit must be the tag commit and an ancestor of `origin/main`.
- The tag version must equal the application package version before install or build.
- A package with `release-as` and an existing component tag fails the bootstrap check for every
  Pull Request revision evaluated.
- No workflow may deploy from a push, Pull Request, or tag push.
