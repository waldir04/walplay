# Research: Motion Experience (Levels 1 and 2)

**Feature**: `017-motion-experience` | **Date**: 2026-12-13 | **Plan**: [plan.md](./plan.md)

All Technical Context unknowns are resolved. No `NEEDS CLARIFICATION` items remain.

## Decision 1: Motion dependency and runtime boundary

**Decision**: Add the constitutionally approved `motion` 15 dependency (`motion/react`) and use it only
for presence/exit behavior (modal panel/backdrop, mobile drawer, tooltip, back-to-top). Use native CSS
transitions/keyframes for micro-interactions, press feedback, saved-state pop, image fade, section
reveals, stagger, and the hero sequence. Wrap the app in `LazyMotion` with the `domAnimation` feature
set (`strict` mode) and `MotionConfig reducedMotion="user"`, and use `m`/`AnimatePresence` instead of
the full `motion` component.

**Rationale**:
- Constitution v2.0.0 explicitly approves `motion` 15 for presence transitions and limits it to the
  approved motion categories.
- Exit animations are the one place where a library materially reduces risk: it coordinates
  enter/exit mount lifetimes, while the app must still restore focus, inert state, and scroll lock
  immediately. Native CSS cannot animate an element that is removed from the DOM without a custom
  presence layer.
- Native CSS remains the lightest mechanism for simple interactions, reveals, and stagger, matching
  the constitutional preference and reducing the dependency's blast radius and bundle cost.
- `LazyMotion` + `domAnimation` avoids loading layout/drag features that this feature never uses.

**Alternatives considered**:
- **Native CSS only, with a custom `usePresence` delayed-unmount hook**: viable, but duplicates
  presence bookkeeping for every overlay and increases the chance of focus/scroll state diverging from
  the visual state.
- **Full `motion` import everywhere**: rejected for bundle size and because it encourages replacing
  simple CSS with JavaScript.
- **`react-spring` / `react-motion`**: `react-spring` is not approved; `react-motion` is unmaintained
  and incompatible with React 19.
- **No animation dependency**: rejected because presence/exit coordination is the clearest approved
  use case and the dependency is already authorized.

## Decision 2: Centralized tokens and typed token access

**Decision**: Define all motion dimensions in the Tailwind v4 `@theme` block. CSS code consumes the
custom properties directly. Motion-driven React code uses a small typed resolver in
`frontend/src/shared/lib/motion/motionTokens.ts` that reads the computed custom property once and
parses milliseconds to seconds / unitless numbers. A fallback map exists only for non-DOM test or
tooling environments, never as a competing design source. Add tests that parse `index.css` and assert
values and ranges.

Token set:

| Token | Planned value | Permitted range / rule |
|---|---|---|
| `--motion-fast` | `150ms` | 100–200ms |
| `--motion-enter` | `160ms` | 120–200ms |
| `--motion-reveal` | `360ms` | 250–450ms |
| `--motion-stagger-step` | `30ms` | 20–50ms |
| `--motion-ease-standard` | `cubic-bezier(0.2, 0, 0, 1)` | ease-out family |
| `--motion-hover-lift` | `2px` | 1–4px |
| `--motion-overlay-offset` | `8px` | 4–12px |
| `--motion-reveal-offset` | `16px` | 8–24px |
| `--motion-reveal-scale` | `0.99` | 0.98–1 |
| `--motion-image-zoom` | `1.03` | 1.01–1.05 |
| `--motion-press-scale` | `0.98` | 0.96–0.99 |
| `--motion-icon-pop` | `1.08` | 1.04–1.12 |
| `--motion-stagger-max-items` | `6` | max 6 |
| `--motion-stagger-spread` | `150ms` | max 180ms |

**Rationale**: The constitution names the five required tokens and delegates canonical values to
`@theme`. Adding recipe dimensions as tokens satisfies FR-001 and prevents arbitrary per-surface
values. Reading CSS variables keeps the CSS block authoritative.

