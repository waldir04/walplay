# Phase 0 Research: Cold-Start Readiness Experience

All unknowns from the Technical Context are resolved against the existing repository. No external
research was required; the decisions below are grounded in the current codebase and constitution.

## Decision 1 — Readiness signal is the existing `GET /api/health` liveness endpoint

**Decision**: Probe `GET /api/health` and treat a `200` response with `{ "status": "ok" }` as ready.

**Rationale**: `backend/src/app.ts` already serves `app.get('/api/health', ...)` returning
`{ status: 'ok' }`, and `backend/src/app.test.ts` proves it never calls the TMDB provider. The endpoint is
served by the Express process itself, so a suspended instance fails, hangs, or returns a proxy error, and
an awake instance responds. `backend/README.md` documents it as the Render health check path and notes the
free tier sleeps after idle. Reusing it requires no backend change and adds no provider load.

**Alternatives considered**:
- A new `/api/ready` endpoint: rejected as unnecessary backend surface; liveness already maps to readiness.
- `/api/catalog/capabilities`: rejected because it can depend on provider/catalog state and is heavier than
  a liveness check.
- A client-side timing heuristic: rejected because it cannot distinguish a sleeping backend from provider
  slowness.

## Decision 2 — Gate at one request choke point: `RouteContent`

**Decision**: Mount a readiness provider above the router and let `RouteContent` render backend-dependent
page components only when readiness is `ready`.

**Rationale**: Every routed page is rendered through `frontend/src/app/routing/RouteContent.tsx`, and every
catalog, search, recommendation, detail, availability, trailer, and saved-detail query is initiated from a
page or widget that only mounts under `RouteContent`. Gating here blocks all dependent requests with one
change and keeps the rule enforceable and testable, satisfying FR-001/FR-002 and SC-002. Static pages
(`settings`, `not-found`, `catalog-not-found`) are identified as not backend-dependent and bypass the gate.

**Alternatives considered**:
- Adding `enabled: isReady` to every query hook call site: rejected as invasive and easy to miss; a single
  missed call site could start a premature request and produce a false provider-timeout.
- Network interception or service-worker gating: rejected as new infrastructure outside the approved stack
  and unnecessary complexity.
- Blocking `RouterProvider` entirely until ready: rejected because it prevents the normal skeleton and
  blocks static pages that do not need the backend.

## Decision 3 — Implement the probe with TanStack Query plus an explicit bounded-wait state machine

**Decision**: Use a TanStack Query in `entities/readiness` for the health probe, with a custom bounded retry
policy and elapsed-time guard, and a small presentation state machine for `checking`/`waking`/`ready`/
`failed`/`offline`.

**Rationale**: Constitution Principle XVIII makes TanStack Query the only server-state mechanism. Query
retry plus a deadline timer expresses "retry temporary failures within a bounded period" cleanly, while a
separate timer enforces the presentation delay and the hard bound. The readiness domain lives in
`entities/readiness`, not `shared`, because it holds server-state and business rules.

**Alternatives considered**:
- A manual `fetch`/`setInterval` hook: rejected because it bypasses TanStack Query and duplicates request
  lifecycle handling.
- A raw `useQuery` with default retry only: rejected because it cannot enforce the total wait bound or the
  delay-before-waking presentation.
- TanStack `onlineManager`: rejected because it models network connectivity offline, not a sleeping backend,
  and would conflate the offline and waking states the spec requires to stay distinct.

## Decision 4 — Timing constants within the spec ranges

**Decision**: `READINESS_PRE_WAKE_DELAY_MS ≈ 1600`, `READINESS_MAX_WAIT_MS ≈ 72000`,
`READINESS_PROBE_TIMEOUT_MS ≈ 8000`, and a retry base of `≈1500ms` with capped exponential backoff and
jitter.

**Rationale**: The spec allows 1.5-2s for the pre-waking delay and 70-75s for the bounded wait. A per-probe
timeout well under the total bound lets a hanging Render request be abandoned and retried, while the total
bound guarantees the failure state appears within 75s (FR-007, SC-004). Backoff with jitter follows
constitution Principle X and avoids synchronized retries.

**Alternatives considered**:
- A single long request: rejected because a hung connection would consume the whole budget and prevent
  retries.
- Very short retry intervals: rejected as needlessly aggressive against a waking instance.

