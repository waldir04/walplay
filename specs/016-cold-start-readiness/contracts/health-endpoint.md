# Contract: Health Readiness Probe (`GET /api/health`)

The feature reuses the existing backend liveness endpoint as the readiness signal. The backend contract is
unchanged; this document records how the frontend interprets it.

## Request

- **Method**: `GET`
- **Path**: `/api/health`
- **Body**: none
- **Headers**: `Accept: application/json`
- **Base URL**: the configured `VITE_API_BASE_URL`
- **Per-request timeout**: `READINESS_PROBE_TIMEOUT_MS` (≈8000 ms), enforced with `AbortSignal.timeout`
- **CORS**: the existing explicit per-environment allowlist applies; the frontend origin must be allowed

## Success Response

```http
HTTP/1.1 200 OK
Content-Type: application/json

{ "status": "ok" }
```

- The frontend validates the body with a Zod schema requiring `status: "ok"`.
- A valid `200 { "status": "ok" }` transitions readiness to `ready`.

## Non-ready Outcomes (retried until the deadline)

These outcomes MUST be treated as "still waking" (temporary), not as a final failure, and retried with the
bounded retry policy until `READINESS_MAX_WAIT_MS` is reached:

- Connection refused, DNS failure, or other network errors
- Request timeout / abort
- `502`, `503`, `504` (including proxy responses while the host resumes)
- Other `5xx` responses
- Any response body that is not valid JSON or not `{ "status": "ok" }`

At the deadline, any still-non-ready outcome transitions readiness to `failed` and shows the exact failure
copy with a retry action.

## Offline

When the browser reports no connection (`navigator.onLine === false` or an `offline` event), the frontend
MUST NOT send readiness probes and MUST present the connection-appropriate recoverable state, never the
waking explanation. Probe retries resume only through the user's retry action once online.

## Guarantees

- The endpoint MUST NOT call TMDB or any external provider; it is liveness only.
- The endpoint MUST NOT require authentication.
- The frontend MUST NOT treat a health success as a guarantee that the provider has data; post-readiness
  provider outcomes remain in the existing catalog/search/recommendation error states.
- No backend API, status code, or response shape changes are introduced by this feature.
