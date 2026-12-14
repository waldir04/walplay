# Contract: Motion Surfaces and Primitives

**Feature**: `017-motion-experience` | **Status**: Phase 1 design contract

## Purpose

Define the public UI contracts for the shared motion primitives and the behavior each existing surface
must expose. These are internal UI contracts, not network APIs. All components use semantic tokens and
arrow-function syntax.

## `Reveal`

Module: `frontend/src/shared/ui/Reveal.tsx`

| Prop | Type | Default | Contract |
|---|---|---|---|
| `revealKey` | `string` | required | Stable once-per-page-load key; no query text or item identity |
| `children` | `ReactNode` | required | Content rendered visible by default |
| `as` | `'div' \| 'section'` | `'div'` | Element used for the animated wrapper |
| `className` | `string` | `''` | Layout classes only; no hidden state |
| `disabled` | `boolean` | `false` | Renders final state immediately and consumes the key |
| `stagger` | `boolean` | `false` | Applies bounded direct-child stagger |
| `delayMs` | `number` | `0` | Optional within the reveal budget; must not exceed the spread |

State contract: `idle-visible → armed → revealed` or `idle-visible → skipped`. See
[data-model.md](../data-model.md#revealstate).

Invariants:
- No hidden CSS is applied until `useLayoutEffect` arms the element.
- Skip conditions render final state immediately and consume the key.
- One reveal per key per page load; no replay on refresh, typing, load-more, remount, or route
  re-entry.
- Reduced motion skips animation entirely.
- The wrapper does not break section anchors, `scroll-margin-top`, or focus targets.

## `ModalSurface`

Module: `frontend/src/shared/ui/ModalSurface.tsx`

| Prop | Type | Default | Contract |
|---|---|---|---|
| `open` | `boolean` | required | Controls presence |
| `onClose` | `() => void` | required | Called on Escape, close control, and allowed outside interaction |
| `titleId` | `string` | required | Labelled title |
| `descriptionId` | `string \| undefined` | `undefined` | Optional description |
| `variant` | `'dialog' \| 'drawer'` | `'dialog'` | Dialog centered fade/offset; drawer inline-end slide |
| `initialFocus` | `'first-focusable' \| 'first-navigation-item' \| RefObject<HTMLElement>` | `'first-focusable'` | Drawer uses first navigation item |
| `className` | `string` | `''` | Panel sizing only |
| `children` | `ReactNode` | required | Panel content |

Modal contract:
- Portal overlay with backdrop; `role="dialog"`, `aria-modal="true"`, `aria-labelledby`.
- Focus moves inside on open; focus trap; Escape closes; focus returns to the trigger when connected.
- Application root is `inert` and `aria-hidden` while open; body scroll is locked.
- Scrollbar disappearance must not shift content (`scrollbar-gutter: stable` or measurement).
- Panel scrolls internally; close control stays reachable; no horizontal scroll.
- Long content and mobile browser chrome are handled with `dvh` and safe-area insets.
- Entrance/exit use the overlay token and offset; reduced motion is instant.
- Closing immediately restores focus, inert state, and scroll; the exiting panel is `aria-hidden`,
  `inert`, and `pointer-events-none` until removal.
- Modals do not stack on modals.

Non-modal contract (`Tooltip`):
- `role="tooltip"`, no focus trap, no scroll lock, no inert background, no pointer capture.
- Escape, blur, and outside interaction dismiss; `aria-describedby` is associated only while open.
- Renders above the modal layer; a tooltip inside a modal dismisses independently.
- Reduced motion shows/hides instantly.

## `CompactMenu` / mobile drawer

Module: `frontend/src/widgets/app-shell/ui/CompactMenu.tsx`

| Contract | Requirement |
|---|---|
| Trigger | Always visible; `aria-expanded`; activates via tap/keyboard; no hover-only access |
| Entrance | Panel slides/fades from inline-end within overlay range; backdrop fades |
| Focus | Moves to first navigation item; trapped; Escape closes; focus returns |
| Background | Inert; body scroll locked; scrollbar shift prevented |
| Exit | Reverses entrance; immediate focus/scroll restoration; exiting panel hidden from accessibility tree; reduced motion instant |
| Route change | Closes without re-opening or leaving page inert/scroll-locked |
| Breakpoint change | Closes at desktop breakpoint with the same cleanup |
| Orientation/resize | Entrance does not re-trigger; state remains consistent |
| Items | No stagger by default; long content scrolls internally |
| Touch | All actions reachable; 44px targets preserved |

## `Dialog`

Module: `frontend/src/shared/ui/Dialog.tsx`

Public props remain unchanged. Internally it delegates to `ModalSurface` with `variant="dialog"`. The
generic, confirmation/danger, disclosure, and explanation dialogs all inherit the same focus, inert,
scroll, exit, and reduced-motion behavior.

## `ImageWithFallback`

Module: `frontend/src/shared/ui/ImageWithFallback.tsx`

New props:

| Prop | Type | Default | Contract |
|---|---|---|---|
| `priority` | `boolean` | `false` | Above-the-fold/LCP: eager loading, high fetch priority, no fade |
| `fadeIn` | `boolean` | `true` | Below-the-fold images fade when loaded; ignored for priority/above-fold |

Behavior:
- Dimensions/aspect ratio remain owned by the caller and reserved before load.
- First render shows the image element; hidden state is armed only after layout for below-the-fold.
- Cached/complete images skip the fade; failures show the fallback immediately.
- No layout shift; no CSS default hiding; safe without scripting.
- `DetailHero` primary poster/backdrop use `priority`; catalog cards keep lazy loading and fade only
  when below the fold.

## Motion-aware controls

| Surface | Contract |
|---|---|
| `Button` | `active:` press scale; color/background transitions use fast token; reduced motion disables transform/transition |
| `CircleIconControl` | Same press contract; tooltip presence; selected state remains token-driven |
| `Carousel` controls | Press feedback; native touch scrolling and momentum untouched; reduced motion uses auto scroll |
| `SectionNav` | Active destination without layout shift; press feedback; focus-visible retained |
| `PrimaryNavigation` | Active destination marked with an absolute/reserved indicator, not inserted flow content; no text shift |
| `BackToTopButton` | Presence entrance/exit with fast token; safe-area insets; does not cover primary actions; reduced motion instant |
| `CatalogCard` | Fine-pointer hover lift/zoom and border/text emphasis; equivalent `group-focus-visible`; no layout shift; poster zoom clipped |
| `CatalogGrid` | Bounded stagger only on initial reveal; max 6 items and 180ms spread; no replay on load-more |
| Saved icon controls | One-shot pop only on saved-state change; no initial pop; no replay on re-render/refresh; reduced motion instant |

## Accessibility and reduced-motion matrix

| Surface | Keyboard | Touch | Reduced motion |
|---|---|---|---|
| Card | Focus parity with hover; visible focus | Actions reachable without hover | Final state immediately |
| Button/icon | Press via Enter/Space; focus-visible | Tap press feedback | No transform |
| Dialog | Trap, Escape, focus return | Close reachable; internal scroll | Instant open/close |
| Drawer | First item focus, trap, Escape, return | Full parity; long content scrolls | Instant open/close |
| Tooltip | Focus/hover shows; Escape dismisses; not sole access | Not required | Instant show/hide |
| Reveal | No focus dependency | No hover dependency | Final state immediately |
| Hero | No focus dependency | No hover dependency | Final state immediately |

## Localization

No hardcoded user-facing text. Any new label/announcement must use `frontend/src/shared/i18n/resources/
en.json` and `es.json` and be verified in both languages.

## Testing contract

- Existing motion tests are retained and deliberately updated, never silenced.
- Presence tests assert immediate focus/inert/scroll restoration, accessibility-tree hiding during
  exit, and eventual removal.
- Reveal tests use a controllable IntersectionObserver and reset the module registry between cases.
- Hero tests cover fresh load, reload, route change, history restore, hash, reduced motion, and logo
  immutability.
- Axe checks cover the dialog, drawer, tooltip-in-modal, and keyboard/touch/reduced-motion paths.