## Decision 5 — Distinguish offline from waking using browser connectivity state

**Decision**: Use `navigator.onLine` and `online`/`offline` events. Offline switches to an offline state
that never shows the waking explanation and reuses the existing `states.error` recoverable copy with retry.

**Rationale**: FR-012 and SC-009 require offline to be distinct and never described as backend waking. The
spec assumption allows reusing the existing connection/generic recoverable presentation, so no new offline
copy is required. The existing `states.error.retry` label is already localized in both languages.

**Alternatives considered**:
- Inferring offline from probe errors alone: rejected because a sleeping backend and a lost connection can
  look identical at the request level.
- New offline copy: rejected because the spec explicitly permits reuse and no exact offline string was
  specified.

## Decision 6 — Presentation stays inside the routed content, not a global blocking overlay

**Decision**: Render the waking and failure/offline screens in place of gated route content, while static
routes and the app shell remain available.

**Rationale**: This keeps `settings` and not-found pages usable if the backend is asleep, preserves the
existing header and skip link, and avoids a second competing live region. The waking screen is a calm
centered panel with the `WalplayLogo`, the exact title and body, and a subtle indeterminate animation.

**Alternatives considered**:
- A fixed full-viewport overlay: rejected because it would block static, backend-independent pages and the
  shell.
- Replacing the whole app root: rejected for the same reason and because it complicates focus handling.

## Decision 7 — Accessibility and reduced motion

**Decision**: Expose waking as a single polite `status`/`aria-live="polite"` region containing the exact
title and body as real text; expose failure as an alert-style recoverable region. Use Tailwind
`motion-safe:`/`motion-reduce:` (or `animate-pulse` plus `motion-reduce:animate-none`) so the animation is
static under reduced motion while the text remains.

**Rationale**: FR-015/FR-016, Principle XIV, and SC-007 require a single non-repeating announcement, real
text, and reduced-motion equivalence. Reusing the existing `Skeleton`, `LiveRegion`, and token-only styling
keeps the presentation consistent with the visual identity.

**Alternatives considered**:
- A repeating `role="alert"`: rejected as noisy.
- An animation-only indicator: rejected because the copy must be visible text.
- A new animation library: rejected by the spec assumption and Principle XXI.

## Decision 8 — i18n keys with exact spec copy

**Decision**: Add `readiness.waking.title`, `readiness.waking.body`, and `readiness.failure.message` to
`frontend/src/shared/i18n/resources/en.json` and `es.json` with the exact strings from the Copy
Requirements table. Reuse the existing localized retry label for the action.

**Rationale**: FR-017 and SC-008 require exact English and Spanish copy. Hardcoded UI text is prohibited by
Principle XV. The copy table does not define a separate retry-button string, so an existing localized retry
label is appropriate.

**Alternatives considered**:
- Composing the failure sentence from parts: rejected because FR-017 requires exact displayed copy and ad
  hoc concatenation is discouraged.
- Introducing new offline strings: rejected by the spec assumption.

## Decision 9 — No backend change; optional documentation note only

**Decision**: Reuse `GET /api/health` unchanged. Update `backend/README.md` only if wording is needed to
record that the frontend now uses it as a readiness probe.

**Rationale**: The endpoint exists, is tested, and does not call the provider. The feature is otherwise
frontend-only, preserving independent deployability and avoiding provider or hosting changes.

**Alternatives considered**:
- Adding readiness state, caching headers, or a new endpoint to the backend: rejected as out of scope and
  unnecessary for correctness.

## Decision 10 — Deterministic testing strategy

**Decision**: Use Vitest fake timers, a mocked `fetch`/HTTP client, and React Testing Library to cover warm
start (no waking flash), waking after delay, automatic dismissal on readiness, bounded failure, retry
success, offline distinction, duplicate-retry suppression, no dependent request before readiness,
screen-reader announcement, reduced motion, and exact `en`/`es` copy. Use vitest-axe for the new surfaces.

**Rationale**: Principle VIII requires deterministic time control, behavior-focused tests, all async states,
and zero unexpected warnings. These scenarios map directly to the spec's acceptance scenarios and success
criteria.

**Alternatives considered**:
- Real waits or real network calls: rejected as flaky and prohibited for unit tests.
- Snapshot-only tests: rejected as insufficient evidence of correctness.
