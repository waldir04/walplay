# Feature Specification: Motion Experience (Levels 1 and 2)

**Feature Branch**: `feat/017-motion-experience`

**Created**: 2026-12-13

**Status**: Draft

**Input**: User description: "Add a calm, tactile, and polished motion experience across existing surfaces in two phases. Level 1 covers micro-interactions, hover-lift/zoom, press and saved-state feedback, image fade-in, modal and popup surfaces, the mobile navigation menu, tooltip and back-to-top entrances, and active navigation indication. Level 2 covers section reveals, grid stagger, hero sequencing, and an optional route transition. The experience must preserve the Calm Tech Dark identity, WCAG 2.2 AA, and `prefers-reduced-motion`."

## Clarifications

### Session 2026-12-13

- Q: Which animations that the specification marks as optional are delivered in this release? → A: Modal and mobile-menu exit animations are delivered; the route transition is excluded from this release.
- Q: Is the above-the-fold hero/LCP image exempt from fade-in? → A: Yes; only below-the-fold images fade in, and the LCP image renders immediately.
- Q: How must INP and CLS "no regression" be measured? → A: Mobile baseline (4× CPU / Slow 4G emulation) at 360 and 768 px; accept INP p75 ≤ +10% and CLS ≤ +0.01 versus baseline, with absolute CLS ≤ 0.1.
- Q: Must this release support a modal opened from another modal? → A: No; only tooltips stack inside a modal, and opening another modal requires closing the current one.
- Q: Does a manual browser reload at the top count as a fresh load that replays the hero and reveals once? → A: Yes; any full page load at the top counts as fresh, with no cross-load persistence.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Micro-interactions (Priority: P1)

A user interacting with the catalog sees immediate, subtle feedback. Hovering or focusing a catalog card produces a gentle lift or zoom and border emphasis; buttons and icon controls respond to press; the saved-state icon makes a single pop when its state changes; and navigation marks the active destination without moving the layout.

**Why this priority**: Micro-interactions deliver the most visible sense of polish for the least structural risk, and they establish the interaction-feedback foundation reused by the rest of the experience.

**Delivery level**: Level 1.

**Independent Test**: With a fine pointer, hover and focus a catalog card; press buttons; toggle a saved state; verify feedback, focus parity, no layout shift, one-time pop, and reduced-motion behavior.

**Acceptance Scenarios**:

1. **Given** a device with a fine pointer, **When** the user hovers a catalog card, **Then** the card shows a subtle lift or zoom and border emphasis within the approved interaction ranges, with no layout shift.
2. **Given** a keyboard user, **When** focus moves to a catalog card, **Then** the card shows equivalent emphasis and a visible focus indicator, and hover is not required to access any action.
3. **Given** a button or icon control, **When** the user presses it, **Then** it shows press feedback within the approved interaction range and returns to its resting state on release.
4. **Given** a saved state, **When** its state changes, **Then** the saved-state icon makes a single pop within the approved icon range; **And** a re-render, unrelated state update, or data refresh does not replay the pop.
5. **Given** a navigation surface, **When** the user reaches a destination, **Then** the active destination is indicated without moving layout or content.
6. **Given** a touch device or reduced motion, **When** the user interacts with cards and controls, **Then** no hover-only effect is required, every action remains reachable by tap, and state changes are immediate.

---

### User Story 2 - Modals and popups (Priority: P1)

A user opens any modal surface and sees a deliberate entrance. Focus moves inside, background content becomes inert, and body scroll is locked. Escape and the close control close the surface and return focus. Tooltips and non-modal popups do not trap focus or lock scroll. Exit animations, when present, never delay focus restoration or leave the page inconsistent.

**Why this priority**: Overlays are high-risk interaction points for accessibility and focus management. They must be correct before decorative or revealing motion is layered onto the experience.

**Delivery level**: Level 1.

**Independent Test**: Open the generic dialog, confirmation or danger dialog, disclosure dialog, and explanation dialog; open a tooltip and any interactive popup; verify entrance, focus, inert background, scroll lock, Escape, focus return, exit, nested stacking, and reduced motion.

**Acceptance Scenarios**:

