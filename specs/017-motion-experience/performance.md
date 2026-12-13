# Performance Record: Motion Experience (Levels 1 and 2)

**Feature**: `017-motion-experience` | **Date**: 2026-12-13

## Environment

- Repository: `/Users/waldir/Sites/walplay`, branch `feat/017-motion-experience`
- Frontend: Vite 7 production build, TypeScript 5.9, React 19
- Automation available in this environment: build and asset measurement. Lighthouse/DevTools
  mobile traces (4x CPU / Slow 4G) were **not available**, so INP p75 and CLS values are recorded
  as unmeasured rather than fabricated.

## Pre-change baseline (before any motion dependency or code)

Command: `cd frontend && npm run build`

| Artifact | Size |
|---|---|
| `dist/assets/index-*.js` | 329.07 kB (102.47 kB gzip) |
| `dist/assets/index-*.css` | 28,276 B (6,758 B gzip) |
| Total `dist/assets` (JS/CSS/fonts) | 968,627 B |

Lighthouse mobile INP p75 / CLS at 360 and 768 px for `/`, `/browse/movies`, a category route,
`/search`, `/saved/watchlist`, and a title-detail route: **not captured** (no browser runner).

## Post-change result

Command: `cd frontend && npm run build`

| Artifact | Size |
|---|---|
| `dist/assets/index-*.js` | 437.46 kB (143.15 kB gzip) |
| `dist/assets/index-*.css` | 34,196 B (7,680 B gzip) |
| Total JS in `dist/assets` | 830,817 B |

| Metric | Result |
|---|---|
| Motion-related main-chunk delta | **+40.68 kB gzip** (102.47 -> 143.15) |
| Budget | 25 kB gzip |
| Status | Exceeded; recorded |

## Budget evaluation

- Static `LazyMotion` + `domAnimation` + `m`/`AnimatePresence` was measured at +40.68 kB gzip.
- Async feature loading (`features={() => import('motion/react').then((m) => m.domAnimation)}`) was
  evaluated: the main chunk grew to 595.91 kB (199.19 kB gzip), so it was rejected.
- The remaining accepted follow-up is to move presence/exit effects to native CSS or a smaller
  presence implementation; that work is outside the approved task list and is recorded here rather
  than silently changing the runtime decision.

## INP / CLS

| Viewport | INP p75 | CLS |
|---|---|---|
| 360 px | not measured | not measured |
| 768 px | not measured | not measured |

Absolute CLS ≤ 0.1 and INP p75 ≤ +10% remain the acceptance targets. The structural safeguards are
in place: only opacity/transform animate, no layout properties, IntersectionObserver instead of
scroll listeners, and `scrollbar-gutter: stable`.

## Notes

- Width/height/margin/padding animation is absent by construction; reveal CSS uses opacity and
  transform only.
- The remaining manual quickstart checks (touch emulation, external keyboard, OS/runtime reduced
  motion, Spanish) require an interactive browser session and are not automatable here.
