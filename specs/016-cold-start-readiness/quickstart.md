# Quickstart: Validating the Cold-Start Readiness Experience

This guide validates the feature end-to-end. Implementation details live in `tasks.md`; state and copy
contracts live in [data-model.md](./data-model.md), [contracts/health-endpoint.md](./contracts/health-endpoint.md),
and [contracts/readiness-ui.md](./contracts/readiness-ui.md).

## Prerequisites

- Node.js 22 (see `.nvmrc`).
- Backend configured: `TMDB_ACCESS_TOKEN` set as documented in `backend/.env.example`.
- Frontend `.env.local` points `VITE_API_BASE_URL` at the backend (default `http://localhost:4000`).
- Dependencies installed in both applications.

## Setup and Commands

Run from each application directory:

```bash
# Backend
cd backend && npm ci
npm run dev            # starts the API on PORT (default 4000)

# Frontend (separate terminal)
cd frontend && npm ci
npm run dev            # Vite dev server
```

Quality gates (run from the application directory):

```bash
npm run lint && npm run typecheck && npm run test && npm run build
```

## Automated Validation Scenarios

Run the readiness tests with the rest of the suite (`cd frontend && npm run test`) or target them directly.
The scenarios below mirror the spec's acceptance scenarios and success criteria.

### 1. Warm start — no waking flash (FR-011, SC-003)

- Simulate `/api/health` responding `200 { "status": "ok" }` immediately.
- Open a backend-dependent page.
- **Expected**: the normal skeleton appears briefly, the waking screen never appears, and the page loads.
- **Expected**: readiness resolves before `READINESS_PRE_WAKE_DELAY_MS`.

### 2. Cold start — waking screen after the delay (US1, FR-003/FR-004/FR-005)

- Simulate `/api/health` unavailable, then request timeout/`503` for the first probe(s).
- Open a backend-dependent page.
- **Expected**: before the delay, the normal skeleton is shown; after the delay, the waking screen shows the
  exact `readiness.waking.title` and `readiness.waking.body` as visible text plus the `WalplayLogo`.
- **Expected**: the waking screen appears as a neutral starting state, not an error; no provider-timeout
  message is shown.

### 3. Automatic dismissal on readiness (US1, FR-008, SC-005)

- Keep the waking screen visible, then let `/api/health` return `200 { "status": "ok" }`.
- **Expected**: the waking screen disappears without a manual reload and the requested page loads.

### 4. No backend data request before readiness (FR-001/FR-002, SC-002)

- Delay `/api/health` readiness.
- Open a backend-dependent page and observe outgoing requests.
- **Expected**: no catalog, search, recommendation, detail, availability, trailer, or saved-detail request
  starts before readiness. Only `/api/health` probes are observed.

### 5. Bounded failure with recoverable retry (US2, FR-007/FR-009/FR-010)

- Simulate a health endpoint that never becomes ready (timeouts, `503`, or repeated network errors).
- **Expected**: waiting stops within the bounded period (≤75s); the exact `readiness.failure.message` and a
  visible retry action appear; no infinite loading state remains.
- Make the endpoint return `200 { "status": "ok" }` and activate retry.
- **Expected**: a fresh bounded attempt succeeds and the requested page loads without a manual reload.

### 6. Offline is distinct from waking (FR-012, SC-009)

- Simulate `navigator.onLine === false` (and/or dispatch `offline`).
- Open the app.
- **Expected**: the waking explanation is not shown and the backend is not described as starting; a
  connection-appropriate recoverable state with retry appears.
- Restore connectivity and retry.
- **Expected**: the page loads without a manual reload.

### 7. Deep link after readiness (edge case)

- Open a detail page or search results URL directly while readiness is pending.
- **Expected**: no data request for that URL starts before readiness; once ready, the intended page loads
  with its normal loading and error behavior.

### 8. Repeated retry does not duplicate work (edge case)

- In the failure state, activate retry repeatedly.
- **Expected**: at most one readiness probe is in flight at a time; the latest attempt governs the state;
  no duplicate parallel probes or duplicate page data requests occur.

### 9. Provider failure after readiness (FR-014)

- Confirm readiness, then make a catalog/search/recommendation request fail.
- **Expected**: the existing catalog/search/recommendation error states apply; waking and failure copy are
  not used.

## Manual Accessibility and Localization Checks

- **Screen reader**: the waking status is announced once, politely, with the title and body readable as
  text; it does not repeat as an alert. The failure copy is readable and the retry action is operable.
- **Reduced motion**: with `prefers-reduced-motion: reduce`, the animation is minimized/static and the
  starting status text remains clear.
- **Spanish**: switch the interface language to Spanish and confirm the Spanish waking title, body, and
  failure message match the contract exactly.
- **English**: confirm the English waking title, body, and failure message match the contract exactly.
- **Keyboard**: the retry action is reachable and operable by keyboard with a visible `focus-visible` state.
- **Responsive**: verify no horizontal scrolling at 360, 768, 1024, and 1440 px widths.

## Definition of Done for Validation

- All automated scenarios pass with no unexpected warnings or errors.
- `lint`, `typecheck`, `test`, and `build` pass in the affected application(s).
- Manual accessibility, reduced-motion, localization, keyboard, and responsive checks pass.
