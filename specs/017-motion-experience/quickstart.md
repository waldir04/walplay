# Quickstart: Motion Experience (Levels 1 and 2)

**Feature**: `017-motion-experience` | **Branch**: `feat/017-motion-experience`

This guide validates the feature end-to-end after implementation. It does not contain implementation
code; contracts live in [contracts/motion-tokens.md](./contracts/motion-tokens.md) and
[contracts/motion-surfaces.md](./contracts/motion-surfaces.md).

## Prerequisites

- Node.js 22 line (`.nvmrc`), npm with the committed lockfile.
- Frontend dependencies installed from `frontend/`.
- Existing `.env.local` with a valid `VITE_APP_ENV` and API base URL. No new environment variable is
  introduced.
- A modern Chromium browser for the performance checks and DevTools device emulation.
- For reduced-motion checks: OS-level "reduce motion" setting and Chromium DevTools
  **Rendering → Emulate CSS media feature `prefers-reduced-motion`**.

## Setup

```bash
cd frontend
npm ci
```

## Automated gates

Run from `frontend/`:

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```

Expected:
- All four commands exit 0 with no warnings.
- No unexpected console output in tests.
- The production build reports the motion-related chunk size used for the budget check.

## Validation scenarios

### 1. Micro-interactions (US1)

1. With a fine pointer, hover a catalog card on home, browse, category, and search surfaces.
   - Expect a subtle lift/zoom and border/text emphasis.
   - Expect no layout shift in the card or grid.
2. Tab to a card.
   - Expect equivalent emphasis and a visible focus indicator; no action requires hover.
3. Press buttons and icon controls with mouse, keyboard (Enter/Space), and touch.
   - Expect press feedback and a clean return to rest.
4. Toggle watchlist/favorites.
   - Expect a single icon pop on the state change.
   - Re-render/refetch or switch language; expect no replay.
5. Navigate between routes.
   - Expect the active destination indicator without text or layout movement.

### 2. Modals and popups (US2)

Open each modal: generic dialog, confirmation/danger path, disclosure dialog, recommendation
explanation dialog.

- Expect backdrop and panel entrance within the overlay range.
- Expect focus inside, background inert, body scroll locked, and no content jump from scrollbar
  removal.
- Press Escape and the close control: expect close, focus return to the trigger when still connected,
  and the page immediately interactive/scrollable.
- With long content: expect internal scroll, reachable close control, and no horizontal scroll.
- Reduced motion: expect instant open/close.
- Hover/focus a tooltip trigger:
  - Expect a short entrance, no focus trap, no scroll lock, no inert background, and no pointer
    capture.
  - Open the explanation dialog with a tooltip visible: expect the tooltip to dismiss or stay above
    the modal without capturing focus.
  - Inside the modal, open a tooltip: expect it above the modal and independently dismissible.
- Confirm no modal-on-modal stacking is offered.

### 3. Mobile menu and mobile experience (US3)

Test at 360, 768, 1024, and 1440 px with touch emulation and an external keyboard.

- Open the menu: expect panel/backdrop entrance, focus on the first navigation item, inert background,
  locked body scroll, and no scrollbar jump.
- Close with Escape, close control, destination selection, route change, and resizing to desktop.
  - Expect focus restoration where applicable and no stuck inert/scroll state.
- Rotate the device and resize while open: expect no entrance re-trigger and a consistent state.
- Use a long menu: expect internal scrolling.
- Reduced motion: expect instant open/close.
- Touch: every action is reachable without hover; 44px targets remain.

### 4. Scroll reveals and stagger (US4)

- Load a below-the-fold section and scroll it into view: expect one reveal.
- Leave and return, refresh data, type in search, load more results, and navigate back: expect no
  replay.
- Load with a hash target, restore history (back/forward), or enable reduced motion: expect the final
  state immediately.
- Use a grid larger than six items: expect no more than six staggered items and no more than 180ms
  spread.
- Confirm no layout shift from reveal transforms.

### 5. Hero sequence (US5)

- Fresh load at the top (`reload` or new navigation, scroll at 0): expect one sequence.
- Manual reload at the top: expect one replay.
- Client-side route change to home, back/forward history restore, hash navigation, or reduced motion:
  expect the final state without playback.
- Confirm the logo never animates and no route transition plays.

### 6. Accessibility, reduced motion, localization (US6)

- Enable reduced motion at OS level and at runtime while a surface is open: expect final states
  immediately and no reload.
- Keyboard-only pass across cards, controls, modal, drawer, tooltip, back-to-top, and reveals.
- Touch pass at 360 and 768 px.
- Screen reader pass for dialog/drawer open/close, focus return, live announcements, and tooltip
  descriptions; confirm no duplicate announcements.
- Switch language to Spanish and back: expect no hardcoded English and no duplicated keys in the UI.
- Test 200% zoom at supported widths: no horizontal scrolling and all actions usable.

## Automated test coverage map

| Area | Expected test coverage |
|---|---|
| Tokens/resolver | Token values, ranges, easing, no default hidden CSS, fallback parity |
| Micro-interactions | Card hover/focus parity, press, active nav without shift, saved pop once |
| Images | Priority/eager above fold, fade below fold, cached/failed behavior, reserved ratio |
| Dialog/tooltip | Focus, inert, scroll lock, Escape, return, exit hidden from a11y tree, removal |
| Mobile drawer | First-item focus, route/breakpoint close, long content, reduced motion, touch parity |
| Reveals | One-time, skip conditions, registry across remounts, no refresh/typing replay, stagger caps |
| Hero | Fresh/reload eligibility, route/history/hash/reduced skips, logo static |
| A11y | axe for dialog, drawer, tooltip-in-modal; keyboard and focus assertions |

## Performance validation

1. Record the pre-change baseline before adding `motion` or motion CSS:
   - Build: `npm run build`; record `dist/assets` sizes.
   - Lighthouse mobile, 4x CPU throttle and Slow 4G, at 360 and 768 px for:
     `/`, `/browse/movies`, a category route, `/search`, `/saved/watchlist`, and a title detail route.
   - Record INP p75 and CLS for each width.
2. Apply the feature and repeat the same measurements.
3. Accept:
   - INP p75 ≤ +10% versus baseline.
   - CLS ≤ +0.01 versus baseline and absolute CLS ≤ 0.1.
   - Motion-related production JS delta ≤ **25 KB gzip**.
4. Record the baseline, result, build sizes, browser/tool versions, routes, and any caveats in
   `specs/017-motion-experience/performance.md`.

If the bundle budget is exceeded, evaluate async `LazyMotion` features or move more effects to native
CSS; do not silently accept the overage.

## Manual verification checklist

- [ ] Every animated surface uses centralized tokens.
- [ ] No layout-property animation; CLS/INP within thresholds.
- [ ] Reduced motion reaches final state immediately and reacts at runtime.
- [ ] No hover-only behavior; keyboard/touch parity.
- [ ] No prohibited recipe (parallax, marquee, autoplay, scroll hijacking, infinite attention-seeking
      motion, logo animation, route transition).
- [ ] Dialog/drawer focus, inert, scroll lock, Escape, return, and exit pass.
- [ ] Tooltip-in-modal stacking and independent dismissal pass.
- [ ] Reveals/stagger are one-time and bounded.
- [ ] Hero plays only on a fresh top-of-page load.
- [ ] English and Spanish copy remain correct; no hardcoded text introduced.
- [ ] `lint`, `typecheck`, `test`, and `build` pass with no unexpected warnings.
