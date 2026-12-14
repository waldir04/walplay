---

description: "Task list for the Cold-Start Readiness Experience"
---

# Tasks: Cold-Start Readiness Experience

**Input**: Design documents from `/specs/016-cold-start-readiness/`

**Prerequisites**: plan.md (required), spec.md (required), research.md, data-model.md, contracts/, quickstart.md

**Tests**: Required by constitution Principle VIII (NON-NEGOTIABLE). Test tasks are included and MUST be written before their implementation tasks, fail first, and use deterministic fake timers with no real network calls.

**Organization**: Tasks are grouped by user story so each story is independently implementable, testable, and deliverable. This feature is frontend-only; the backend `GET /api/health` route is reused unchanged.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependency on incomplete tasks)
- **[Story]**: User story label (`US1`, `US2`, `US3`)
- Every task includes an exact file path

## Path Conventions

Walplay is a web application with independent `frontend/` (React SPA, Feature-Sliced Design) and `backend/` (Express). All new code lives under `frontend/src/`. Feature-Sliced Design import direction is enforced: `app` → `entities` → `shared`.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Create the new readiness slice and shared localized copy.

- [x] T001 Create the readiness FSD slice scaffolding with `frontend/src/entities/readiness/api/`, `frontend/src/entities/readiness/model/`, `frontend/src/entities/readiness/ui/`, and a placeholder `frontend/src/entities/readiness/index.ts`.
- [x] T002 [P] Add the exact readiness copy keys to `frontend/src/shared/i18n/resources/en.json` and `frontend/src/shared/i18n/resources/es.json`: `readiness.waking.title` (`Starting Walplay` / `Iniciando Walplay`), `readiness.waking.body` (`The free server sleeps after a few minutes of inactivity. We're waking it up; the first load can take up to a minute.` / `El servidor gratuito se suspende tras unos minutos sin actividad. Estamos iniciándolo; la primera carga puede tardar hasta un minuto.`), and `readiness.failure.message` (`We couldn't start the app. Try again.` / `No pudimos iniciar la aplicación. Vuelve a intentarlo.`). Do NOT add offline strings; reuse existing `states.error.*` and the existing `states.error.retry` label.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core readiness domain, health probe, state machine, and app-wide provider that every user story builds on.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [x] T003 [P] Create the readiness domain model in `frontend/src/entities/readiness/model/readinessState.ts`: a `ReadinessPhase` literal union (`'checking' | 'waking' | 'ready' | 'failed' | 'offline'`), a `ReadinessAttempt` type with `attemptId` (monotonic number; a newer attempt supersedes an older one and stale results MUST NOT govern state), `startedAt`, `deadlineAt = startedAt + READINESS_MAX_WAIT_MS`, `outcome` (`'ready' | 'exhausted' | 'offline'`), and `probeActive` (guards duplicate parallel probes), plus named constants `READINESS_PRE_WAKE_DELAY_MS = 1600` (spec range 1.5-2s), `READINESS_MAX_WAIT_MS = 72000` (spec range 70-75s), `READINESS_PROBE_TIMEOUT_MS = 8000`, `READINESS_RETRY_BASE_MS = 1500`, and `READINESS_HEALTH_PATH = '/api/health'`. No magic numbers.
- [x] T004 [P] Create the Zod-validated health probe client in `frontend/src/entities/readiness/api/readinessClient.ts`: `healthResponseSchema = z.object({ status: z.literal('ok') })`; call `GET /api/health` via `createHttpClient({ baseUrl: getApiBaseUrl(), timeoutMs: READINESS_PROBE_TIMEOUT_MS })`; classify connection errors, timeouts, `502`/`503`/`504`, other `5xx`, and non-`ok`/invalid payloads as non-ready (temporary, retryable) and a valid `200 { status: 'ok' }` as ready.
- [x] T005 [P] Write foundational unit tests in `frontend/src/entities/readiness/model/readinessState.test.ts` and `frontend/src/entities/readiness/api/readinessClient.test.ts` covering phase/attempt transition rules, superseding attempt ids, and every ready/non-ready health classification with a mocked fetch (no real network calls).
- [x] T006 Implement the probe and bounded-wait state machine in `frontend/src/entities/readiness/api/useReadiness.ts`: one TanStack Query health probe with a custom bounded retry (base `READINESS_RETRY_BASE_MS`, capped exponential backoff with jitter), a pre-wake delay timer (`checking` → `waking` only after `READINESS_PRE_WAKE_DELAY_MS`), a hard deadline timer (`failed` at `deadlineAt`, never beyond ~75s), `navigator.onLine` plus `online`/`offline` listeners (`offline` must never show waiting/waking explanation), an attempt token plus `probeActive` guard, and a `retry` that starts exactly one fresh bounded attempt from `failed`/`offline`. Depends on T003, T004.
- [x] T007 Implement the app-wide context owner in `frontend/src/entities/readiness/ui/ReadinessProvider.tsx` wrapping `useReadiness`, sharing one readiness attempt across navigation, and exposing `{ phase, retry }` through a typed context and hook. Depends on T006.
- [x] T008 Populate the slice public API in `frontend/src/entities/readiness/index.ts` (provider, hook, phase/attempt types, scoring constants, and UI components as they are added), keeping imports flowing downward only. Depends on T003-T007.
- [x] T009 Mount `ReadinessProvider` above `RouterProvider` in `frontend/src/app/App.tsx`, inside `QueryClientProvider` and around `DocumentTitleProvider`/`RouterProvider`, so one readiness attempt governs all routed pages. Depends on T007.

