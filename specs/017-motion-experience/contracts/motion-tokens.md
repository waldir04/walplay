# Contract: Motion Tokens and Values

**Feature**: `017-motion-experience` | **Status**: Phase 1 design contract

## Purpose

Define the single source of truth for motion values, the permitted ranges that tests enforce, and the
runtime access contract used by CSS and Motion-driven components.

## Source of truth

`frontend/src/app/styles/index.css` `@theme` block. No component, feature, or entity may declare a raw
duration, easing, offset, or scale that is not derived from these tokens.

## Required tokens

| Token | CSS value | Kind | Permitted range | Consumer |
|---|---|---|---|---|
| `--motion-fast` | `150ms` | time | 100–200ms | Micro-interactions, press, saved pop, back-to-top/tooltip presence |
| `--motion-enter` | `160ms` | time | 120–200ms | Modal/drawer backdrop and panel entrance/exit |
| `--motion-reveal` | `360ms` | time | 250–450ms | Section reveal, image fade, hero sequence |
| `--motion-stagger-step` | `30ms` | time | 20–50ms | Grid stagger step |
| `--motion-ease-standard` | `cubic-bezier(0.2, 0, 0, 1)` | easing | ease-out family | All recipes |

## Recipe tokens

| Token | CSS value | Kind | Permitted range | Consumer |
|---|---|---|---|---|
| `--motion-hover-lift` | `2px` | length | 1–4px | Catalog card lift |
| `--motion-overlay-offset` | `8px` | length | 4–12px | Modal/drawer/tooltip translation |
| `--motion-reveal-offset` | `16px` | length | 8–24px | Section reveal translation |
| `--motion-reveal-scale` | `0.99` | scale | 0.98–1 | Section reveal scale |
| `--motion-image-zoom` | `1.03` | scale | 1.01–1.05 | Catalog card poster zoom |
| `--motion-press-scale` | `0.98` | scale | 0.96–0.99 | Button/icon press |
| `--motion-icon-pop` | `1.08` | scale | 1.04–1.12 | Saved-state icon pop |
| `--motion-stagger-max-items` | `6` | count | max 6 | Grid stagger |
| `--motion-stagger-spread` | `150ms` | time | max 180ms | Grid stagger |

## Runtime resolver contract

Module: `frontend/src/shared/lib/motion/motionTokens.ts`

| Export | Signature | Contract |
|---|---|---|
| `MOTION_TOKEN_NAMES` | readonly tuple | All token names above |
| `readMotionTimeSeconds` | `(name) => number` | Parses `Nms` to `N / 1000`; throws or clamps only for invalid CSS; never returns `NaN` |
| `readMotionNumber` | `(name) => number` | Parses unitless/length values for Motion use |
| `readMotionEasing` | `() => string \| number[]` | Returns the canonical CSS easing for Motion |
| `getMotionLimits` | `() => { maxStaggerItems, maxStaggerSpreadMs }` | Reads the centralized limits |

Rules:
- Resolve from `getComputedStyle(document.documentElement)` once and cache on first use.
- Fallback values may exist only for non-DOM/test environments and must equal the CSS values; a test
  guards the duplication.
- No component may read `getComputedStyle` directly.

## CSS utility contract

| Class / data attribute | Contract |
|---|---|
| `motion-safe:animate-icon-pop` | One-shot 1 → icon pop → 1; disabled under reduced motion |
| `motion-reduce:transition-none` | Required on every native transition surface |
| `motion-reduce:transform-none` | Required on every transform-based recipe |
| `[data-reveal="idle"]` | No hidden styles; content visible |
| `[data-reveal="armed"]` | Hidden pre-animation state applied only after layout effect |
| `[data-reveal="revealed"]` | Final visible state with transition |
| `[data-reveal-stagger]` | Parent grid with bounded nth-child delays |

## Prohibited values and properties

- No width, height, margin, padding, top, left, or layout-property animation.
- No `!important` except the existing global reduced-motion rule.
- No raw hex colors.
- No bounce/elastic easing by default; overshoot only for approved direct-manipulation feedback.
- No route-transition recipe in this release.
- No logo animation.
- No parallax, marquee, autoplay, rotating content, scroll hijacking, or infinite attention-seeking
  motion.

## Validation / tests

- `tokens.test.ts` parses `index.css` and asserts every token and range.
- A resolver test compares fallbacks to CSS values and verifies ms→seconds parsing.
- A CSS contract test asserts no default-hidden reveal rule exists outside `[data-reveal="armed"]`.
- A bundle check records the production delta against the **25 KB gzip** budget.
