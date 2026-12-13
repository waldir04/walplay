# Implementation Plan: Motion Experience (Levels 1 and 2)

**Branch**: `feat/017-motion-experience` | **Date**: 2026-12-13 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/017-motion-experience/spec.md`

## Summary

Deliver a calm, tactile motion system across existing surfaces in two delivery levels while preserving
the Calm Tech Dark identity, WCAG 2.2 AA, and `prefers-reduced-motion`. Level 1 introduces centralized
motion tokens, fine-pointer and focus-parity micro-interactions, press and saved-state feedback, image
fade-in with LCP preservation, modal/tooltip/back-to-top presence, a focus-safe mobile drawer, and
active-navigation indication. Level 2 adds one-time section reveals, bounded grid stagger, and a
one-time hero sequence on a fresh top-of-page load. Route transitions, parallax, marquee, autoplay, and
logo animation remain out of scope.

The implementation uses native CSS transitions for micro-interactions, image fade, reveals, stagger,
and hero sequencing, and the constitutionally approved `motion` 15 (`motion/react`) only for presence
and exit transitions where CSS alone cannot guarantee immediate focus restoration together with an
exit animation. All timing, easing, offset, and scale values live in the Tailwind `@theme` motion
tokens and are consumed through CSS variables or a small typed resolver; no per-surface magic values
are introduced.

## Technical Context

**Language/Version**: TypeScript 5.9, React 19, Node.js 22 (frontend; this feature is frontend-only)

**Primary Dependencies**: React Router 7, TanStack Query 5, i18next/react-i18next, Zod 4, Tailwind CSS 4;
new runtime dependency `motion` 15 via `motion/react` (approved by Constitution v2.0.0 and recorded in
ADR 0012). `LazyMotion` with the `domAnimation` feature set and the `m` component keep the motion
payload minimal; `AnimatePresence` is used only for presence.

**Storage**: N/A. No persistence is introduced. Reveal/hero memory is module-scoped and resets on a full
page load, matching the "no cross-load persistence" requirement.

**Testing**: Vitest, React Testing Library, jest-dom, vitest-axe, the existing matchMedia test helper,
fake timers for the saved-state pop, mocked IntersectionObserver for reveal tests, and
`waitForElementToBeRemoved` for presence exits. Existing motion tests are updated deliberately.

**Target Platform**: Modern browser SPA served from `frontend/dist`; support matches the repository's
"latest two major versions" browser policy. Progressive enhancement is required: no-script and
unsupported-observer paths show final states.

**Project Type**: Web application with an independent React SPA in `frontend/` and an Express API in
`backend/`. This feature changes only the frontend plus documentation/ADR 0012.

**Performance Goals**: No layout-property animation; no scroll listeners beyond existing ones; no
per-keystroke animation. On the mobile baseline (4x CPU / Slow 4G emulation) at 360 and 768 px, INP p75
stays within +10% and CLS within +0.01 of the measured pre-change baseline, with absolute CLS at or
below 0.1. The motion-related production bundle delta is capped at **25 KB gzip**; exceed it only after
re-evaluating `LazyMotion` loading and reporting the measured result.

**Constraints**: FSD import direction; arrow functions in frontend code; semantic tokens only; no raw
hex; no layout animation; reduced motion delivers final state immediately and reacts to runtime changes;
first render visible; no modal-on-modal stacking; no route transition animation; no new user-facing copy
expected; English/Spanish localization preserved; existing tests updated deliberately, never silenced.

**Scale/Scope**: Shared primitives (`Button`, `CircleIconControl`, `Dialog`, `Tooltip`,
`BackToTopButton`, `ImageWithFallback`, `Carousel`, `SectionNav`), catalog cards/grids, home and
recommendation surfaces, browse/category/search/saved surfaces, title-detail section bodies, mobile
navigation drawer, and the app providers/styles. No backend, API, storage, or product capability change.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Assessment | Notes |
|---|---|---|
| I. Clean Code, SOLID, and Simplicity | PASS | One shared motion layer (tokens, resolver, reveal hook, modal primitive); no per-surface timing values or speculative abstractions. |
| II. Strict TypeScript and Type Safety | PASS | New props and state are explicit literal unions and interfaces; token resolver returns typed numbers/easing; no `any` or unjustified assertions. |
| III. Frontend Architecture (FSD) | PASS | Motion utilities live in `shared/lib`; motion primitives in `shared/ui`; `app` owns `LazyMotion`/`MotionConfig`; entities/features/widgets consume public APIs downward only. |
| IV. Frontend Function Syntax (Arrow Functions) | PASS | Every new component, hook, handler, and helper uses arrow syntax; ESLint `func-style` remains active. |
| VI. React Component Design and Reusability | PASS | `Reveal` and `ModalSurface` are small reusable primitives; presence/focus logic is in hooks; presentational components stay presentational. |
| VII. Styling, Design Tokens, Visual Consistency | PASS | All values live in `@theme`; semantic tokens only; motion is functional and bounded by Visual Identity §5; async skeleton/empty/error/success states are preserved. |
| VIII. Testing and Zero-Warning Policy | PASS | New tests cover reduced motion, one-time behavior, focus/inert/scroll, exits, stagger limits, hero eligibility, and image priority; existing motion tests are intentionally updated; no console noise tolerated. |
| IX. Performance and Resource Efficiency | PASS | Transform/opacity only; IntersectionObserver instead of scroll handlers; `LazyMotion`/`m`; explicit 25 KB gzip budget; INP/CLS measurement against baseline. |
| X. Scalability, Resilience, Fault Isolation | PASS | Motion is presentation-only; unsupported observers/reduced motion fall back to final state; no failure can block navigation, data, or focus. |
| XI. API Contracts and Independent Deployment | PASS | No API contract or backend change; frontend remains independently deployable. |
| XII. Constants and Configuration | PASS | Motion values are centralized tokens; numeric limits (stagger max, spread, bundle budget, thresholds) are named constants; no magic values in components. |
| XIII. Security and Data Protection | PASS | Client-side only; no network, storage, `eval`, or dynamic HTML introduced. |
| XIV. Accessibility and Inclusive Design | PASS | Focus trap/return, inert background, scroll lock, Escape, keyboard/touch parity, no motion-only meaning, reduced motion, WCAG AA contrast and target sizes preserved. |
| XV. Internationalization and Localization | PASS | No new user-facing copy is planned; any copy that becomes necessary must be added to `en` and `es` with keys. |
| XVI. Documentation and Technical Communication | PASS | ADR 0012 records the dependency, recipe, layering, and performance decisions; plan/research/contracts/quickstart are produced. |
| XVII. Automated Quality Gates | PASS | `lint`, `typecheck`, `test`, and `build` remain the gates; hooks/CI contracts are unchanged. |
| XVIII. Frontend Server State and Async UX | PASS | No query or mutation behavior changes; reveal state never replaces skeleton/empty/error/success states and never gates data. |
| XIX. Data Integrity and Persistence with Prisma | N/A | No persistence change. |
| XX. External Integrations and Content Providers | N/A | No provider or network integration change. |
| XXI. Technology Stack Governance | PASS | Only the already-approved `motion` 15 is added; no alternative animation library; bundle impact measured; ADR 0012 records justification. |
| Visual Identity §5 (Motion) | PASS | Uses the required tokens and permitted ranges; no prohibited recipe; logo excluded; reduced motion and first-render rules honored. |

**Gate result (pre-Phase 0)**: PASS. No constitutional violations; Complexity Tracking stays empty.

**Post-Phase 1 re-check**: PASS. The design artifacts introduce no new technology beyond the approved
`motion` dependency, no persistence or backend contract, no new motion category, and no new
user-facing copy. The shared motion layer stays inside the approved FSD layers, validates all motion
values against the constitutional ranges, and centralizes reduced-motion and first-render behavior.
Complexity Tracking remains empty.

## Project Structure

### Documentation (this feature)

```text
specs/017-motion-experience/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/
│   ├── motion-tokens.md
│   └── motion-surfaces.md
├── checklists/
│   └── requirements.md  # Existing specification checklist
├── performance.md       # Baseline/result record (implementation output)
└── tasks.md             # Phase 2 output (/speckit.tasks - not created here)
```

### Source Code (repository root)

```text
frontend/
├── package.json                                    # Add approved motion 15 dependency
├── vite.config.ts                                  # Optional motion manual chunk if measurement requires
├── src/
│   ├── app/
│   │   ├── App.tsx                                 # Compose MotionProvider
│   │   ├── providers/
│   │   │   └── MotionProvider.tsx                  # LazyMotion(domAnimation) + MotionConfig
│   │   └── styles/
│   │       ├── index.css                           # Motion tokens, keyframes, reveal/stagger rules
│   │       └── tokens.test.ts                      # Extend token/range contract
│   ├── shared/
│   │   ├── lib/
│   │   │   └── motion/
│   │   │       ├── motionTokens.ts                 # Typed CSS-token resolver and limits
│   │   │       ├── useScrollReveal.ts              # Arm-after-layout, IO once, skip conditions
│   │   │       ├── useFreshPageLoad.ts             # Navigation type/hash/top-of-page eligibility
│   │   │       ├── useChangePop.ts                 # State-change-only icon pop
│   │   │       └── revealRegistry.ts               # Module-scoped once-per-page-load memory
│   │   └── ui/
│   │       ├── Reveal.tsx                          # Section/grid reveal primitive
│   │       ├── ModalSurface.tsx                    # Shared modal/drawer focus, inert, scroll, presence
│   │       ├── Dialog.tsx                          # Refactored onto ModalSurface
│   │       ├── Tooltip.tsx                         # Presence entrance/exit, non-modal contract
│   │       ├── BackToTopButton.tsx                 # Presence entrance/exit, safe-area preserved
│   │       ├── ImageWithFallback.tsx               # Viewport-aware fade-in + priority
│   │       ├── Button.tsx                          # Press feedback
│   │       ├── CircleIconControl.tsx               # Press feedback
│   │       ├── Carousel.tsx                        # Press feedback on controls
│   │       ├── SectionNav.tsx                      # Active/press indication without shift
│   │       └── index.ts                            # Public exports
│   ├── entities/
│   │   └── catalog/ui/
│   │       ├── CatalogCard.tsx                     # Hover/focus lift, zoom, border emphasis
│   │       └── CatalogGrid.tsx                     # Bounded stagger for initial reveal
│   ├── features/
│   │   └── toggle-saved-title/ui/
│   │       └── SaveToListIconControl.tsx           # One-time state-change pop
│   ├── widgets/
│   │   ├── app-shell/ui/
│   │   │   ├── CompactMenu.tsx                     # Drawer on ModalSurface; focus first item
│   │   │   └── PrimaryNavigation.tsx               # Absolute active indicator, no layout shift
│   │   ├── catalog-section-preview/ui/
│   │   │   └── CatalogSectionPreview.tsx           # Section reveal integration
│   │   ├── recommendation-area/ui/
│   │   │   └── RecommendationArea.tsx              # Home hero reveal/sequence integration
│   │   ├── catalog-category-list/ui/
│   │   │   └── CatalogCategoryList.tsx             # Grid reveal/stagger integration
│   │   ├── search-results/ui/
│   │   │   └── SearchResults.tsx                   # Grid reveal/stagger, no replay on typing
│   │   ├── saved-collection/ui/
│   │   │   └── SavedEntryList.tsx                  # List reveal/stagger, no replay on show more
│   │   └── title-detail/ui/                        # Section-body reveals without moving anchors
│   └── pages/home/ui/HomePage.tsx                  # Fresh-load hero sequencing
├── src/test/
│   └── renderWithProviders.tsx                     # Wrap test renders in MotionProvider
└── src/**/*.test.ts(x)                             # New and deliberately updated tests
```

**Structure Decision**: Walplay remains the existing web application with an independent frontend and
backend. This feature is frontend-only and fits FSD: cross-cutting motion mechanics live in
`shared/lib/motion`, reusable presentation primitives in `shared/ui`, application-level providers in
`app`, and each existing entity/feature/widget owns only the surface it already renders. No backend
files change.

## Design Overview

### 1. Centralized motion values

- Add the required tokens to `frontend/src/app/styles/index.css` under `@theme`:
  `--motion-fast`, `--motion-enter`, `--motion-reveal`, `--motion-stagger-step`, and
  `--motion-ease-standard`.
- Add recipe values as tokens as well: hover lift, overlay offset, reveal offset, reveal scale, image
  zoom, press scale, icon pop, stagger maximum item count, and stagger spread. This keeps every
  dimension centralized instead of scattering Tailwind arbitrary values.
- Use CSS variables directly for native transitions and keyframes. For Motion-driven presence, a typed
  `shared/lib/motion/motionTokens.ts` resolver reads `getComputedStyle(document.documentElement)` once
  and returns seconds/easing; the CSS `@theme` block remains the canonical source. A non-DOM fallback
  exists only so tests and non-browser tooling can run; it is not a second design source.
- Add token/range tests to `tokens.test.ts` so a value outside the constitutional range fails the test
  gate.

### 2. Motion runtime boundary

- Add `MotionProvider` in `app/providers`, wrapping the app with `LazyMotion` (`domAnimation`, `strict`)
  and `MotionConfig reducedMotion="user"`. Components use `m`, never the full `motion` component.
- Use `useReducedMotion()` from `motion/react` only inside Motion-driven presence components to decide
  whether to skip entrance/exit entirely; CSS-driven effects use `motion-safe:`/`motion-reduce:`
  variants and the existing global reduced-motion rule.
- Runtime preference changes are handled twice: the media query updates CSS variants, and
  `useReducedMotion` re-renders Motion-driven components with instant transitions.

### 3. Micro-interactions

- `Button`, `CircleIconControl`, `Carousel` controls, `SectionNav`, and `BackToTopButton` add
  `active:` press scaling using the press token, with `motion-reduce:transform-none` and
  `motion-reduce:transition-none`.
- `CatalogCard` adds a subtle hover lift and poster zoom plus border/text emphasis. Hover rules use
  Tailwind's fine-pointer `hover:` variant; equivalent `group-focus-visible:` rules provide keyboard
  parity. The lift uses transform only, the poster container keeps its aspect ratio, and the zoom is
  clipped by the existing `overflow-hidden` wrapper, so no layout shift occurs.
- The saved-state icon gets a one-shot pop via `useChangePop`: the first render never pops; only a
  transition from unsaved to saved or saved to unsaved triggers it. Re-renders, pending updates, data
  refreshes, and language changes do not. The pop uses `motion-safe:animate-icon-pop` and is disabled
  under reduced motion.
- `PrimaryNavigation` replaces the flow-inserted active marker with an absolutely positioned indicator
  (or an always-reserved slot) so activating a route never moves text or layout. `SectionNav` keeps its
  existing active styling and adds press feedback only.

### 4. Overlays and presence

- Introduce `ModalSurface` in `shared/ui` and migrate both `Dialog` and `CompactMenu` onto it. It owns
  the shared contract: portal overlay layer, backdrop, `role="dialog"`, `aria-modal`, labelled title,
  focus trap, Escape, trigger restoration when connected, inert application root, body scroll lock,
  and internal scrolling.
- Use `AnimatePresence` + `m` for entrance/exit. On close, cleanup runs immediately: focus returns,
  inert and scroll state are restored, and the exit panel is marked `aria-hidden`, `inert`, and
  `pointer-events-none` while it finishes fading/translating. This satisfies the requirement that an
  exit animation never delays focus restoration or leaves the page inconsistent.
- The portal overlay layer remains the app's top overlay layer: modal surface at the modal z-layer,
  tooltip at the tooltip z-layer above it. This preserves the existing Dialog behavior and guarantees
  a tooltip inside a modal stays above it. Native `<dialog>` top-layer semantics are not relied on for
  the mobile drawer because native close removes the top layer synchronously and cannot combine an
  exit animation with immediate focus restoration; the shared portal modal preserves the modal
  contract (backdrop, inert background, stacking above content, ARIA modal semantics) while satisfying
  that requirement. ADR 0012 records this trade-off.
- `CompactMenu` becomes a right/inline-end drawer on `ModalSurface`: panel translate/fade, backdrop
  fade, first navigation item focus, no item stagger by default, close on Escape, destination
  selection, route change, and breakpoint change. The trigger stays visible and the drawer scrolls
  internally with `dvh` sizing and safe-area padding.
- `Tooltip` uses presence for a short fade/offset entrance and exit but remains non-modal: no focus
  trap, no scroll lock, no inert background, no pointer capture, Escape/blur/outside dismissal. It
  portals above the modal layer and still dismisses when a dialog opens.
- `BackToTopButton` uses presence for a subtle scale/fade entrance and exit while preserving safe-area
  insets and focus behavior.
- Add `scrollbar-gutter: stable` (with a measured-padding fallback if needed) so hiding the scrollbar
  when a modal or drawer opens does not shift content. Overlay panels use `100dvh`/safe-area insets so
  mobile browser chrome does not clip them.

### 5. Image fade-in and LCP

- Extend `ImageWithFallback` with a `priority` opt-in and viewport-aware default behavior. On the
  layout effect, an image that is above the fold or explicitly prioritized renders immediately with
  `loading="eager"` and `fetchPriority="high"`. A below-the-fold image is armed hidden only after the
  layout effect, reserves its existing aspect-ratio box, and fades to its final state on load.
- Cached loads that are already complete skip the fade. Failed images swap to the fallback immediately.
  No CSS hides images by default, so no-script and unsupported paths show content.
- `DetailHero` marks its primary poster (and backdrop where it can be the LCP) as priority. Catalog
  cards keep `loading="lazy"` and fade only when below the fold. `SavedEntryCard` and other poster
  surfaces adopt the same primitive without changing dimensions.

### 6. Reveals and stagger

- `useScrollReveal` starts in a visible `idle` state, then arms the hidden state in `useLayoutEffect`
  only when the element is below the viewport, the feature is enabled, no skip condition applies, and
  the reveal key has not already run during this page load.
- IntersectionObserver marks the element `revealed` once and disconnects. There are no scroll
  listeners, no re-observation, and no replay on data refresh, typing, load-more, or re-entry.
- Skip conditions deliver the final state immediately and mark the key as consumed: reduced motion,
  document/`location.hash` target, history restore (`back_forward`), element already visible on load,
  missing IntersectionObserver, and any explicitly disabled surface.
- A module-scoped `revealRegistry` records consumed keys for the current page load, so leaving and
  returning to a route does not replay a section while a full reload resets the memory. Keys are stable
  per surface (for example `browse:movie:trending`, `search-results`, `saved:watchlist`), never per
  query or per item.
- `Reveal` renders an animated block using opacity and transform from the reveal tokens. `CatalogGrid`
  applies bounded stagger with CSS nth-child delays: max six items and the smaller of the computed
  step spread or the 180ms cap. Items after the limit use the final delay; there is no unbounded
  stagger.
- Reveal-enabled surfaces: home recommendations, browse sections, category grids, search results,
  saved entry lists, and title-detail section bodies. Detail section anchors and section navigation
  remain unanimated; only the body content reveals, so `scroll-margin-top`, active-section detection,
  and focus targets are unaffected. Sections already visible or reached by a hash render final state.

### 7. Hero sequence

- The hero sequence is the home page heading, tagline, and first content block. It plays once only on a
  fresh full page load at the top of the page, using the reveal token and stagger step within the
  constitutional limits.
- Eligibility is computed by `useFreshPageLoad`: a `navigate` or `reload` navigation entry, no hash,
  scroll position at the top, no reduced motion, and a module-scoped "hero not yet played" flag. A
  manual reload at the top resets the module and therefore replays once; client-side route changes,
  history restores, hash destinations, deep links, and reduced motion show the final state immediately.
- The logo is not part of the sequence and remains unanimated on every surface. No route transition is
  delivered.

### 8. Reduced motion, accessibility, and localization

- CSS effects use `motion-reduce:transition-none`/`motion-reduce:transform-none`; Motion effects read
  `useReducedMotion` and render the final state with zero duration; scroll helpers already fall back to
  `behavior: auto`.
- Focus-visible indicators remain on every interactive element; hover is never the only access path;
  touch targets and 44px primary controls stay unchanged.
- Modal focus management, inert background, scroll lock, Escape, focus return, and tooltip stacking are
  centralized in `ModalSurface`/`Tooltip` so every modal surface behaves the same.
- No new user-facing copy is expected. If implementation discovers necessary copy, it must be added to
  `frontend/src/shared/i18n/resources/en.json` and `es.json` with keys; hardcoded text is prohibited.

### 9. Performance and bundle budget

- Only `opacity`, `transform`, and the existing narrow shadow/color exceptions animate. No width,
  height, margin, padding, top, left, or layout-property animation.
- Use IntersectionObserver, not scroll handlers. The existing carousel scroll measurement remains.
- Measure the production build before and after the dependency: motion-related JS delta must stay at or
  below **25 KB gzip**. If it exceeds the budget, first evaluate async `LazyMotion` features or moving
  more effects to native CSS; report the measured number rather than silently exceeding it.
- Verify INP p75 and CLS on the mobile baseline at 360 and 768 px with Lighthouse/DevTools, accept INP
  p75 ≤ +10%, CLS ≤ +0.01 versus baseline, and absolute CLS ≤ 0.1. Record the baseline, result, build
  size, and environment in `specs/017-motion-experience/performance.md` during implementation.

## Delivery Phases

- **Phase 1 (Level 1)**: tokens/resolver/provider; card and control micro-interactions; saved pop;
  image fade-in/LCP; `ModalSurface`, Dialog, tooltip, back-to-top; mobile drawer; active navigation.
- **Phase 2 (Level 2)**: `Reveal`, `useScrollReveal`, grid stagger, reveal integrations, and the hero
  sequence.
- **Cross-cutting**: accessibility, reduced motion, localization, tests, bundle/INP/CLS verification.

Level 2 depends on the tokens and interaction foundation from Level 1 but remains independently
testable.

## Test and Validation Strategy

- Add `MotionProvider` to `src/test/renderWithProviders.tsx` so component tests using `m` have the
  `LazyMotion` feature context; `renderApp` already mounts the real `App` provider.
- Extend token tests to assert all motion tokens, ranges, reduced-motion rules, and the absence of
  default-hidden content.
- Unit-test `motionTokens`, `revealRegistry`, `useFreshPageLoad`, and `useChangePop` with deterministic
  timers.
- Component-test card hover/focus parity, press feedback, active navigation without layout shift, saved
  pop once per state change, image priority/fade, and back-to-top presence.
- Update `Dialog.test.tsx`, `Tooltip.test.tsx`, `CompactMenu.test.tsx`, and any presence tests
  deliberately for exit animations: assert immediate focus/inert/scroll restoration, exiting surface
  hidden from the accessibility tree, and eventual removal. Do not silence or delete assertions.
- Add reveal tests with a controllable IntersectionObserver: one-time reveal, skip for hash/history/
  reduced/already-visible, no replay on refresh/typing/remount within the page load, stagger limits.
- Add hero tests for fresh load, reload, route change, back/forward, hash, reduced motion, and logo
  immutability.
- Run the full `lint`, `typecheck`, `test`, and `build` gates, then Lighthouse mobile baseline checks.

## Complexity Tracking

> No constitutional violations were identified. This section is intentionally empty.