**Checkpoint**: Readiness foundation ready. User stories can now proceed.

---

## Phase 3: User Story 1 - A cold start reads as "starting", not as failure (Priority: P1) 🎯 MVP

**Goal**: Gate all backend-dependent page content behind readiness, show the existing skeleton while briefly pending, promote to the calm waking screen after the delay, and dismiss it automatically when the backend is ready.

**Independent Test**: Simulate a suspended backend, open a backend-dependent page, and verify no provider-timeout message appears, the waking copy appears only after the delay, and the requested page loads automatically once health returns `{ "status": "ok" }`.

### Tests for User Story 1 ⚠️

> Write these tests FIRST and confirm they FAIL before implementing T012-T014.

- [x] T010 [P] [US1] Write routing integration tests in `frontend/src/app/routing/readinessGate.integration.test.tsx`: cold start sends no catalog/search/recommendation/detail request before ready; skeleton shows before the delay; waking screen shows after `READINESS_PRE_WAKE_DELAY_MS`; page auto-loads and waking disappears when health becomes ok; warm start never flashes the waking screen. Use fake timers, mocked health, and `renderApp`.
- [x] T011 [P] [US1] Write component tests in `frontend/src/entities/readiness/ui/ReadinessWakingScreen.test.tsx`: exact `readiness.waking.title` and `readiness.waking.body` visible as real text, `WalplayLogo` present, no error/provider-timeout wording, neutral starting presentation.

### Implementation for User Story 1

- [x] T012 [P] [US1] Implement `frontend/src/entities/readiness/ui/ReadinessWakingScreen.tsx`: calm, positive panel with `WalplayLogo`, the exact localized waking title as a heading and body as regular on-screen text, and a subtle indeterminate animation (`animate-pulse`); no error styling or provider-timeout message.
- [x] T013 [US1] Implement the readiness gate in `frontend/src/app/routing/RouteContent.tsx`: render backend-dependent page content only when phase is `ready` (so no dependent request starts early), render the existing `RouteLoadingState` while `checking`, render `ReadinessWakingScreen` while `waking`, and leave `failed`/`offline` to the next story via a safe placeholder. Add a `requiresReadiness` prop (default true). Depends on T006, T012.
- [x] T014 [US1] Update `frontend/src/app/routing/routes.tsx` to pass `requiresReadiness={false}` for the backend-independent `settings`, `not-found`, and `catalog-not-found` routes and keep the gate on all catalog/search/detail/saved/home routes. Depends on T013.

**Checkpoint**: MVP complete. US1 is independently functional and testable.

---

## Phase 4: User Story 2 - A failed readiness wait ends in a recoverable error (Priority: P2)

