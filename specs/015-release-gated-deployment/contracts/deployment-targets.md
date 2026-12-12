# Contract: Deployment Targets

## Frontend — Cloudflare Workers Static Assets

### Committed configuration (`frontend/wrangler.jsonc`)

```jsonc
{
  "name": "walplay-frontend",
  "compatibility_date": "2026-12-12",
  "assets": {
    "directory": "./dist",
    "not_found_handling": "single-page-application"
  }
}
```

| Rule | Requirement |
|---|---|
| Worker scope | The configuration lives in `frontend/` and references only `./dist`; it must not reference the backend or the repository root |
| Routing | `not_found_handling: single-page-application`; unmatched navigation requests return `/index.html` with `200` |
| Build | The workflow runs `npm ci` and `npm run build` in `frontend/`; `dist/` is the deploy artifact |
| Build-time environment | `VITE_APP_ENV=production`; `VITE_APP_VERSION=<tag version>`; `VITE_API_BASE_URL=<repository variable>`; optional `VITE_AVAILABILITY_ENABLED`, `VITE_TRAILERS_ENABLED`, and `VITE_RECOMMENDATIONS_ENABLED` from their repository variables, each defaulting to `false` |
| Configuration failure | A missing `FRONTEND_API_BASE_URL` variable fails the job before the build, because production requires it |
| Deployment command | Wrangler `deploy` through `cloudflare/wrangler-action@v3`, `workingDirectory: frontend`, pinned Wrangler 4 version |
| Credentials | `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` from secrets; missing credentials fail the deploy |
| Builds | Workers Builds disabled; this workflow is the only deploy path |
| Previous version | Cloudflare keeps the previous Worker version until the new upload succeeds |

The workflow never passes secrets into `VITE_*` values. Only `VITE_APP_ENV`, `VITE_APP_VERSION`,
`VITE_API_BASE_URL`, and the three optional capability flags are injected. The capability flags
default to `false` and are gated by the release conditions recorded in ADR 0006 and ADR 0007.

## Backend — Render Web Service

### Service configuration (owner-only, not committed)

| Setting | Value |
|---|---|
| Service type | Web service, Node.js 22 |
| Repository / branch | This repository, `main` (used only for manual/recovery context) |
| Root directory | `backend` |
| Build command | `npm ci && npm run build` |
| Start command | `npm start` |
| Health check path | `/api/health` |
| Auto-Deploy | `Off` (mandatory; API deploys do not disable it) |
| Region | Owner-selected; recorded in the external settings checklist |
| Environment | `NODE_ENV=production`, `TMDB_ACCESS_TOKEN`, `CORS_ALLOWED_ORIGINS=<exact frontend origin>` |
| Optional capability flags | `AVAILABILITY_ENABLED`, `TRAILERS_ENABLED`, and their existing variables; default `false` |

`/api/health` already exists in the application and returns `{ "status": "ok" }` without calling
the provider. The backend workflow does not need to add or change it.

### Workflow deployment call

```http
POST https://api.render.com/v1/services/{RENDER_SERVICE_ID}/deploys
Authorization: Bearer {RENDER_API_KEY}
Content-Type: application/json

{ "commitId": "<verified tag commit SHA>" }
```

| Rule | Requirement |
|---|---|
| Trigger order | Only after release verification passes and the canonical build succeeds |
| Exact revision | `commitId` equals the verified tag commit; the deploy is not a branch-tip deploy |
| Credentials | `RENDER_API_KEY` and `RENDER_SERVICE_ID` from secrets; either missing fails closed |
| Auto-deploy | Must be off; otherwise a later branch push could bypass the gate |
| Previous version | Render's zero-downtime deploy keeps the previous instance serving on build/start failure |
| Deploy hook | Not used for the gated path; it cannot be relied on for reporting and is not needed when the API is available |

## Smoke checks (optional, both applications)

| Application | Variable | Check |
|---|---|---|
| Frontend | `FRONTEND_PRODUCTION_URL` | `GET <origin>/` returns a 2xx response, with bounded retries for CDN propagation |
| Backend | `BACKEND_PRODUCTION_URL` | `GET <origin>/api/health` returns a 2xx response; bounded retries cover free-tier cold start |

When the variable is empty or unset, the step prints a visible notice and succeeds. A configured
URL that does not become healthy fails the job after the bounded retries. Smoke checks never hide
a hosting failure, and they never run before deployment.

## Operational limitations documented

- The Render free tier sleeps after idle; the first request is slow and the in-memory cache is
  empty after a restart. The frontend's existing loading and degraded states handle that latency.
- Back-merging `main` into `develop` after each release keeps versions, lockfiles, and changelogs
  aligned. It is recommended and is not a release gate.