1. **Given** a modal trigger, **When** the modal opens, **Then** the backdrop and panel enter within the approved overlay range, focus moves inside, background content is inert, and body scroll is locked.
2. **Given** a modal is open, **When** the user presses Escape or activates the close control, **Then** it closes, focus returns to the trigger when the trigger is still connected, and the page is interactive and scrollable again.
3. **Given** a modal closes with an exit animation, **Then** focus restoration and inert and scroll states are neither delayed nor left inconsistent.
4. **Given** reduced motion, **When** a modal or tooltip opens or closes, **Then** the state changes instantly with no entrance or exit animation.
5. **Given** a tooltip, **When** it opens, **Then** it does not trap focus, lock scroll, make the background inert, or become the only way to access its information.
6. **Given** a modal containing a tooltip trigger, **When** the tooltip opens, **Then** it stays above the modal, does not capture focus, and dismisses independently.
7. **Given** a modal with long content, **When** the user scrolls, **Then** the content scrolls internally, the close control remains reachable, and no horizontal scroll appears.
8. **Given** a modal that hides the page scrollbar, **When** it opens, **Then** the page does not jump as the scrollbar disappears.

---

### User Story 3 - Mobile menu and mobile experience (Priority: P1)

On a phone, the navigation menu enters deliberately, traps focus, locks background scroll, and closes on Escape, destination selection, route change, or crossing to the desktop breakpoint. Touch users get the same actions without hover, and animations do not re-trigger on orientation change or resize.

**Why this priority**: Mobile and touch are first-class usage contexts. A mobile menu that mishandles focus, scroll, or breakpoint changes blocks primary navigation.

**Delivery level**: Level 1.

**Independent Test**: At 360 and 768 px, open and close the menu, navigate, rotate, resize to desktop, use an external keyboard, and enable reduced motion.

**Acceptance Scenarios**:

1. **Given** the mobile menu is closed, **When** the user opens it, **Then** it enters within the approved overlay range, focus moves to the first item, the backdrop fades, the background is inert, and body scroll is locked.
2. **Given** the menu is open, **When** the user presses Escape or selects a destination, **Then** it closes and focus returns to the trigger, or the destination receives focus after navigation.
3. **Given** the menu is open, **When** the viewport crosses the desktop breakpoint, **Then** it closes without leaving the page inert or the body scroll locked.
4. **Given** reduced motion, **When** the menu opens or closes, **Then** the state changes instantly with no slide or fade.
5. **Given** a touch device, **When** the user taps cards or controls, **Then** hover-only effects are absent and every action remains reachable.
6. **Given** the menu is open, **When** the user rotates the device or resizes the viewport, **Then** the entrance animation does not re-trigger and the menu state remains consistent.

---

### User Story 4 - Scroll reveals and stagger (Priority: P2)

Below-the-fold sections reveal once when they enter the viewport, and grids stagger their items within the approved limits. Nothing re-animates on re-entry, data refresh, or typing.

**Why this priority**: Reveals add depth and hierarchy but depend on the Level 1 foundation and observation strategy. They can be delivered after the interaction layer is stable.

**Delivery level**: Level 2.

**Independent Test**: Scroll a section into view, leave and return; refresh data; navigate by hash; verify one-time reveal, stagger limits, and skip conditions.

**Acceptance Scenarios**:

1. **Given** a below-the-fold section, **When** it first enters the viewport, **Then** it reveals once within the approved section-reveal range.
2. **Given** a grid of items, **When** the grid first reveals, **Then** items stagger within the approved step and spread limits and stop at whichever limit is reached first.
3. **Given** a section that already revealed, **When** the user leaves and returns, refreshes data, types in a search field, or navigates back, **Then** the section does not animate again.
4. **Given** a hash destination, restored history, reduced motion, or a section already visible on load, **When** the page renders, **Then** the final state is shown immediately.
5. **Given** an item count above the stagger limit, **When** the grid reveals, **Then** only the permitted maximum stagger and spread are applied.

---

### User Story 5 - Hero sequence (Priority: P2)

The hero sequences once on a fresh top-of-page load. A route transition is explicitly out of scope for this release, so route changes render the destination directly.

**Why this priority**: Hero sequencing is the final polish layer and is lower risk once reveals and interaction feedback are established.

**Delivery level**: Level 2.

