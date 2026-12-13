# Contract: Release Configuration

**Files**: `release-please-config.json`, `.release-please-manifest.json`, per-package
`package.json`, `package-lock.json`, `CHANGELOG.md`

## Configuration schema

```jsonc
{
  "$schema": "https://raw.githubusercontent.com/googleapis/release-please/main/schemas/config.json",
  "release-type": "node",
  "separate-pull-requests": true,
  "include-component-in-tag": true,
  "tag-separator": "-",
  "draft": false,
  "prerelease": false,
  "changelog-sections": [
    { "type": "feat", "section": "Features", "hidden": false },
    { "type": "fix", "section": "Bug Fixes", "hidden": false },
    { "type": "perf", "section": "Performance Improvements", "hidden": false },
    { "type": "docs", "section": "Documentation", "hidden": true },
    { "type": "style", "section": "Styles", "hidden": true },
    { "type": "test", "section": "Tests", "hidden": true },
    { "type": "build", "section": "Build System", "hidden": true },
    { "type": "ci", "section": "Continuous Integration", "hidden": true },
    { "type": "chore", "section": "Miscellaneous Chores", "hidden": true },
    { "type": "refactor", "section": "Code Refactoring", "hidden": true }
  ],
  "packages": {
    "frontend": { "component": "frontend", "release-as": "1.0.0" },
    "backend": { "component": "backend", "release-as": "1.0.0" }
  }
}
```

```json
{
  "frontend": "0.0.0",
  "backend": "0.0.0"
}
```

## Invariants

1. Exactly two packages: `frontend` and `backend`. `.` is never a package and the root
   `package.json` never gains a version.
2. `component` is explicit for both packages so tags are `frontend-v*` and `backend-v*`, never
   `walplay-frontend-v*`.
3. `include-component-in-tag` is `true` and `tag-separator` is `-`.
4. `separate-pull-requests` is `true`: one Release Pull Request per package.
5. Releases are published (`draft: false`, `prerelease: false`), never drafts or prereleases.
6. Changelog visibility is exactly: `feat`, `fix`, `perf` visible; `docs`, `style`, `test`,
   `build`, `ci`, `chore`, `refactor` hidden.
7. Each package keeps `<package>/CHANGELOG.md`; Release Please creates it with the first release.
8. Both manifest entries start at `0.0.0`; each package carries its own `release-as: 1.0.0`.
9. `frontend/package.json` is already `0.0.0`. `backend/package.json` and the two version fields in
   `backend/package-lock.json` (`version` and `packages[""].version`) are normalized to `0.0.0` in
   the reviewed change that introduces the bootstrap, before the pipeline is enabled.
10. After both first releases, a reviewed cleanup change removes `release-as` from both packages
    and changes nothing else in this config. The cleanup Pull Request must pass the bootstrap
    check.
11. No workspace, monorepo tool, linked-versions plugin, or root versioning is introduced.
12. `release-as` is never placed at the top level, because it would couple both packages.

## Release Please output expectations (first release)

| Package | Manifest before | Tag proposed | Files updated by the Release PR |
|---|---|---|---|
| frontend | `0.0.0` | `frontend-v1.0.0` | `frontend/package.json`, `frontend/package-lock.json`, `frontend/CHANGELOG.md`, `.release-please-manifest.json` |
| backend | `0.0.0` | `backend-v1.0.0` | `backend/package.json`, `backend/package-lock.json`, `backend/CHANGELOG.md`, `.release-please-manifest.json` |

A dry run on `develop` proposes both releases and writes no branch, Pull Request, tag, or release.

## Change rule

Any future change to this contract MUST preserve component-prefixed tags, independent versions,
separate Release Pull Requests, and published non-prerelease releases, or it requires a
specification and ADR update.
