# Implementation Plan: Home Discovery Hierarchy

**Branch**: `feat/012-home-discovery-hierarchy` | **Date**: 2026-12-06 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/012-home-discovery-hierarchy/spec.md`

## Summary

Recompose Home so that, when recommendations are enabled, the compact page header is followed
immediately by one labelled "Popular now" region. The standalone "Start browsing" card is removed
from that path; the region's header carries the Movies / TV shows scope control, a circular
information control that opens the complete existing explanation in the shared modal, and (in ready
and stale states) a compact link to the active scope's popular category. A compact "Browse the
catalog" link sits below the grid in ready, stale, and loading states. Empty and error states keep
their existing actions without a duplicated lower link. When recommendations are disabled, the
region renders nothing and the existing full "Start browsing" card remains.

This is a presentation-only change. The recommendation capability, configured flag, provider, data,
query, request, storage, state model, copy, attribution, truthfulness rules, 12-card cap, and
English/Spanish parity are unchanged. The feature supersedes only the Home composition/order and
explanation mechanism clauses recorded in the specification's Supersession Record.

Technical approach, in short:

- Make `pages/home` the composition authority: it reads the validated `recommendationsEnabled`
  flag once and renders either the recommendation region or the existing "Start browsing" entry.
- Turn `widgets/recommendation-area` into the single region composition: one `h2` (visible "Popular
  now", accessible name including the media type), the scope control and information control in
  the section header, the existing state body, and the state-dependent catalog links.
- Replace the native `<details>` explanation with a circular `CircleIconControl` trigger that opens
  the existing shared `Dialog` primitive (the same disclosure/dialog pattern used by the detail
  pages) through a small widget-local wrapper. The complete existing explanation copy moves into
  the dialog, rendered from the same translation keys.
- Keep `deriveRecommendationAreaView`, the query, the exclusions, the state copy, the skeleton,
  the announcements, the retry behavior, and `ProviderAttribution` unchanged in behavior.
- Add only the translation keys required by the new controls and links; remove the obsolete
  "Discover" area heading/description keys.
- Update the existing Home and recommendation-area suites to assert the new hierarchy, and add
  focused coverage for modal focus management, state-dependent link visibility, disabled
  composition, and localization.

## Technical Context

**Language/Version**: TypeScript 5.9 strict in the frontend (`strict`, `noUncheckedIndexedAccess`,
`noImplicitOverride`, `noFallthroughCasesInSwitch`, `noUnusedLocals`, `noUnusedParameters`,
`verbatimModuleSyntax`). No backend change.

**Primary Dependencies**: Existing only — React 19, Vite 7, React Router 7, Tailwind CSS 4 via
`@tailwindcss/vite`, TanStack Query 5, Zod 4, i18next and react-i18next. Reused shared primitives:
`Dialog`, `CircleIconControl`, `InfoIcon`, `Link`, `Button`, `LiveRegion`, `Skeleton`, and
`ProviderAttribution`. No new runtime or development dependency.

**Storage**: N/A. No server or local persistence is added. The media scope remains transient
component state; the open/closed explanation state is transient component state.

**Testing**: Existing Vitest, React Testing Library, jest-dom, and vitest-axe stack, colocated with
the subject. The `test` script runs Vitest with the repository coverage thresholds (80% global).
jsdom proves structure, names, classes, focus, dialogs, localization, and interactions; manual
browser checks prove real inertness, scroll containment, hit areas, and zoom behavior because the
repository has no browser-test harness.

**Target Platform**: Evergreen desktop and mobile browsers for the React single-page application.
Affected route: `/` (Home). Node.js LTS only for running the frontend quality gates.

**Project Type**: Web application with independently deployable `frontend/` and `backend/`
applications. This feature is frontend-only.

**Performance Goals**: No new network request, provider call, route, image source, or dependency.
The recommendation query, cache behavior, and card count are unchanged. The modal is portal-rendered
only while open. No scroll listener, timer, or observer is added.

**Constraints**: Preserve FSD layers and public slice APIs; strict typing with no `any`; semantic
tokens only; visible `focus-visible`; reduced-motion behavior; English/Spanish parity; the existing
loading, ready, stale, empty, error, and retry states; provider attribution; the provider-popularity
basis label; the 12-card cap; saved-title exclusion; and the `recommendationsEnabled` flag. No new
route, filter, storage, backend behavior, or provider destination. Supported widths: 360, 768, 1024,
and 1440 CSS px plus 200% zoom without page-level horizontal scrolling.

**Scale/Scope**: One Home route, one recommendation widget, one conditional catalog entry, one
explanation dialog, a small i18n delta, and updates to the existing Home/recommendation-area test
suites. No new entity, endpoint, provider, or persistence mechanism.

**Unknowns**: None. The shared `Dialog` already implements the required modal behavior (accessible
name/description, focus entry/containment/restoration, Escape, scroll lock, inert background), and it
is the approved pattern recorded in ADR-0009.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-checked after Phase 1 design.*

| Principle | Gate | Status |
|---|---|---|
| I. Clean Code, SOLID, Simplicity | Focused responsibilities, no speculative abstraction | PASS — the page owns composition, the widget owns its region, and the dialog is a thin wrapper over the existing shared primitive; no new abstraction beyond what the call sites need |
| II. Strict TypeScript | Strict flags, no `any`, validated boundaries, literal unions | PASS — the visibility/state model is a discriminated union derived from the existing `RecommendationSectionState`; no new runtime boundary; no assertion introduced |
| III. Feature-Sliced Design | Downward imports, public slice APIs, no cross-slice internals | PASS — `pages/home` composes `widgets/recommendation-area`; the widget imports `shared/ui`, `shared/config`, and `entities/catalog`; it does not import `widgets/title-detail` |
| IV. Arrow Function Syntax | Arrow functions in frontend application code | PASS — all new and changed frontend code uses arrows; ESLint remains authoritative |
| V. Backend Architecture | Routes → controllers → services → provider adapters | N/A — no backend change |
| VI. React Component Design | Small typed components, logic in hooks, discriminated variants | PASS — composition stays in the page and widget; the modal trigger/state is local; presentational components stay presentational |
| VII. Styling & Tokens | Tailwind 4 only, `@theme` tokens, async states, reduced motion | PASS — only existing semantic tokens and the type/radius/spacing scales; `border-strong` on interactive boundaries; 150 ms transitions with reduced-motion fallback; no raw hex or framework palette classes |
| VIII. Testing & Zero Warnings | Vitest/RTL/axe, observable behavior, all async states, coverage, zero unexpected warnings | PASS — existing suites are updated to the new hierarchy and extended for modal, link visibility, disabled composition, and localization; assertions are strengthened, not weakened; no new warning source |
| IX. Performance | No unnecessary rendering, requests, or media | PASS — same query and request count; no new data fetching; portal only when open; no observer or scroll work |
| X. Resilience | Fault isolation, truthful states, progressive degradation | PASS — every existing loading/ready/stale/empty/error/retry state and announcement is preserved; the dialog does not replace state actions |
| XI. API Contracts | Zod source of truth, single error envelope, statuses | N/A — no API change |
| XII. Constants & Configuration | Named constants, typed config, no magic values | PASS — the existing flag and `categoryPath` helper are reused; no new environment value or magic route |
| XIII. Security | No secrets, validated input, no XSS | PASS — no new external input, storage, or HTML injection; existing local data handling is unchanged |
| XIV. Accessibility | WCAG 2.2 AA, keyboard, focus, live regions, targets, reduced motion | PASS — one named region, one `h2` with an accessible name including the media type, named modal with description, focus entry/containment/restoration, Escape, inert background, contained scrolling, 44×44 icon control, logical focus order, visible focus, no color-only state |
| XV. Internationalization | i18next only, externalized copy, English/Spanish parity | PASS — all new labels, link text, dialog description, and close label are externalized in both locales; the complete explanation copy is retained from the existing keys |
| XVI. Documentation | English docs, durable decisions, contracts current | PASS — this plan, `research.md`, `data-model.md`, two contracts, and `quickstart.md`; the modal decision references existing ADR-0009 and adds no new architecture |
| XVII. Quality Gates | Same `lint`/`typecheck`/`test`/`build` contract | PASS — no script, hook, or CI change; this plan creates no commit |
| XVIII. Server State | TanStack Query exclusive, key factory, deliberate cache behavior | PASS — no query key, query, mutation, cache, or fetch behavior changes; all new state is local UI state |
| XIX. Prisma Persistence | Prisma/PostgreSQL official persistence | N/A — no persistence change |
| XX. External Providers | Isolated adapters, validated input, no new provider | PASS — no request, endpoint, asset, or provider is added; TMDB attribution is preserved unchanged |
| XXI. Stack Governance | Approved stack only, dependencies justified | PASS — zero dependency changes; existing React, Tailwind, Zod, i18next, native DOM, and inline SVG cover every requirement |
| Visual Identity / Design System | Walday Dark UI tokens, type scale, radii, spacing, focus, responsive, reduced motion | PASS — existing `canvas`, `surface`, `surface-raised`, `border`, `border-strong`, `text`, `text-muted`, `primary`, and `focus` tokens; existing heading/body/caption scale; no new hue, pure black, decorative motion, or hover-only action |

**Post-design re-evaluation**: PASS. Phase 1 adds no technology, dependency, endpoint, provider
field, persistence, route, or shared-shell change. The modal is a composition of the existing shared
`Dialog` and `CircleIconControl` primitives, consistent with ADR-0009. The only contract surface is
the Home discovery composition and its i18n keys. The supersessions are recorded in the plan and the
specification, and Features 001, 002, and 009 are not rewritten.

## Recorded Specification Supersessions

The specification's Supersession Record is approved and carried into planning. Planning records each
row so earlier specifications are not silently treated as still in force:

| Source | Clause | Planning record |
|---|---|---|
| 009 `contracts/area.md` | Composition rules | Superseded for Home while recommendations are enabled: compact header, then one region with one "Popular now" `h2`, scope control in the section header, information control, no `h3`. |
| 009 `contracts/area.md` | Area accessibility contract | Superseded only for the explanation mechanism and header composition. The complete explanation remains permanently reachable through the circular information control and modal; all other accessibility guarantees remain. |
| 009 `contracts/area.md` | Media scope contract | Not superseded. Only placement moves into the section header. |
| 009 T018 | Explanation component | Superseded by FR-012 through FR-019. The complete existing copy is retained inside the dialog. |
| 009 T022 | Home composition | Superseded by FR-003 and FR-004. The area renders immediately after the page header and the standalone card above it is omitted while the capability is enabled. |
| 002 T056, 002 FR-074, 001 Home contract | Standalone working catalog entry on Home | Superseded only as to the placement and visibility of the standalone card while recommendations are enabled. The working catalog entry remains through the header popular-category link, the lower catalog link, and the state actions. |
| 009 FR-060, FR-127 | Persistently reachable full explanation | Not superseded. The information control and dialog are present and operable in every state; only the permanently visible disclosure mechanism is replaced. |

## Project Structure

### Documentation (this feature)

```text
specs/012-home-discovery-hierarchy/
├── plan.md              # This file
├── research.md          # Phase 0 decisions and rejected alternatives
├── data-model.md        # Phase 1 UI composition and visibility model
├── quickstart.md        # Phase 1 validation guide
├── contracts/
│   ├── home-discovery-contract.md
│   └── i18n-resources.md
└── tasks.md             # Phase 2 output (/speckit.tasks — not created here)
```

### Source Code (repository root)

```text
frontend/
├── src/
│   ├── pages/home/
│   │   └── ui/
│   │       ├── HomePage.tsx                    # Flag-driven composition; compact header
│   │       ├── HomePage.test.tsx               # Disabled composition / header
│   │       ├── HomePage.emptyState.test.tsx    # Disabled catalog entry
│   │       └── HomePage.recommendations.test.tsx # Enabled composition and ordering
│   ├── widgets/recommendation-area/
│   │   ├── ui/
│   │   │   ├── RecommendationArea.tsx          # One region, header, links, modal owner
│   │   │   ├── RecommendationExplanation.tsx   # Circular trigger + dialog wrapper
│   │   │   ├── RecommendationMediaScope.tsx    # Existing control, unchanged behavior
│   │   │   ├── RecommendationSection.tsx       # Body without its own h3/section
│   │   │   ├── RecommendationSkeleton.tsx      # Existing skeleton, unchanged
│   │   │   └── *.test.tsx                      # Updated to the new hierarchy
│   │   ├── model/
│   │   │   └── constants.ts                    # No behavior change; optional view helper types
│   │   └── index.ts                            # Public exports unchanged or trimmed
│   └── shared/
│       ├── i18n/
│       │   ├── resources/en.json               # New link/dialog keys; remove obsolete area keys
│       │   ├── resources/es.json               # Spanish parity
│       │   └── recommendationResources.test.ts # Parity/truthfulness assertions
│       └── ui/                                 # Reused, not modified: Dialog, CircleIconControl,
│                                               # InfoIcon, Link, Button, LiveRegion, Skeleton
└── src/test/                                   # Shared render helpers and fixtures
```

**Structure Decision**: The existing web-application layout is retained. `pages/home` remains the
route orchestrator; `widgets/recommendation-area` remains the only owner of recommendation
presentation; reusable controls, the dialog, and configuration stay in `shared`. No new slice,
layer, route, entity, or backend module is introduced. `widgets/title-detail` is not imported from
the recommendation widget, preserving the same-layer import rule.

## Complexity Tracking

> No constitutional violations. No exceptions are required.

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| None | — | — |