**Goal**: Bound the wait, show the exact recoverable failure copy with a working retry, keep temporary not-ready outcomes from failing early, suppress duplicate probes/requests, and keep offline distinct from waking.

**Independent Test**: Simulate a backend that never becomes ready; verify the wait ends within the bound, the exact failure copy and retry action appear, retry succeeds once the backend is ready, and offline never claims the backend is starting.

### Tests for User Story 2 ⚠️

> Write these tests FIRST and confirm they FAIL before implementing T017-T019.

- [x] T015 [P] [US2] Write routing integration tests in `frontend/src/app/routing/readinessFailure.integration.test.tsx`: temporary `503`/timeouts are retried without premature failure; the deadline produces exact `readiness.failure.message` plus a visible retry; retry after readiness loads the page; repeated retry keeps at most one probe in flight and no duplicate page requests; offline shows the connection-appropriate state without waking copy and recovers after connectivity returns.
- [x] T016 [P] [US2] Write component tests in `frontend/src/entities/readiness/ui/ReadinessFailureScreen.test.tsx`: exact failure copy as real text, retry action operable and keyboard reachable, `failed` uses recoverable error semantics, `offline` reuses `states.error.title`/`description`/`retry` and shows no waking copy.

### Implementation for User Story 2

- [x] T017 [P] [US2] Implement `frontend/src/entities/readiness/ui/ReadinessFailureScreen.tsx`: for `failed`, an alert-style recoverable region with the exact `readiness.failure.message` and a visible retry button labeled with `states.error.retry`; for `offline`, the existing `states.error` title/description/retry presentation with no waking title, body, or animation. Depends on T002.
- [x] T018 [US2] Wire `failed` and `offline` phases into `frontend/src/app/routing/RouteContent.tsx` via `ReadinessFailureScreen`, exposing retry only in those phases and never auto-transitioning into provider-failure copy. Depends on T013, T017.
- [x] T019 [US2] Harden retry and deadline de-duplication in `frontend/src/entities/readiness/api/useReadiness.ts`: repeated retry activations start only one attempt, stale attempt results are ignored, no duplicate parallel probes or duplicate page data requests occur, and the deadline always reaches `failed` within `READINESS_MAX_WAIT_MS`. Depends on T006.

**Checkpoint**: US1 and US2 both work independently; no infinite loading state remains.

---

## Phase 5: User Story 3 - Accessibility and localization of the waking experience (Priority: P3)

**Goal**: Announce the starting status once, politely; expose real text; respect reduced motion; and show exact English and Spanish copy.

**Independent Test**: With a screen reader and reduced motion enabled, simulate a cold start and verify the status is announced once, text is readable, animation is static/minimized, and Spanish/English copy matches exactly.

### Tests for User Story 3 ⚠️

> Write these tests FIRST and confirm they FAIL before implementing T022-T024.

- [x] T020 [P] [US3] Write accessibility and reduced-motion tests in `frontend/src/entities/readiness/ui/Readiness.a11y.test.tsx` using vitest-axe and the existing matchMedia helper: one polite status for waking, alert semantics for failure, copy as real text, and static animation under `prefers-reduced-motion: reduce` while the starting text remains.
- [x] T021 [P] [US3] Write localization tests in `frontend/src/entities/readiness/ui/Readiness.localization.test.tsx` asserting the rendered waking title/body and failure message exactly equal the English and Spanish strings from the spec for the active language.

### Implementation for User Story 3

- [x] T022 [US3] Apply accessibility semantics in `frontend/src/entities/readiness/ui/ReadinessWakingScreen.tsx` and `frontend/src/entities/readiness/ui/ReadinessFailureScreen.tsx`: a single `role="status"` / `aria-live="polite"` waking announcement (never a repeating `role="alert"`), real on-screen copy, decorative animation hidden from assistive technology, alert-style failure region, and keyboard-operable retry with visible focus. Depends on T012, T017.
- [x] T023 [US3] Add reduced-motion behavior to `frontend/src/entities/readiness/ui/ReadinessWakingScreen.tsx` using `motion-safe:`/`motion-reduce:` (or `animate-pulse` plus `motion-reduce:animate-none`) so the animation is minimized/static while the title and body remain visible and meaningful. Depends on T012.
- [x] T024 [US3] Enforce English/Spanish resource parity and exact copy in `frontend/src/shared/i18n/resources/resources.test.ts` for the new `readiness.*` keys; confirm the Spanish and English strings match the contract exactly. Depends on T002.