**Alternatives considered**:
- **Duplicate constants in TypeScript and CSS**: rejected; two sources drift.
- **Hardcode Motion durations in components**: rejected by FR-001 and Principle XII.
- **Use only CSS for everything**: rejected because Motion's `transition.duration` requires numbers.

## Decision 3: Reduced-motion strategy

**Decision**: Combine three layers:
1. CSS `motion-safe:`/`motion-reduce:` variants and the existing global reduced-motion rule for all
   native transitions and keyframes.
2. `MotionConfig reducedMotion="user"` and `useReducedMotion()` inside Motion-driven components; when
   reduced motion is active, skip entrance/exit entirely (render final state / unmount immediately), do
   not merely shorten durations.
3. Existing scroll helpers continue to use `behavior: auto`.

Runtime changes are handled by the media-query listeners behind CSS and `useReducedMotion`; no reload
is required.

**Rationale**: CSS variants cover native CSS without React work; Motion's user preference handling is
not sufficient alone because it may still animate opacity. Explicitly skipping Motion transitions is
required to satisfy "state changes instantly" for overlays and the drawer.

**Alternatives considered**:
- **Global CSS only**: cannot control Motion's JS-driven exit lifecycle or guarantee immediate close.
- **A one-time `matchMedia` read**: rejected because runtime preference changes must be respected.

## Decision 4: Scroll reveal and stagger

**Decision**: A `useScrollReveal` hook renders content visible by default (`idle`). In a
`useLayoutEffect`, it arms a hidden state only when all eligibility checks pass and the element is
below the viewport. An IntersectionObserver then flips it to `revealed` once and disconnects. A
module-scoped registry records consumed reveal keys for the current page load. `CatalogGrid` uses CSS
nth-child delays for stagger, capped at six items and the 180ms spread, and stops at whichever limit is
reached first. `Reveal` supplies the section-level wrapper.

Eligibility/skip inputs:
- `prefers-reduced-motion: reduce`
- `location.hash` or a hash target on initial render
- history restore (`performance.getEntriesByType('navigation')[0]?.type === 'back_forward'`)
- element already intersecting the viewport on load
- no `IntersectionObserver` support
- surface explicitly disabled
- reveal key already consumed during this page load

**Rationale**:
- `useLayoutEffect` arms hidden state after client render but before paint, so CSS never hides content
  by default and no-script/unsupported paths stay visible (FR-005).
- IntersectionObserver avoids scroll listeners and heavy handlers (FR-030).
- A stable key plus module memory gives "once per page load" behavior and prevents replay on
  route re-entry, data refresh, typing, and load-more without introducing storage (FR-006/FR-007).
- CSS nth-child stagger is declarative, bounded, and requires no per-item JS.

**Alternatives considered**:
- **Motion `whileInView`**: its initial hidden state is applied on first render, conflicting with the
  first-render-visible rule; also adds JS work for every revealed element.
- **Scroll event listeners**: prohibited by performance constraints.
- **`animation-timeline: view()`**: rejected by the constitution for Baseline availability risk.
- **Per-item cloneElement delays**: brittle and more JS; CSS nth-child is simpler.

## Decision 5: Hero eligibility and sequencing

**Decision**: The home hero (heading, tagline, first content block) sequences once only on a fresh full
page load at the top. Eligibility uses the Navigation Timing entry type (`navigate` or `reload`), no
hash, `window.scrollY === 0`, no reduced motion, and a module-scoped flag that starts false on module
load and is consumed as soon as the sequence starts. Route changes, history restores
(`back_forward`), hash destinations, deep links, and reduced motion render the final state. The logo
is excluded.

Sequencing uses CSS keyframes with the reveal token and stagger step, triggered by a data attribute
set in a layout effect. This avoids Motion applying a hidden initial state during the first render.

**Rationale**: A module flag resets on manual reload (the required fresh-load replay) and prevents
replay on SPA route changes without persistence. Navigation type distinguishes history restore from a
fresh load. CSS keyframes keep the first render visible and reuse centralized tokens.

**Alternatives considered**:
- **`sessionStorage`/`localStorage` marker**: rejected; the spec explicitly forbids cross-load
  persistence and the security/privacy principle discourages unnecessary storage.
