# ADR 0012: Motion Experience Runtime and Recipes

- **Status**: Accepted
- **Date**: 2026-12-13
- **Feature**: `017-motion-experience`
- **Context**: `spec.md`, `plan.md`, `research.md`, `contracts/`, constitution v2.0.0

## Context

Walplay needed a calm, token-driven motion system that adds micro-interactions, overlay presence,
image fade-in, one-time reveals, bounded stagger, and a hero sequence without weakening the Calm Tech
Dark identity, WCAG 2.2 AA, or `prefers-reduced-motion`. Constitution v2.0.0 replaced the fixed
150/160ms limit with permitted motion categories and ranges, required the motion tokens
`--motion-fast`, `--motion-enter`, `--motion-reveal`, `--motion-stagger-step`, and
`--motion-ease-standard`, and approved `motion` 15 via `motion/react`. The specification requires an
ADR for the concrete library choice and recipe system.

The existing app had no motion runtime, used native CSS transitions on some controls, used a portal
for `Dialog`, and used a native `<dialog>` for the mobile menu. Exit animations, a mobile drawer on the
same focus/scroll contract as the dialog, and one-time reveal/hero behavior required explicit
decisions.

## Decision

### 1. Runtime boundary: native CSS first, Motion for presence

- Use native CSS transitions/keyframes for micro-interactions, press feedback, saved-state pop, image
  fade-in, section reveals, grid stagger, and the hero sequence.
- Use `motion` 15 via `motion/react` only for presence/exit coordination: modal/drawer panel and
  backdrop, tooltip, and back-to-top.
- Wrap the application in `LazyMotion` with the `domAnimation` feature set and `strict` mode, and use
  `m`/`AnimatePresence`. The full `motion` component and layout/drag features are not used.
- `MotionConfig reducedMotion="user"` stays as the Motion contract; a local
  `useReducedMotionPreference` hook (backed by the same media query) makes our presence checks
  instant and re-renders native elements under reduced motion. Both runtime changes are live.

### 2. Canonical motion tokens

- All durations, easing, offsets, scales, stagger limits, and pop values live in the Tailwind v4
  `@theme` block in `frontend/src/app/styles/index.css`.
- Recipe dimensions are tokens too, so no per-surface arbitrary values are allowed.
- Motion-driven code reads the computed custom properties through a typed resolver in
  `shared/lib/motion/motionTokens.ts`; a fallback exists only for non-DOM tests/tooling.
- Token tests enforce the constitutional ranges and fail if a value leaves its permitted range.
- Values inside a permitted range can be tuned without a new ADR; changing a range, adding a category,
  or adding a new recipe pattern still follows the constitutional review process.

### 3. Reveals, stagger, and hero

- Reveal content starts visible (`idle`). A `useLayoutEffect` arms the hidden state only for eligible
  below-the-fold elements, then an IntersectionObserver reveals once and disconnects.
- Eligibility skips reduced motion, hash targets, history restore, already-visible elements, missing
  observer support, disabled surfaces, and keys already consumed in this page load.
- A module-scoped registry provides once-per-page-load behavior without storage; a full page reload
  resets it. Keys are stable per surface, not per query or item.
- Grid stagger is CSS nth-child based, capped at six items and the smaller of the computed spread or
  180ms.
- The home hero sequences once only on a fresh full page load at the top (`navigate`/`reload`, no
  hash, scroll 0, no reduced motion, module flag unset). Route changes, history restores, hash
  destinations, and reduced motion show the final state.
- Route transitions are not delivered; the logo never animates.

### 4. Overlay architecture

- Introduce a shared portal `ModalSurface` and migrate `Dialog` and `CompactMenu` onto it. It owns
  backdrop, `role="dialog"`, `aria-modal`, focus trap, Escape, focus return, inert application root,
  body scroll lock, internal scrolling, and presence.
- On close, focus/inert/scroll cleanup runs immediately; the exiting panel is `aria-hidden`, `inert`,
  and `pointer-events-none` while it finishes its exit, then unmounts. Reduced motion unmounts
  immediately.
- Tooltips remain non-modal and sit above the modal layer; a tooltip inside a modal stays above it,
  never captures focus, and dismisses independently.
- Modal surfaces do not stack on modals.
- The portal overlay is the application's top overlay layer. Native `<dialog>` top-layer semantics
  are not used for the mobile drawer because native close removes the top layer synchronously and
  cannot combine an exit animation with immediate focus restoration. This preserves the observable
  modal contract: backdrop, stacking above content, modal ARIA semantics, inert background, and
  scroll lock. If browser-native top-layer semantics become a hard requirement, evaluate the Popover
  API/top-layer alternative separately, including tooltip stacking.

### 5. Image fade and LCP

- `ImageWithFallback` arms fade-in only for below-the-fold images after layout, keeps dimensions
  reserved, skips the fade for cached/complete images, and renders failures immediately.
- Images that are above the fold or marked `priority` use eager loading and high fetch priority and do
  not fade. The detail hero poster/backdrop are priority; catalog cards remain lazy.

### 6. Performance and quality budget

- Only opacity, transform, and the existing narrow color/shadow exceptions animate; no layout
  properties.
- No new scroll listeners; IntersectionObserver and existing carousel measurement only.
- Motion-related production JS delta is capped at **25 KB gzip**. The delivered build measures
  +40.68 KB gzip in the main chunk (102.47 -> 143.15 KB gzip versus the pre-change baseline), which
  exceeds the cap. Async `LazyMotion` features were evaluated and increased the main chunk to
  199.19 KB gzip, so they were rejected. Moving remaining presence effects to CSS is recorded as the
  next optimization step; the measured number is reported rather than hidden.
- Mobile baseline (4x CPU / Slow 4G) at 360 and 768 px must keep INP p75 within +10% and CLS within
  +0.01 versus baseline, with absolute CLS ≤ 0.1.
- Existing motion tests are updated deliberately for presence; they are not silenced. New tests cover
  reduced motion, one-time behavior, focus/inert/scroll, exits, stagger limits, hero eligibility, and
  image priority.

## Alternatives considered

- **No animation dependency**: rejected; presence/exit coordination is the approved use case and
  `motion` 15 is already authorized.
- **Full `motion` import everywhere**: rejected for bundle size and to keep simple effects in native
  CSS.
- **`react-spring` / `react-motion`**: `react-spring` is not approved; `react-motion` is unmaintained
  and incompatible with React 19.
- **Motion `whileInView` for reveals**: rejected because its hidden initial state violates the
  first-render-visible rule.
- **Native `<dialog>` with delayed close for the drawer exit**: rejected because it delays focus
  restoration and leaves the background blocked.
- **Animated exit ghost after native close**: rejected as fragile duplicate-DOM bookkeeping.
- **CSS `@starting-style`/discrete top-layer transitions for exits**: deferred; behavior varies across
  engines and would make core acceptance criteria depend on emerging behavior.
- **Storage-based hero/reveal markers**: rejected; the spec forbids cross-load persistence and
  unnecessary storage.

## Consequences

- Motion is consistent, token-driven, and reviewable; changing a value within range is a local token
  edit, not a new architectural decision.
- Overlay focus, inert, scroll, and exit behavior is centralized and testable.
- Reveals and the hero cannot replay on data refresh, typing, route re-entry, or history restore.
- The app carries one approved runtime animation dependency with a measured bundle budget.
- The mobile drawer does not use browser-native top-layer semantics; this is an accepted, recorded
  trade-off for immediate focus restoration and a real exit animation.
- Any future new recipe pattern, range change, category, or top-layer requirement must return to the
  motion review process or a constitutional amendment.