**Independent Test**: Fresh load, revisit, and back and forward navigation; verify one-time playback and skip conditions.

**Acceptance Scenarios**:

1. **Given** a fresh top-of-page load, **When** the hero becomes visible, **Then** it sequences once within the approved hero-sequence range.
2. **Given** a revisit, history restore, hash navigation, or reduced motion, **When** the hero renders, **Then** it shows the final state immediately without replaying.
3. **Given** a route change, **When** the destination renders, **Then** no route transition animation plays.
4. **Given** the brand logo, **When** any surface loads or changes, **Then** the logo never animates.

---

### User Story 6 - Accessibility, reduced motion, and localization (Priority: P1)

All effects provide the final state immediately under reduced motion. Keyboard and touch have parity; no information is hover-only or motion-only; and any new copy exists in English and Spanish.

**Why this priority**: Accessibility, reduced motion, and localization are non-negotiable acceptance conditions for every other story. They must be specified and verified from the start, not retrofitted.

**Delivery level**: Cross-cutting; applies to Level 1 and Level 2.

**Independent Test**: Enable reduced motion at the operating-system level and at runtime, use keyboard and touch, use a screen reader, and switch language; verify equivalent outcomes.

**Acceptance Scenarios**:

1. **Given** reduced motion is enabled, **When** any effect would otherwise animate, **Then** the final state is delivered immediately and no essential information is lost.
2. **Given** reduced motion is changed at runtime, **When** a surface is already interactive, **Then** the new preference is respected without a reload.
3. **Given** a keyboard or touch user, **When** they reach any action, **Then** they receive equivalent feedback and access without hover and without motion-only cues.
4. **Given** a screen reader, **When** overlays open, close, or route content changes, **Then** focus and live announcements remain correct and are not duplicated.
5. **Given** a language switch, **When** new user-facing copy is displayed, **Then** it appears in both English and Spanish with no hardcoded text.
6. **Given** 200% zoom or a narrow viewport, **When** motion surfaces render, **Then** content remains usable with no horizontal scrolling.

---

### Edge Cases