- **Always play on HomePage mount**: rejected; client-side route changes and history restores would
  replay.
- **Motion variants for the hero**: requires a hidden initial render or a remount key, increasing
  flash/duplication risk for no functional gain.

## Decision 6: Overlay architecture and exit behavior

**Decision**: Introduce a shared `ModalSurface` portal primitive and migrate `Dialog` and
`CompactMenu` onto it. It owns backdrop, `role="dialog"`, `aria-modal`, title/description wiring,
focus trap, Escape, focus return, inert application root, body scroll lock, internal scrolling, and
presence via `AnimatePresence`/`m`. On close, all state cleanup runs immediately; the exiting panel is
marked `aria-hidden`, `inert`, and `pointer-events-none` while it fades/translates out, then unmounts.
The mobile drawer uses the same surface with a right/inline-end slide, first navigation item focus, and
no item stagger by default.

Overlay z-layers: modal surface below tooltip, so a tooltip opened inside a modal remains above it.
Tooltips remain non-modal and dismiss on dialog open.

**Rationale**:
- Immediate cleanup satisfies FR-016/FR-023: exit animations never delay focus restoration or leave
  inert/scroll state inconsistent.
- `aria-hidden` on the exiting panel removes it from the accessibility tree immediately, so role
  queries and assistive technology do not see a duplicate/closed dialog during the fade.
- One implementation removes the current divergence between `Dialog` (portal) and `CompactMenu`
  (native `<dialog>`) and gives both the same focus/scroll contract.

**Top-layer trade-off**: Native `<dialog>` top-layer semantics are not used for the drawer. Native
close removes the top layer synchronously, which cannot combine an exit animation with immediate focus
restoration. The portal overlay is the app's top layer (backdrop, stacking above content, modal ARIA,
inert background), which preserves the observable modal contract. This decision is recorded in ADR
0012. If a future requirement mandates browser-native top-layer semantics, the Popover API/top-layer
alternative must be evaluated separately, including tooltip stacking.

**Alternatives considered**:
- **Keep native `<dialog>` and delay `close()` for the exit**: rejected because it delays focus
  restoration and leaves the background blocked.
- **Animate a cloned "exit ghost" after native close**: preserves top layer but adds fragile DOM and
  focus bookkeeping for a 160ms effect.
- **CSS `@starting-style` + discrete `overlay` transitions**: attractive for entrance, but exit
  behavior and focus restoration vary across engines and would make the core acceptance criteria
  dependent on emerging behavior.
- **No exit animation for the drawer**: violates the clarified requirement that mobile-menu exit is
  delivered.

## Decision 7: Image fade-in and LCP

**Decision**: Extend `ImageWithFallback` with viewport-aware behavior. After the layout effect, an
image that is above the fold or marked `priority` renders immediately with `loading="eager"` and
`fetchPriority="high"`. A below-the-fold image is armed hidden only after layout, keeps its reserved
aspect-ratio box, and transitions to visible on load. Cached/complete images skip the fade; failures
swap to the fallback immediately. Detail hero poster/backdrop are priority; catalog cards remain lazy.

**Rationale**: This satisfies the clarified rule that only below-the-fold images fade and the LCP image
renders immediately, while keeping dimensions reserved (FR-013) and content visible without
scripting. `fetchPriority` is a standard performance hint with safe fallback.

**Alternatives considered**:
- **Fade every image**: violates the LCP clarification.
- **Explicit `priority` only**: easy to miss above-the-fold images; viewport detection is a safer
  default.
- **CSS-only fade on `[data-loaded]`**: still needs a load-state mechanism and does not handle LCP
  priority.

## Decision 8: Micro-interaction implementation

**Decision**: Native CSS only.
- Card hover: fine-pointer `hover:` plus `group-focus-visible:` equivalents; transform lift and poster
  zoom inside the existing overflow-hidden frame; border/text emphasis; no layout shift.
