# Data Model: Motion Experience (Levels 1 and 2)

**Feature**: `017-motion-experience` | **Date**: 2026-12-13

## Scope

No new persisted data entities are introduced. The feature has no database, API, browser-storage, or
server-state model. The "model" below describes in-memory design values and finite states that the
implementation and tests must honor. All canonical motion values live in the Tailwind `@theme` block in
`frontend/src/app/styles/index.css`; the structures here are not a second source of truth.

## Value objects

### MotionToken

| Field | Type | Rules |
|---|---|---|
| `name` | literal union of the five required tokens plus recipe tokens | Must exist in `@theme`; no ad-hoc names |
| `raw` | string | CSS custom property value, for example `150ms` or `cubic-bezier(...)` |
| `kind` | `'time' \| 'easing' \| 'length' \| 'scale' \| 'count'` | Determines parsing and validation |
| `range` | optional `{ min, max }` | Every time/length/scale/count value must fall inside the constitutional range |

Required tokens: `--motion-fast`, `--motion-enter`, `--motion-reveal`, `--motion-stagger-step`,
`--motion-ease-standard`.

Recipe tokens: hover lift, overlay offset, reveal offset, reveal scale, image zoom, press scale, icon
pop, stagger maximum items, stagger spread.

Validation rules:
- Time tokens must parse to a finite positive duration in milliseconds.
- The five required time tokens must stay within their permitted ranges.
- Stagger spread must be ≤ 180ms; maximum items must be ≤ 6.
- `--motion-ease-standard` must be an ease-out family curve; no bounce/elastic default.
- No component may declare a raw duration/offset/scale that is not traceable to a token.

### MotionRecipe

| Field | Type | Rules |
|---|---|---|
| `category` | `'micro-interaction' \| 'overlay-entrance' \| 'section-reveal' \| 'stagger' \| 'hero-sequence' \| 'functional-progress'` | Route transition is permitted by the constitution but not delivered |
| `durationToken` | `MotionTokenName` | Must match the category guidance; reveal uses reveal token, overlays use enter token, interaction uses fast token |
| `easingToken` | `'--motion-ease-standard'` | Required |
| `properties` | `readonly ('opacity' \| 'transform' \| 'color' \| 'background-color' \| 'border-color' \| 'box-shadow')[]` | Layout properties are prohibited |
| `reducedMotion` | `'instant-final'` | Mandatory for every recipe |

Invariants:
- No recipe animates width, height, margin, padding, top, left, or any layout-affecting property.
- `box-shadow` is allowed only for subtle elevation when borders alone are insufficient and
  performance is verified.
- No parallax, marquee, autoplay, rotating content, scroll hijacking, infinite attention-seeking
  motion, or logo animation.
- Route transition recipes are not delivered in this release.

### SurfaceDefinition

| Field | Type | Rules |
|---|---|---|
| `id` | string | Stable surface identifier, for example `catalog-card`, `dialog`, `mobile-drawer`, `tooltip`, `back-to-top`, `browse-section`, `catalog-grid`, `home-hero` |
| `modality` | `'modal' \| 'non-modal' \| 'inline'` | Modal surfaces: generic/confirmation/danger/disclosure/explanation dialogs and mobile drawer. Non-modal: tooltip and popover. Inline: cards, buttons, navigation, notices |
| `presence` | `'none' \| 'enter-exit'` | Dialogs, drawer, tooltip, back-to-top use enter-exit; inline surfaces use state transitions |
| `revealKey` | optional string | Stable once-per-page-load key for reveals; never includes query text or item identity |
| `ariaContract` | `'dialog' \| 'tooltip' \| 'none'` | Modal uses `role="dialog"`, `aria-modal`, labelled title; tooltip uses `role="tooltip"` and no focus trap |

Invariants:
- Modals never stack on modals. Opening another modal requires closing the current one.
- A tooltip inside a modal stays above it, never captures focus, and dismisses independently.
- Tooltips and non-modal popups never lock scroll, make the background inert, or capture pointer
  input.
- Browser-native select menus are outside the motion scope.

## State machines

### RevealState

| State | Meaning | Visible? | Transition |
|---|---|---|---|
| `idle-visible` | Initial/default state; no hidden CSS applied | Yes | → `armed` after layout effect when eligible; → `skipped` when a skip condition applies |
| `armed` | Hidden state applied after layout; observation active | No (pre-animation) | → `revealed` on first intersection |
| `revealed` | Final state; observer disconnected | Yes | Terminal for the page load |
| `skipped` | Final state without animation | Yes | Terminal; key recorded as consumed |

Eligibility inputs: reduced motion, hash target, history restore, already visible on load, missing
IntersectionObserver, disabled surface, reveal key already consumed.

Guarantees:
- No CSS hides content before the layout effect.
- `armed` never applies to already-visible content.
- `revealed`/`skipped` never return to `armed` on data refresh, typing, load-more, remount within the
  same page load, or route re-entry.
- A full page reload clears the module-scoped registry.

### PresenceState