- Reduced motion is toggled at runtime while a surface is visible or animating.
- A deep link targets a hash and the target section is already visible.
- Back and forward navigation restores history while a reveal or hero sequence would otherwise run.
- First visit versus revisit with cached assets and images.
- An image loads from cache immediately or loads slowly.
- A touch device reports no hover capability.
- A keyboard user focuses a card that also has hover styling.
- The user types rapidly in search while results refresh.
- Catalog data refreshes while reveals or stagger are active.
- A dialog or the mobile menu opens and closes repeatedly.
- The viewport resizes to desktop while the mobile menu is open.
- A route change occurs during an in-progress animation.
- The page is viewed at 200% zoom.
- The language is switched while an overlay or reveal is active.
- Content is visible without scripting and hidden animation states are never applied.
- Mobile browser chrome expands, collapses, or exposes safe-area insets.
- The device rotates while the mobile menu is open.
- An external keyboard is used on a phone or tablet.
- A route change occurs while the mobile menu is open.
- Menu content is longer than the visible viewport.
- Dialog content is longer than the visible viewport.
- The page scrollbar disappears when an overlay opens.
- A tooltip opens inside a modal.
- A trigger inside a modal would open a second modal; the current modal closes first and no modal-on-modal stacking is required.
- A non-modal surface is dismissed by outside interaction where applicable.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Motion values MUST be centrally defined and consistent across surfaces; no arbitrary per-surface values may be scattered in the interface.
- **FR-002**: Motion MUST use only the categories permitted by Constitution v2.0.0; no new category may be introduced.
- **FR-003**: Only properties that do not cause layout may animate. Opacity and transform are the default; other non-layout properties permitted by Constitution v2.0.0 require performance verification, and a subtle elevation shadow is a narrow exception. Layout properties are prohibited.
- **FR-004**: Reduced motion MUST provide the final state immediately; scrolling MUST fall back to automatic behavior; runtime preference changes MUST be respected.
- **FR-005**: The first render MUST be visible. Any hidden pre-animation state MUST be applied only after the interface is interactive, and the experience MUST remain safe without scripting.
- **FR-006**: Reveals MUST run once per page load. Any full page load at the top of the page counts as a fresh load, including a manual browser reload, and no cross-load persistence is used. Hash destinations, history restores, reduced motion, and sections already visible MUST show the final state immediately.
- **FR-007**: Stagger MUST apply only to the initial reveal, never to data refresh, re-entry, or keystrokes.
- **FR-008**: The hero MUST sequence once per fresh top-of-page load, with no autoplay, loop, or attention-seeking repetition. A manual browser reload at the top counts as a fresh load; no cross-load persistence is used.
- **FR-009**: Hover effects MUST apply only to fine pointers; keyboard and touch MUST have parity; hover MUST never be the only access path.
- **FR-010**: Cards MUST show lift or zoom and border emphasis on hover and keyboard focus without layout shift.
- **FR-011**: Buttons and icon controls MUST show press feedback; the saved-state pop MUST occur only when the state changes.
- **FR-012**: Navigation MUST indicate the active destination without moving layout.
- **FR-013**: Below-the-fold images MUST fade in on load with dimensions reserved and no layout shift. The above-the-fold image that determines LCP MUST render immediately with no fade-in.
- **FR-014**: Overlay surfaces MUST be classified as modal or non-modal. Modal surfaces include the generic dialog, confirmation or danger dialog, disclosure dialog, explanation dialog, and mobile navigation drawer. Non-modal surfaces include tooltips and popovers. Browser-native select menus are outside the animation scope.
- **FR-015**: Modal backdrop and panel MUST enter within the approved overlay range; top-layer stacking and backdrop behavior MUST be preserved; no layout shift may occur.
- **FR-016**: Modal exit MUST reverse the entrance within the approved overlay range and MUST NOT delay focus restoration or leave inert, hidden-from-assistive-technology, or scroll state inconsistent; reduced motion MUST close instantly.
- **FR-017**: Modals MUST move focus inside, trap it, close on Escape, and return focus to the trigger when the trigger is still connected; background content MUST be inert and body scroll MUST be locked.
- **FR-018**: A tooltip inside a modal MUST stay above it without capturing focus and MUST dismiss independently. Modals MUST NOT stack on modals; opening another modal requires closing the current one first.
- **FR-019**: Long modal content MUST scroll internally, the close control MUST remain reachable, and no horizontal scroll may appear.
- **FR-020**: Tooltips and non-modal popups MUST NOT trap focus, lock scroll, capture pointer input, or make the background inert. They MUST dismiss on Escape and on blur or outside interaction. Interactive popups MUST be keyboard reachable and MUST return focus to the trigger.
- **FR-021**: The mobile menu and its backdrop MUST enter within the approved overlay range; focus MUST move to the first item; background content MUST be inert; body scroll MUST be locked.
- **FR-022**: The mobile menu MUST close on route change and breakpoint change, restoring focus and page interactivity.
- **FR-023**: A mobile menu exit MUST reverse the entrance within the approved overlay range and MUST NOT delay focus restoration or leave inert, hidden-from-assistive-technology, or scroll state inconsistent; reduced motion MUST close instantly.
- **FR-024**: Mobile menu items MUST NOT stagger by default. Any stagger MUST follow the approved range and MUST be instant under reduced motion.
- **FR-025**: The mobile menu trigger MUST always be visible and reachable; access MUST NOT be hover-only; long menu content MUST scroll internally.
- **FR-026**: Mobile MUST be treated as first-class. Motion MUST be verified at 360, 768, 1024, and 1440 px and at 200% zoom with no horizontal scrolling.
- **FR-027**: Touch users MUST receive full parity; hover-only effects MUST be absent; 44 px minimum targets and focus-visible parity for external keyboards MUST be preserved.
- **FR-028**: Carousels MUST keep native touch scrolling and momentum; no scripted animation may fight, block, or hijack touch scrolling; reduced motion MUST use automatic scroll behavior.
- **FR-029**: Back-to-top MUST respect safe-area insets and MUST NOT cover primary actions or content.
- **FR-030**: No heavy scroll listeners may be introduced; INP and CLS MUST NOT regress on a mid-range mobile device.
- **FR-031**: Overlays MUST fill the visible viewport without clipping by mobile browser chrome; no background scroll may occur behind overlays.
- **FR-032**: Entrance animations MUST NOT re-trigger on orientation change or resize.
- **FR-033**: Route transitions are out of scope for this release; no route transition animation may be delivered.
- **FR-034**: The logo MUST NOT animate.
- **FR-035**: Prohibited motion includes parallax, marquee, autoplay of motion or rotating content, scroll hijacking, infinite attention-seeking motion, and layout animation. The narrow functional progress exception defined by Constitution v2.0.0 is the only allowed exception.
- **FR-036**: The bundle budget MUST be measured; only the animation capabilities required by the approved recipes may be loaded.
- **FR-037**: Existing motion tests MUST be updated deliberately, not silenced; new coverage MUST protect the added behavior, including modals, popups, and the mobile menu.
- **FR-038**: Any new user-facing copy MUST exist in English and Spanish; no hardcoded text may be introduced.
- **FR-039**: CLS and INP MUST show no regression against a measured baseline.
- **FR-040**: All motion MUST stay within the categories and ranges approved by Constitution v2.0.0; no prohibited recipe may be delivered.

