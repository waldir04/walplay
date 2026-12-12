# Contract: Pull Request Release Checks

Two additive required-check candidates run for every Pull Request. Existing job names
(`Frontend checks`, `Backend checks`, `Branch name validation`) are unchanged.

## 1. `Validate PR title`

**Trigger**: `pull_request` on all base branches; job eligible as a required check on `develop`
and `main`.

**Inputs**:
- `github.event.pull_request.title`
- `github.event.pull_request.base.ref`

**Behavior**:

| Base branch | Result | Output |
|---|---|---|
| `develop` | Run the commitlint grammar on the title | Success when the title is a valid Conventional Commit header; failure otherwise |
| any other branch | Success | Notice: the check does not apply to this base branch |

**Grammar**: the root `commitlint.config.js` (`@commitlint/config-conventional`), invoked through
`scripts/release/validate-pr-title.mjs`. This is the same configuration the local
`.husky/commit-msg` hook uses. The grammar accepts `!` breaking headers and messages with
`BREAKING CHANGE:` or `BREAKING-CHANGE:` footers exactly as the local hook does. No second regex,
type list, or rule set is allowed.

**Failure output**: the commitlint diagnostics for the title. The job fails; it does not
auto-merge, edit, or bypass anything.

**Tests**: `scripts/release/__tests__/conventional-message.test.mjs` covers valid headers, invalid
headers, breaking `!` headers, and full messages with both breaking-footer spellings through the
same invocation path. The test suite runs in the same job and locally via `npm run test:release`.

## 2. `Release bootstrap check`

**Trigger**: `pull_request` on all base branches; job eligible as a required check on `develop`
and `main`.

**Inputs**:
- Checkout of `github.event.pull_request.head.sha`, full history and tags.
- `release-please-config.json` and `.release-please-manifest.json` at that revision.

**Behavior** (pure evaluation over committed config and local tags):

For each configured package:
1. Resolve the component and the effective `release-as` (package value, then top-level fallback).
2. If the effective `release-as` is absent or empty, the package passes.
3. If it is set, list local tags matching `"<component>-v*"`.
4. Zero matching tags: the package passes.
5. One or more matching tags: the package fails with an error naming the package, the pin, and an
   example existing tag.

The job succeeds only when every package passes. It never creates a tag, release, branch,
deployment, or repository change.

**Revision rule**: The check evaluates the Pull Request revision, so the cleanup change that
removes `release-as` passes even though older component tags exist.

**Tests**: `scripts/release/__tests__/release-bootstrap.test.mjs` covers no pin/no tag, pin/no
tag, pin/tag, no pin/tag, top-level fallback, missing config entry, and malformed/missing files.

## 3. Narrow branch exceptions

`Branch name validation` and `Validate PR Source Branch` accept the two Release Please heads only
when all of the following hold:

- Event is `pull_request`.
- Head branch is exactly `release-please--branches--main--components--frontend` or
  `release-please--branches--main--components--backend`.
- Base branch is `main`.
- Head repository equals the base repository (same-repository Pull Request).
- Author is a bot (`user.type == "Bot"` or login ending in `[bot]`) **or** the Pull Request
  carries the `autorelease: pending` label.

Every other Pull Request to `main` remains rejected by both checks. A human `develop` → `main`
Pull Request remains the only normal integration path. The exception never applies to push
events.

## 4. Required-check mapping

| Check | `develop` | `main` |
|---|---|---|
| `Frontend checks` | required | required |
| `Backend checks` | required | required |
| `Branch name validation` | required | required |
| `Validate PR title` | required | required |
| `Release bootstrap check` | required | required |
| `Validate PR Source Branch` | not run | required |

Branch protection, tag rulesets, and repository settings are owner-only external configuration.
These workflows do not configure or bypass them.