| State | Meaning | Focus/scroll/inert | Transition |
|---|---|---|---|
| `closed` | Not mounted | Restored | → `open` on activation |
| `open` | Fully entered; interactive | Focus trapped; background inert; scroll locked | → `exiting` on close |
| `exiting` | Visual exit; hidden from accessibility tree and non-interactive | **Immediately restored**; panel `aria-hidden`, `inert`, `pointer-events: none` | → `closed` when the exit completes or immediately under reduced motion |

Invariants:
- Cleanup (focus return, inert removal, scroll unlock, listener removal) happens on entering
  `exiting`, never after the visual exit.
- The exiting panel must not be discoverable as a dialog/tooltip by role queries or assistive
  technology.
- Reduced motion skips `exiting` entirely (`open` → `closed`).
- A trigger is refocused only when it is still connected.
- Escape, close control, route change, and breakpoint change use the same close path.
- During `exiting`, the page is already interactive; the fading panel must not block it.

### MobileDrawerState

Extends `PresenceState` with:

| Field | Type | Rules |
|---|---|---|
| `isOpen` | boolean | Trigger exposes `aria-expanded` |
| `initialFocus` | `'first-navigation-item'` | First focusable navigation link, fallback to panel |
| `closingReason` | `'escape' \| 'close-control' \| 'destination' \| 'route-change' \| 'breakpoint-change'` | All reasons restore focus except when navigation focuses the destination |
| `stagger` | `'none'` | No item stagger by default |

### HeroState

| State | Meaning | Transition |
|---|---|---|
| `not-eligible` | Route change, history restore, hash, non-top scroll, reduced motion, or already played | Terminal for the page load |
| `pending` | Eligible fresh load; layout effect has not armed yet | → `playing`; mark the module flag consumed immediately so route re-entry cannot replay |
| `playing` | Hero keyframes active | → `done` when the sequence ends |
| `done` | Final state | Terminal |

Eligibility inputs:
- Navigation entry type `navigate` or `reload`; not `back_forward`.
- No hash.
- `window.scrollY === 0`.
- No reduced motion.
- Module-scoped hero flag not yet set.
- Manual browser reload at the top resets the module and is eligible; SPA route changes are not.

Invariants: the logo is never part of the sequence; no autoplay, loop, or repeated attention-seeking
playback.

### SavedPopState

| State | Meaning | Transition |
|---|---|---|
| `resting` | No animation | → `popping` only when the saved boolean changes after mount |
| `popping` | One-shot icon pop | → `resting` after the fast token duration |

Invariants:
- Initial render never pops.
- Re-renders, pending/busy updates, data refresh, language change, and unrelated state updates never
  pop.
- Reduced motion renders `resting` immediately (no pop).

### ReducedMotionPreference

| State | Behavior |
|---|---|
| `no-preference` | Token-driven motion runs |
| `reduce` | Native CSS transitions/keyframes are disabled; Motion presence skips animation and unmounts immediately; scrolling uses `behavior: auto` |

Runtime changes are live; no reload is required.

## Relationships

```text
SurfaceDefinition 1 ── * MotionRecipe 1 ── * MotionToken
SurfaceDefinition 1 ── 0..1 RevealState (via revealKey)
SurfaceDefinition 1 ── 0..1 PresenceState (modal/drawer/tooltip/back-to-top)
HomePage          1 ── 1 HeroState
Saved icon control 1 ── 1 SavedPopState
All states        1 ── 1 ReducedMotionPreference (global input)
```

## Reveal key registry

| Field | Type | Rules |
|---|---|---|
| `key` | string | Stable per surface; no query text, item id, or render count |
| `consumed` | boolean | Set on `revealed` or `skipped`; never cleared during the page load |
| `scope` | `'page-load'` | Module-scoped; resets on full reload; no storage |

Example keys: `home:recommendations`, `browse:movie:trending`, `catalog-category:movie:popular`,
`search-results`, `saved:watchlist`, `detail:movie:<id>:related`.

## Validation summary

| Rule | Source |
|---|---|
| Token values within permitted ranges | Constitution Visual Identity §5, FR-001/FR-002/FR-040 |
| No layout-property animation | FR-003, SC-003 |
| Reduced motion final state, runtime changes | FR-004, SC-002 |
| First render visible; no default hidden CSS | FR-005 |
| Reveals once per page load; skip hash/history/reduced/visible | FR-006, SC-003 |
| Stagger only on initial reveal; bounded | FR-007, SC-003 |
| Hero once on fresh top load; no route transition; logo static | FR-008, FR-033, FR-034 |
| Modal focus/inert/scroll/exit contract | FR-016–FR-019, SC-010 |
| Mobile drawer focus/route/breakpoint/long-content contract | FR-021–FR-025, SC-009 |
| Tooltip non-modal and stacking | FR-018/FR-020, SC-011 |
| Image fade below fold only; LCP immediate | FR-013 |
| INP/CLS and bundle budget | FR-030/FR-036/FR-039, SC-006/SC-007 |