### Overlay Behavior Requirements

Modal surfaces:

- **Entrance**: The backdrop fades and the panel fades or translates within the approved overlay range; there is no layout shift; top-layer and backdrop behavior are preserved.
- **Exit**: The backdrop fades and the panel reverses the entrance within the approved overlay range. The exit MUST NOT delay focus restoration, leave the page inert, or leave body scroll locked. Reduced motion closes instantly.
- **Focus**: Focus moves inside the dialog, is trapped, Escape closes, and focus returns to the trigger when the trigger is still connected.
- **Background**: Background content is inert or hidden from assistive technology, and body scroll is locked while open. No background scroll occurs, and content does not jump when the scrollbar disappears.
- **Stacking**: A tooltip inside a modal preserves top-layer order above the modal but never captures focus. Modals do not stack on modals.
- **Content**: Long dialogs scroll internally, the close control remains reachable, and no horizontal scroll appears.
- **Reduced motion**: No entrance or exit animation; state changes are immediate.

Non-modal surfaces:

- Tooltips and popovers MUST NOT trap focus, lock body scroll, or make the background inert.
- They dismiss on Escape and on blur or outside interaction, and never capture pointer input.
- If a popup contains interactive content, it is keyboard reachable, never hover-only, and returns focus to the trigger.
- Reduced motion shows the surface immediately.

### Mobile Experience Requirements

- Motion MUST be verified at 360, 768, 1024, and 1440 px and at 200% zoom, with no horizontal scrolling.
- Hover-only effects MUST be disabled on touch; every action MUST remain reachable by tap.
- 44 px minimum targets and focus-visible parity for external keyboards MUST be preserved.
- Native scroll-snap and touch momentum MUST be preserved in carousels; no scripted animation may fight, block, or hijack touch scrolling; reduced motion uses automatic behavior.
- Back-to-top MUST remain within safe-area insets and MUST NOT cover primary actions or content.
- Heavy scroll listeners MUST be avoided; observation or styling where possible; INP and CLS MUST NOT regress on a mid-range mobile device.
- Overlays MUST fill the visible viewport without clipping by mobile browser chrome; no background scroll may occur behind overlays.
- Entrance animations MUST NOT re-trigger on orientation change or resize.
- Reduced motion MUST apply immediately on mobile as well.

### Mobile Menu Behavior Requirements

- **Trigger**: A persistent menu button exposes its expanded state; opening moves focus into the menu; Escape closes; focus returns to the trigger; focus is trapped and background content is inert.
- **Entrance**: The panel slides or fades from the inline-end edge (right in left-to-right layouts) within the approved overlay range; the backdrop fades within the same range; no layout shift occurs; top-layer and backdrop behavior are preserved.
- **Exit**: The panel reverses the entrance within the approved overlay range and the backdrop fades within the same range. The exit MUST NOT delay focus restoration or leave inert, hidden-from-assistive-technology, or body-scroll state inconsistent. Reduced motion closes instantly.
- **Route and breakpoint changes**: The menu closes on route change and when crossing to the desktop breakpoint, without visual glitches, re-opening, or leaving the page inert or scroll-locked.
- **Scroll**: Body scroll is locked while open, and content does not jump when the scrollbar disappears.
- **Menu items**: No stagger by default to keep the experience calm. If stagger is used, it MUST stay within the approved stagger range, cover a maximum of 6 items, run only on open, and be instant under reduced motion.
- **Reduced motion**: The menu opens and closes instantly, with no slide or fade.
- **Reachability**: The trigger is always visible and reachable on mobile; no hover-only access; long menu content scrolls internally without moving the page.