**Checkpoint**: All user stories are independently functional and accessible.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Documentation, quality gates, and final verification.

- [x] T025 [P] Add a short note in `backend/README.md` that the frontend uses `GET /api/health` as its cold-start readiness probe (no backend code, contract, status code, or response shape changes).
- [x] T026 Run the canonical quality gates in `frontend/`: `npm run lint && npm run typecheck && npm run test && npm run build`, resolving any warnings, with zero unexpected console warnings.
- [x] T027 Validate the manual scenarios in `specs/016-cold-start-readiness/quickstart.md` (warm start, cold start, auto-dismiss, no request before ready, bounded failure + retry, offline distinctness, deep link, repeated retry, provider failure after readiness, screen reader, reduced motion, English/Spanish, keyboard, responsive) and remove any dead scaffolding from `frontend/src/entities/readiness/`.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately.
- **Foundational (Phase 2)**: Depends on Setup — BLOCKS all user stories.
- **User Story 1 (Phase 3)**: Depends on Foundational.
- **User Story 2 (Phase 4)**: Depends on Foundational; integrates with US1's `RouteContent` gate (T013), so implement after US1 or coordinate the shared file.
- **User Story 3 (Phase 5)**: Depends on Foundational; enhances the US1 waking screen (T012) and US2 failure screen (T017).
- **Polish (Phase 6)**: Depends on all desired user stories being complete.

### User Story Dependencies

- **US1 (P1)**: No dependencies on other stories.
- **US2 (P2)**: Independently testable, but its routing integration reuses `RouteContent` from US1 (`frontend/src/app/routing/RouteContent.tsx`).
- **US3 (P3)**: Independently testable accessibility/localization layer over US1 and US2 presentation components.

### Within Each User Story

- Tests are written first and MUST fail before implementation.
- Model → client → state machine → provider → composition.
- Core implementation before integration.
- Run the story's tests green before moving to the next priority.

### Parallel Opportunities

- T002 runs alongside T001.
- T003 and T004 run in parallel; T005 runs in parallel with T006 once T003/T004 exist.
- US1 tests T010 and T011 run in parallel.
- US2 tests T015 and T016 run in parallel.
- US3 tests T020 and T021 run in parallel.
- T025 runs in parallel with final verification.

---

## Parallel Example: User Story 1

```bash
# Launch both US1 tests together (write first, expect failure):
Task: "Routing gate integration tests in frontend/src/app/routing/readinessGate.integration.test.tsx"
Task: "Waking screen component tests in frontend/src/entities/readiness/ui/ReadinessWakingScreen.test.tsx"
```

## Parallel Example: Foundational

```bash
# Launch the independent domain and client tasks together:
Task: "Readiness model and constants in frontend/src/entities/readiness/model/readinessState.ts"
Task: "Zod health probe client in frontend/src/entities/readiness/api/readinessClient.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (T001-T002).
2. Complete Phase 2: Foundational (T003-T009) — this blocks everything.
3. Complete Phase 3: US1 (T010-T014).
4. **STOP and VALIDATE**: run US1 tests and the warm/cold-start quickstart scenarios independently.
5. Demo the cold start that reads as "starting", with no false provider-timeout.

### Incremental Delivery

1. Setup + Foundational → readiness foundation ready.
2. US1 → validate → MVP deliverable.
3. US2 → validate bounded failure, retry, and offline → deliverable.
4. US3 → validate accessibility, reduced motion, and EN/ES copy → deliverable.
5. Polish → run full quality gates and quickstart validation.

### Notes

- [P] tasks touch different files and have no incomplete dependencies.
- [Story] labels map each task to its user story for traceability.
- No runtime dependency, backend contract, or persisted state is introduced.
- Exact copy, timing ranges, and bounded-wait guarantees come from `spec.md`, `data-model.md`, and `contracts/`, and MUST NOT be weakened during implementation.
- Verify tests fail before implementing, and commit only when explicitly authorized by the user.