- Press: `active:` transform on shared buttons/icon controls and key custom controls.
- Saved pop: `useChangePop` tracks the saved boolean and applies a one-shot CSS animation class only
  when the boolean actually changes after mount.
- Active navigation: absolute indicator or reserved slot; no inserted flow content.

**Rationale**: Tailwind v4's `hover:` variant is gated to hover-capable primary pointers, and
`group-focus-visible:` provides parity. Transform/opacity are compositor-friendly and cannot shift
layout. A state-change hook prevents re-render/refresh pops.

**Alternatives considered**:
- **Motion for card hover/press**: unnecessary JavaScript for simple CSS effects.
- **Keying the icon element to remount for the pop**: would replay on every snapshot refresh; rejected.
- **Inserting an active marker conditionally**: current behavior can shift text; replacing it with an
  absolute indicator is required.

## Decision 9: Performance measurement and budget

**Decision**:
- Bundle budget: motion-related production JS delta ≤ **25 KB gzip**, measured with `npm run build`
  before and after adding `motion`; if exceeded, first evaluate async `LazyMotion` features or move
  more effects to CSS and report the measured number.
- INP/CLS: measure the mobile baseline at 4x CPU / Slow 4G emulation at 360 and 768 px before and after.
  Accept INP p75 ≤ +10% and CLS ≤ +0.01 versus baseline; absolute CLS must stay ≤ 0.1.
- No layout-property animations; no new scroll listeners; no per-keystroke animation.
- Record the measured baseline, result, build sizes, browser/tool versions, and tested routes in
  `specs/017-motion-experience/performance.md` during implementation.

**Rationale**: SC-006/SC-007 require a concrete budget and measured baseline. A 25 KB gzip cap is a
realistic ceiling for `LazyMotion`/`domAnimation` and forces a deliberate response if the dependency
grows.

**Alternatives considered**:
- **No numeric budget**: rejected; SC-006 requires a plan-defined budget.
- **Full `motion` bundle**: likely exceeds a minimal budget and loads unused layout/drag features.
- **Lab-only synthetic CLS checks**: insufficient; the spec requires mobile emulation at two widths.

## Decision 10: Existing motion tests and test strategy

**Decision**: Treat the existing motion tests as a contract and update them deliberately:
- Keep and extend skeleton motion-safe assertions.
- Update `Dialog.test.tsx` and `Tooltip.test.tsx` for presence: after close, assert immediate focus/
  inert/scroll restoration and that the exiting surface is hidden from the accessibility tree; use
  `waitForElementToBeRemoved` for final removal.
- Update `CompactMenu.test.tsx` for the drawer's new focus target and presence behavior.
- Add a controllable IntersectionObserver test double and module-registry reset between tests.
- Use fake timers for `useChangePop`, and real timers + `waitFor` for Motion exits (Motion schedules
  frames, not just timers).
- Add axe checks for the drawer, modal, and tooltip-in-modal; add keyboard/touch/reduced-motion cases.

**Rationale**: The spec explicitly forbids silencing tests. Asserting immediate state restoration and
accessibility-tree removal preserves the original guarantees while allowing the visual exit.

**Alternatives considered**:
- **Keep tests asserting synchronous DOM removal**: would force no exit animation.
- **Disable animations globally in tests**: would remove coverage of the new behavior and hide
  focus/scroll regressions.

## Decision 11: Localization and copy

**Decision**: No new user-facing copy is expected. If implementation discovers a label, description, or
announcement, add it to both `frontend/src/shared/i18n/resources/en.json` and `es.json` and use a
translation key. No hardcoded text.

**Rationale**: Motion is visual feedback only; existing labels and announcements already cover the
surfaces. Localization gate stays simple.

## Decision 12: ADR 0012

**Decision**: Record the dependency, token/recipe system, native-CSS-vs-Motion boundary, overlay
architecture/top-layer trade-off, reduced-motion strategy, and performance budget in
`docs/adr/0012-motion-experience-runtime-and-recipes.md`.

**Rationale**: Constitution XVI requires durable architectural decisions as ADRs; the specification's
dependency note explicitly requires ADR 0012.