### Non-Functional Requirements

- **Accessibility**: WCAG 2.2 AA, visible focus, and existing target sizes are preserved.
- **Responsive coverage**: 360, 768, 1024, and 1440 px; 200% zoom; no new horizontal scrolling.
- **Performance**: Non-layout properties only, no layout thrashing, no per-keystroke animation, and no heavy scroll handlers. INP and CLS are measured on the mobile baseline (4× CPU / Slow 4G emulation) at 360 and 768 px against the pre-change baseline, with INP p75 within +10% and CLS within +0.01; absolute CLS stays at or below 0.1.
- **Security**: The animation layer introduces no network calls, dynamic evaluation, or storage.
- **Maintainability**: Motion values are centralized and reused, not duplicated per surface.

### Out of Scope

- Level 3 in full, including parallax, spring or bounce used as attention-seeking effects, glow, neon, marquees, autoplay of motion or rotating content, scroll hijacking, list-height animation, and logo animation.
- Layout animation, 3D, background video, and page-loaders.
- Animation of browser-native select menus.
- Route transition animation (the category remains permitted by Constitution v2.0.0 but is not delivered in this release).
- Backend, API, data, security, or new product capabilities.
- New user journeys or content.

### Delivery Phases

- **Phase 1 (Level 1)**: Micro-interactions, hover-lift and zoom, press feedback, saved-state feedback, image fade-in, modal and popup surfaces, mobile navigation menu, tooltip and back-to-top entrances, and active navigation indication.
- **Phase 2 (Level 2)**: Section reveals, grid stagger, and hero sequence.

Both phases ship within this specification. Level 2 depends on the centralized values and interaction foundation delivered in Level 1 but remains independently testable.

### Key Entities

No new data entities are introduced. Motion values and recipes are design constraints, not persisted data.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of animated surfaces use the centralized motion values.
- **SC-002**: Reduced motion never plays essential animation and always reaches the final state.
- **SC-003**: Zero layout-property animations; CLS stays within +0.01 of the mobile baseline at 360 and 768 px and never exceeds 0.1 absolute.
- **SC-004**: Keyboard and touch parity; no hover-only behavior remains.
- **SC-005**: Motion tests pass or are deliberately updated with documented justification.
- **SC-006**: Bundle delta stays within the budget defined in the implementation plan.
- **SC-007**: On the mobile baseline (4× CPU / Slow 4G emulation) at 360 and 768 px, INP p75 stays within +10% and CLS within +0.01 of the baseline; absolute CLS stays at or below 0.1.
- **SC-008**: No prohibited recipe appears in the delivered experience.
- **SC-009**: The mobile menu passes every mobile menu acceptance scenario.
- **SC-010**: Modal and popup surfaces pass focus, inert, scroll-lock, Escape, exit, and reduced-motion scenarios.
- **SC-011**: A tooltip inside a modal keeps its stacking above the modal and dismisses independently; no modal-on-modal stacking is delivered.

## Assumptions

- Constitution v2.0.0 will be ratified before implementation planning begins.
- The approved animation dependency is authorized by the constitutional amendment; the concrete library choice belongs to the implementation plan and ADR 0012.
- Simple micro-interactions remain preferred in the lightest available implementation mechanism; no dependency is added for an effect that does not require one.
- No backend, API, data, or product capability changes are introduced.
- The sibling project is architectural inspiration only; its timing values are not adopted.
- Existing motion tests are a contract and will be updated deliberately when behavior changes.
- Motion ranges and defaults are governed by Constitution v2.0.0; the default guidance is non-normative and canonical values remain centralized.
- The feature adds no new user journeys, content, or product capabilities; it polishes existing surfaces only.
- Reduced motion reflects the operating-system preference and, where supported, runtime changes without a reload.

**Dependency Note**: Requires Constitution v2.0.0 and ADR 0012.
