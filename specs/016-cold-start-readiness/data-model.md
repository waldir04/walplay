# Phase 1 Data Model: Cold-Start Readiness Experience

This feature introduces no persisted data. The model below describes in-memory readiness state and the
one existing HTTP contract the state depends on.

## Entity: Readiness Attempt

One bounded effort to confirm that the backend can serve requests.

| Field | Type | Description | Validation / Rule |
|---|---|---|---|
| `attemptId` | `number` (monotonic) | Identifies the current attempt. | A newer attempt always supersedes an older one; stale results from an older attempt MUST NOT govern state (FR-010, edge case: repeated retry). |
| `startedAt` | `number` (epoch ms) | When the attempt began. | Set on first probe of the attempt. |
| `deadlineAt` | `number` (epoch ms) | `startedAt + READINESS_MAX_WAIT_MS`. | Hard bound; waiting MUST stop at the deadline (FR-007). |
| `outcome` | `'ready' \| 'exhausted' \| 'offline'` | Terminal result. | `ready` on confirmed health; `exhausted` at the deadline; `offline` when connectivity is lost. |
| `probeActive` | `boolean` | Whether a probe is currently in flight. | Guards against duplicate parallel probes (edge case: repeated retry). |

## Entity: Readiness State

The app-wide condition that governs whether backend-dependent requests may start.

| Phase | Description | User-visible surface | May start backend data requests? |
|---|---|---|---|
| `checking` | First probe pending, before the pre-wake delay. | Existing normal loading skeleton (`RouteLoadingState`). | No |
| `waking` | Probe still pending after the pre-wake delay. | Calm waking screen: exact localized title and body, `WalplayLogo`, subtle indeterminate animation. | No |
| `ready` | Health confirmed `{ status: "ok" }`. | Requested page renders normally; waking screen is gone with no reload. | Yes |
| `failed` | Deadline reached without readiness (temporary not-ready, hard error, or repeated network errors). | Recoverable failure screen with exact failure copy and a visible retry action. | No |
| `offline` | Browser reports no connection. | Connection-appropriate recoverable screen with retry (reuses existing `states.error` copy). | No |

### State transitions

```text
checking ──(health ok in time)──────────────────────────────▶ ready
checking ──(health ok, delay already elapsed)──────────────▶ ready
checking ──(pre-wake delay elapses, still pending)─────────▶ waking
waking   ──(health ok)─────────────────────────────────────▶ ready
checking/waking ──(browser offline)────────────────────────▶ offline
checking/waking ──(deadline reached)───────────────────────▶ failed
failed   ──(user retry, online)────────────────────────────▶ checking (new attempt)
offline  ──(user retry, online)────────────────────────────▶ checking (new attempt)
failed/offline ──(user does not retry)─────────────────────▶ failed/offline (unchanged)
```

### Rules derived from requirements

- **No dependent request before `ready`** (FR-001, FR-002, SC-002): `RouteContent` does not mount
  backend-dependent page components unless phase is `ready`.
- **No waking before the delay** (FR-003, FR-011, SC-003): `waking` is reachable only after
  `READINESS_PRE_WAKE_DELAY_MS` elapses without readiness; a warm start never enters `waking`.
- **Automatic dismissal** (FR-008, SC-005): reaching `ready` unmounts the waking screen and mounts the
  page; no manual reload.
- **Bounded wait** (FR-007, SC-004): `failed` is reached by `deadlineAt` at the latest; no infinite loading.
- **Temporary vs hard outcomes** (FR-006, FR-009, FR-018): network errors, timeouts, `502/503/504`, and any
  non-`ok` health payload keep retrying until the deadline; the failure screen appears only at the deadline
  or on offline, never prematurely for a single transient error.
- **Offline distinctness** (FR-012, SC-009): `offline` never uses the waking explanation.
- **Copy boundaries** (FR-013, FR-014, FR-017): waking copy is used only in `waking`; failure copy only in
  `failed`; provider failures after `ready` stay in existing catalog/search/recommendation states.
- **Retry de-duplication** (edge case): while `probeActive` or while in `checking`/`waking`, retry is not
  actionable; a new attempt replaces the previous attempt id.
- **Accessibility** (FR-015, FR-016): `waking` announces once, politely; `failed` is alert-style; reduced
  motion makes the animation static without removing the status text.

## Value Object: Health Probe Result

| Field | Type | Description |
|---|---|---|
| `status` | `'ok'` | Validated by a Zod schema; any other value is a non-ready outcome. |
| `httpStatus` | `number` | Used to classify temporary (network/timeout/5xx/502/503/504) versus unexpected responses; both are retried until the deadline. |

## Configuration Constants

| Constant | Approx. value | Purpose |
|---|---|---|
| `READINESS_PRE_WAKE_DELAY_MS` | 1600 | Delay before showing the waking screen (spec: 1.5-2s). |
| `READINESS_MAX_WAIT_MS` | 72000 | Total readiness wait bound (spec: 70-75s). |
| `READINESS_PROBE_TIMEOUT_MS` | 8000 | Per-probe request timeout. |
| `READINESS_RETRY_BASE_MS` | 1500 | Base retry delay, with capped exponential backoff and jitter. |
| `READINESS_HEALTH_PATH` | `/api/health` | Probe target. |

Final values MUST remain within the spec ranges; changing them MUST NOT remove the bounded-wait guarantee.
