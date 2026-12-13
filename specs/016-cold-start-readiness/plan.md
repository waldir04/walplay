# Implementation Plan: Cold-Start Readiness Experience

**Branch**: `feat/016-cold-start-readiness` | **Date**: 2026-12-13 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/016-cold-start-readiness/spec.md`

## Summary

Make the first visit after the free backend has been suspended read as a calm, honest start instead of a
false provider failure. The app will confirm backend readiness against the existing `GET /api/health`
liveness endpoint before any catalog, search, recommendation, detail, availability, trailer, or saved-list
detail request is allowed to start. A readiness gate mounted above the router blocks backend-dependent
route content, shows the normal loading skeleton while readiness is briefly pending, promotes to a calm
"Starting Walplay" screen after a ~1.5-2s delay, and gives up within a bounded ~70-75s wait with the exact
recoverable failure copy and a working retry. Waking, failure, offline, and provider failures remain
visually and semantically distinct, localized in English and Spanish, and accessible.

## Technical Context

**Language/Version**: TypeScript 5.9, React 19, Node.js 22 (frontend and backend)

**Primary Dependencies**: React Router 7, TanStack Query 5, i18next/react-i18next, Zod 4, Tailwind CSS 4;
Express 5 on the backend (existing health endpoint reused, unchanged)

**Storage**: N/A. Readiness is in-memory app state; no persistence is introduced. The backend health
endpoint is stateless.

**Testing**: Vitest, React Testing Library, jest-dom, vitest-axe, and fake timers for the frontend; the
existing backend Vitest app/route tests already cover `GET /api/health`

**Target Platform**: Modern browsers running the Walplay single-page application, backed by an independent
JSON API hosted on a free plan that suspends after inactivity

**Project Type**: Web application (independent `frontend/` React SPA and `backend/` Express API)

**Performance Goals**: Readiness probe is a lightweight liveness call that never touches TMDB; no
backend-dependent data request starts before readiness; waking screen appears only after roughly 1.5-2s of
pending readiness; bounded wait never exceeds 75s; warm starts never flash the waking screen

**Constraints**: No new runtime dependency; Feature-Sliced Design import direction; TanStack Query is the
only server-state mechanism; all requests use explicit timeouts and bounded retries; offline must be
distinguished from a sleeping backend; English and Spanish copy must match the spec exactly; motion must
respect `prefers-reduced-motion`; semantic tokens only

**Scale/Scope**: One SPA surface, one readiness gate, one backend health endpoint already present; no
database or persistence changes; feature is frontend-only apart from optional documentation notes

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Assessment | Notes |
|---|---|---|
| I. Clean Code, SOLID, and Simplicity | PASS | Readiness is one cohesive slice with a small explicit state machine; no speculative abstractions. |
| II. Strict TypeScript and Type Safety | PASS | Health response parsed with a Zod schema; readiness phase is a literal union; no `any` or unjustified assertions. |
| III. Frontend Architecture (FSD) | PASS | New `entities/readiness` slice exposes a public API; `app` composes the provider and routing gate; imports flow downward only. |
| IV. Frontend Function Syntax (Arrow Functions) | PASS | All new frontend functions, components, hooks, and handlers use arrow syntax. |
| VI. React Component Design and Reusability | PASS | Waking/failure presentation components are presentational; probing and state live in a hook; props are explicitly typed. |
| VII. Styling, Design Tokens, Visual Consistency | PASS | Uses existing semantic tokens and skeleton primitives; waking state is neutral/positive, distinct from error styling; skeleton/busy semantics preserved. |
| VIII. Testing and Zero-Warning Policy | PASS | Fake-timer unit/component/integration tests cover warm, waking, failure, retry, offline, a11y, reduced motion, and no-request-before-ready; no console noise tolerated. |
| IX. Performance and Resource Efficiency | PASS | One lightweight health probe gates all data; no request waterfall of real data; no added dependency or bundle-heavy animation. |
| X. Scalability, Resilience, Fault Isolation | PASS | Explicit per-attempt timeout, bounded retry with backoff/jitter, bounded total wait, stable classification, and no raw provider errors; post-readiness provider failures stay isolated to existing states. |
| XI. API Contracts and Independent Deployment | PASS | Probe uses the existing `/api/health` JSON contract with runtime validation; frontend and backend remain independently deployable with no backend API change. |
| XII. Constants and Configuration | PASS | Timing thresholds, retry interval, and probe timeout are named constants/config values; no magic numbers. |
| XIII. Security and Data Protection | PASS | No secrets, auth, storage, or user data involved; health is unauthenticated liveness only. |
| XIV. Accessibility and Inclusive Design | PASS | Waking status is a single polite status announcement; copy is real text; failure is an alert-style recoverable state; reduced motion preserves meaning; focus and contrast follow existing primitives. |
| XV. Internationalization and Localization | PASS | New `readiness.*` keys added to `en` and `es` with exact spec copy; no hardcoded UI text. |
| XVII. Automated Quality Gates | PASS | `lint`, `typecheck`, `test`, and `build` remain the canonical gates; no hook or commit behavior changes. |
| XVIII. Frontend Server State and Async UX | PASS | The readiness probe is a TanStack Query; data-fetching lives in `entities/readiness`; skeleton/empty/error/retry states remain complete. |
| XX. External Integrations and Content Providers | PASS | Readiness is backend liveness, not a provider call; provider-specific failures after readiness remain in existing catalog/search/recommendation states. |
| XXI. Technology Stack Governance | PASS | No runtime dependency added; existing stack only. |

**Gate result (pre-Phase 0)**: PASS. No violations, so Complexity Tracking is empty.

**Post-Phase 1 re-check**: PASS. The design artifacts (`research.md`, `data-model.md`, `contracts/`, and
`quickstart.md`) introduce no new technology, dependency, persistence, or backend contract change. The
readiness slice stays within the approved FSD layers, uses TanStack Query for the health probe, validates
the health payload with Zod, and adds only localized strings and token-based presentation. No constitution
principles are violated, so Complexity Tracking remains empty.

## Project Structure

### Documentation (this feature)

```text
specs/016-cold-start-readiness/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
│   ├── health-endpoint.md
│   └── readiness-ui.md
└── tasks.md             # Phase 2 output (/speckit.tasks - not created here)
```

### Source Code (repository root)

```text
frontend/
├── src/
│   ├── app/
│   │   ├── App.tsx                              # Compose readiness provider above the router
│   │   └── routing/
│   │       └── RouteContent.tsx                 # Gate backend-dependent page content on readiness
│   ├── entities/
│   │   └── readiness/                           # New readiness slice (public API via index.ts)
│   │       ├── api/
│   │       │   ├── readinessClient.ts           # Zod-validated GET /api/health probe
│   │       │   └── useReadiness.ts              # TanStack Query + bounded wait state machine
│   │       ├── model/
│   │       │   └── readinessState.ts            # Phase types, transitions, timing constants
│   │       ├── ui/
│   │       │   ├── ReadinessProvider.tsx        # App-wide context/probe owner
│   │       │   ├── ReadinessWakingScreen.tsx    # Calm starting screen with subtle motion
│   │       │   └── ReadinessFailureScreen.tsx   # Recoverable failure/offline screen with retry
│   │       └── index.ts
│   └── shared/
│       └── i18n/resources/
│           ├── en.json                          # Add readiness.* keys
│           └── es.json                          # Add readiness.* keys
└── src/**/*.test.ts(x)                          # Colocated tests for the new slice and gate
```

**Structure Decision**: Walplay is the existing web application with independent `frontend/` (React SPA,
Feature-Sliced Design) and `backend/` (Express). This feature is frontend-only and fits FSD as a new
`entities/readiness` slice (domain state + server probe + presentation), composed by `app`. The backend
health route is reused unchanged, so no `backend/src` files are added or modified.

## Design Overview

- **Readiness signal**: `GET /api/health` returns `{ "status": "ok" }`; any non-ready outcome (network
  error, timeout, 5xx, 502/503/504, non-`ok` payload) is treated as "still waking" and retried within the
  bounded period. The endpoint never calls TMDB.
- **App-wide provider**: `ReadinessProvider` is mounted in `App.tsx` above `RouterProvider` and shares one
  readiness attempt across the app, so navigation does not start duplicate probes.
- **Single request choke point**: `RouteContent` renders backend-dependent page components only when
  readiness is `ready`. All catalog, search, recommendation, detail, availability, trailer, and saved
  detail queries start from page components, so gating here prevents every dependent request without
  editing each query hook.
- **Static routes bypass the gate**: `settings`, `not-found`, and `catalog-not-found` have no backend
  dependency and keep rendering normally.
- **Presentation phases**: `checking` shows the existing `RouteLoadingState` skeleton; `waking` shows the
  calm waking screen in place of gated content once the ~1.5-2s delay elapses; `failed` and `offline`
  show recoverable screens with a retry action; `ready` renders the requested page.
- **Retry and de-duplication**: Retry is available only in `failed`/`offline`; it starts one fresh bounded
  attempt. A single in-flight attempt guard and an attempt token prevent duplicate parallel probes or
  stale results from governing the state.
- **Offline handling**: `navigator.onLine` plus `online`/`offline` events switch to an offline state that
  does not claim the backend is starting; it reuses the existing `states.error` copy and retry action,
  consistent with the spec assumption that no new offline copy is required.
- **Accessibility**: Waking is a single polite `status` announcement with the exact copy as real text; the
  failure state is an alert-style recoverable region; reduced motion disables the animation while keeping
  the text; skeletons remain hidden from assistive technology with the busy state announced.
- **Localization**: Exact `readiness.waking.title`, `readiness.waking.body`, and `readiness.failure.message`
  keys in `en`/`es`; the retry button reuses the existing localized retry label.

## Timing and Configuration

Named constants (final values may be tuned within the spec ranges during implementation, without
weakening the no-infinite-loading guarantee):

- `READINESS_PRE_WAKE_DELAY_MS` ≈ 1600 ms (spec range 1.5-2s): no waking screen before this elapses.
- `READINESS_MAX_WAIT_MS` ≈ 72000 ms (spec range 70-75s): hard bound from the first attempt.
- `READINESS_PROBE_TIMEOUT_MS` ≈ 8000 ms: per-request timeout passed to the shared HTTP client.
- `READINESS_RETRY_BASE_MS` ≈ 1500 ms with capped exponential backoff and jitter.
- Probe target path `/api/health` and the health response schema live with the readiness client.

## Complexity Tracking

> No constitutional violations were identified. This section is intentionally empty.
