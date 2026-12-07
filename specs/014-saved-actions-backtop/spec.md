# Feature Specification: Saved Actions and Back-to-Top

**Feature Branch**: `feat/014-saved-actions-backtop`

**Created**: 2026-12-07

**Status**: Draft

**Input**: Redesign the Saved page so membership actions use the existing circular icon controls instead of text buttons, equalize the mobile width of the bulk destructive actions, and add the existing floating back-to-top control to every incremental list surface (catalog category pages, search results, and Saved). Record the refinements to earlier Feature 007 and Feature 013 clauses.

## Overview and Scope

Feature 014 is a presentation and interaction refinement of surfaces that already exist. It does not add a business capability, a data source, a route, or a stored preference. It has three parts:

1. **Saved membership actions** — On the Saved page, each entry currently exposes a text "Remove" button for the current collection and a text add/remove button for the other collection. These are replaced by the circular, icon-only membership controls already used on the title detail page: a bookmark for Watchlist and a heart for Favorites, filled when membership is active. Membership logic, persistence, pending state, announcements, and capability gating stay owned by Feature 007.
2. **Bulk destructive actions** — The "Delete watchlist/favorites" and "Delete all saved titles" text buttons keep their current behavior and copy but share equal width and stack full-width on mobile, for the initial pair and the confirmation pair, in both collections.
3. **Back-to-top control** — The existing floating, icon-only back-to-top control is added to the incremental list surfaces: catalog category pages, search results, and Saved. It appears once the document has scrolled at least one viewport height and is independent of any sticky navigation.

### In Scope

- Icon-only, circular, 44×44 membership controls on every readable and degraded Saved entry, for both Watchlist and Favorites, in both directions (current-collection removal and other-collection add/remove).
- Tooltip, accessible name, pressed state, pending state, duplicate-submit prevention, single announcement, and focus-after-removal for those controls.
- Equal-width, full-width-on-mobile layout for the two bulk destructive buttons and for the confirmation/cancel pair, in both collections.
- The existing floating back-to-top control on catalog category pages (`/browse/movies|tv-shows/popular|top-rated`), search results (`/search` with a valid query), and Saved (`/saved/watchlist|favorites`), with a one-viewport visibility threshold.
- Accessibility, localization (English and Spanish), reduced-motion, and responsive obligations for all three parts.
- An explicit refinement record for the affected clauses of Feature 007 and Feature 013.

### Out of Scope

- Any change to saved-title data, storage format, persistence, recovery, capability gating, query keys, counts, ranking, pagination size, provider calls, or backend behavior.
- Save controls on catalog, discovery, or search result cards (Feature 007 FR-005 remains in force).
- Converting the bulk destructive actions to icons.
- Changing "Show more" into a different control or changing its copy or announcement.
- New routes, query parameters, address or history changes, or a new scroll threshold preference.
- Adding back-to-top to Home, Settings, or the Browse landing beyond the behavior Feature 013 already defines.
- New runtime dependencies, icon libraries, or a second floating-control implementation.
- Changing the title link, collection navigation links, storage notice, or any empty/loading/error/recovery copy.

## Clarifications

### Session 2026-12-07

- Q: Should the current-collection removal control keep the generic "Remove {title}" accessible name? → A: No. To satisfy the requirement that an icon-only control carry its action, title, and collection in text, the current-collection removal control uses the collection-aware names that already exist ("Remove {title} from watchlist" / "Remove {title} from favorites") and the matching tooltips. The generic removal string is no longer used by these controls.
- Q: Are both membership directions always shown? → A: For readable and degraded entries, yes: the current-collection control and the other-collection control both appear. For unreadable entries, only the current-collection removal control appears, exactly as today.
- Q: Does the back-to-top control appear while the Saved page is empty, loading, or in recovery, or while search shows its initial guidance? → A: It is driven purely by the one-viewport scroll threshold. Short states do not reach the threshold, so it stays hidden. On Search it is additionally never rendered in the initial guidance state (`activeQuery.validity !== 'valid'`), regardless of scroll position. The Saved page has no guidance state; its short states naturally stay below the threshold.
- Q: Is the one-viewport threshold the same rule as the Browse landing and detail pages? → A: No. Browse and Detail keep their own rule (visible while the sticky section navigation is pinned). Category, Search, and Saved use the one-viewport scroll threshold because they have no sticky section navigation. Both rules are documented so they are not conflated.
- Q: Do the bulk destructive buttons share a single confirmation state? → A: No. The existing two-step confirmation (`collection` vs `all`) and cancel behavior are unchanged; only the layout width changes.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Manage membership from a saved entry with clear icon controls (Priority: P1)

A visitor opens Watchlist or Favorites. Each entry shows a selected bookmark (Watchlist) or heart (Favorites) to remove it from the current collection, plus the other collection's icon to add or remove the title there. Activating a control updates membership in place, shows pending and selected state, and announces the result once. Removing the last visible entry moves focus sensibly instead of dropping it.

**Why this priority**: This is the primary requested change and the reason the Detail page icon pattern is being reused on Saved.

**Independent Test**: With seeded Watchlist and Favorites entries, activate each control in both collections, verify the resulting membership, the selected/unselected icon state, the tooltip and accessible name, the pending/disabled state, exactly one announcement, and focus after removal.

**Acceptance Scenarios**:

1. **Given** a Watchlist entry, **When** it renders, **Then** the current-collection control is a selected bookmark with a localized tooltip and an accessible name that says the title is removed from the watchlist, and the other control is a heart whose tooltip and accessible name identify adding to or removing from favorites.
2. **Given** a Favorites entry, **When** it renders, **Then** the mapping is reversed: selected heart for the current collection and bookmark for Watchlist, with collection-aware tooltips and accessible names.
3. **Given** any membership control, **When** it is activated, **Then** the entry's membership changes accordingly, the icon's filled/selected state and pressed state reflect the result, and exactly one success announcement is produced.
4. **Given** a membership mutation is in progress, **When** the control is activated again, **Then** the control exposes a busy state, is not operable, and no duplicate mutation or duplicate announcement occurs.
5. **Given** a membership mutation fails, **When** it settles, **Then** the control returns to its previous state and exactly one failure announcement is produced.
6. **Given** an entry is removed from the current collection, **When** the list updates, **Then** focus moves to the next entry's current-collection control, or to the page heading when the collection becomes empty, and the move is announced once.
7. **Given** an unreadable entry, **When** it renders, **Then** only the current-collection removal control is shown and the other-collection control is absent.
8. **Given** a degraded entry whose details are temporarily unavailable, **When** it renders, **Then** both membership controls remain available.

---

### User Story 2 - Return to the top of a long list (Priority: P2)

A visitor has scrolled through several batches of titles on a category page, search results, or Saved. Once the page is at least one viewport tall and the visitor has scrolled a full viewport, a floating icon-only control appears. One activation returns to the top, puts focus on the page heading, and the control hides. The address and history do not change.

**Why this priority**: Long incremental lists make the header and filters expensive to reach. The control already exists on other surfaces and must be added consistently.

**Independent Test**: On each of the three surface types, scroll to just below and just above one viewport height, verify show/hide, activate by pointer and keyboard, and verify top position, heading focus, unchanged address/history, and reduced-motion behavior.

**Acceptance Scenarios**:

1. **Given** a catalog category page, a valid search result list, or a Saved collection, **When** the document is at the top or scrolled less than one viewport height, **Then** no back-to-top control is shown.
2. **Given** the same surface, **When** the document has scrolled at least one viewport height, **Then** exactly one floating back-to-top control is shown.
3. **Given** the control is shown, **When** it is activated, **Then** the document returns to the top, focus moves to the page heading, the control hides once the top is reached, and the address and history are unchanged.
4. **Given** a reduced-motion preference, **When** the control is activated, **Then** the return is immediate or non-animated.
5. **Given** the Search page shows its initial guidance state because no valid query is active, **When** the visitor scrolls, **Then** the control is not rendered.
6. **Given** the Browse landing or a title detail page, **When** it renders, **Then** its existing pinned-navigation visibility rule is unchanged.
7. **Given** the viewport is resized across the one-viewport threshold, **When** the layout settles, **Then** the control's visibility matches the new threshold.

---

### User Story 3 - Destructive bulk actions are easy to target on mobile (Priority: P2)

A visitor on a phone opens the manage area of Watchlist or Favorites. The two destructive buttons ("Delete watchlist/favorites" and "Delete all saved titles") are the same width and each spans the available width, stacked vertically. After choosing one, the confirmation and cancel buttons follow the same equal-width, full-width rule. From the small breakpoint upward, they may sit side by side as today.

**Why this priority**: The current uneven widths make the destructive pair harder to scan and tap consistently on mobile, and the change is low-risk and layout-only.

**Independent Test**: At a width below and at/above the small breakpoint, in both collections, open the manage area in its initial, collection-confirm, and all-confirm states and measure the button widths and wrapping; verify copy and confirmation behavior are unchanged.

**Acceptance Scenarios**:

1. **Given** a viewport narrower than the small breakpoint, **When** the manage area shows the initial pair, **Then** both destructive buttons share the same width and each spans the available width, stacked.
2. **Given** the same width, **When** either confirmation state is shown, **Then** the confirm and cancel buttons follow the same equal-width, full-width rule.
3. **Given** a viewport at or above the small breakpoint, **When** the manage area renders, **Then** the buttons may sit in a row and no existing copy, order, confirmation step, or deletion behavior changes.
4. **Given** Watchlist or Favorites, **When** the manage area renders, **Then** the same width rule applies symmetrically.

---

### User Story 4 - Use both changes with keyboard, screen reader, zoom, and either language (Priority: P3)

A visitor who uses a keyboard, a screen reader, 200% zoom, a narrow viewport, long Spanish labels, or reduced motion can operate every membership control, the bulk buttons, and the back-to-top control without losing focus, content, or meaning.

**Why this priority**: Both changes touch primary controls; they must meet the accessibility, localization, and responsive standards that govern every Walplay surface.

**Independent Test**: Exercise both surfaces with keyboard only, with a screen reader, at 360, 768, 1024, and 1440 CSS px, at 200% zoom, in English and Spanish, and with reduced motion, and run automated accessibility checks.

**Acceptance Scenarios**:

1. **Given** a keyboard-only visitor, **When** they tab through a Saved entry, **Then** every membership control is reachable in logical order with visible focus, no keyboard trap, and no focus theft on load or on state change.
2. **Given** a screen reader, **When** a membership control is focused, **Then** its accessible name conveys the action, title, and collection, and its pressed and busy states are exposed.
3. **Given** a membership control, **When** it is measured, **Then** its interactive target is at least 44 by 44 CSS pixels.
4. **Given** the back-to-top control, **When** it appears, **Then** it does not steal focus, is reachable in logical order, has a visible focus indicator, and provides a 44×44 CSS pixel target.
5. **Given** 360, 768, 1024, or 1440 CSS px width, or 200% zoom, **When** either surface renders, **Then** there is no page-level horizontal scrolling, no clipped text, no overlapping controls, and the floating control does not cover essential content or controls.
6. **Given** the interface language is English or Spanish, **When** either surface renders, **Then** every tooltip, accessible name, bulk label, and back-to-top name is localized with no raw translation keys and no untranslated fallback.

---

### Edge Cases

- A readable entry is removed from the current collection while the other-collection control is busy: the entry leaves the list, and the pending other-collection action must not announce after the entry is gone or corrupt focus movement.
- Removing the last entry in a collection: focus moves to the page heading, and a single announcement describes the result.
- The collection becomes empty and later gains entries: membership controls render their correct initial selected state.
- An entry's details are refreshing or degraded: both controls remain available with the stored snapshot, exactly as Feature 007 defines.
- An unreadable entry: only current-collection removal is shown; no other-collection control or duplicate announcement appears.
- The same title exists in both collections: each collection's selected icon is correct; adding to the other collection updates only that collection.
- A storage failure or session-only fallback: exactly one failure or session-only announcement is produced, not one per control.
- The visitor activates a membership control repeatedly while pending: no duplicate mutation, no duplicate announcement, and the control becomes operable again after settling.
- The visitor removes an entry and immediately tabs: focus is already on the next entry's current-collection control or the page heading, not on a removed element.
- A saved title's snapshot is not found in the catalog: the title text and membership controls still work from the saved data.
- The page is shorter than one viewport: back-to-top never appears.
- Scrolling exactly at the threshold: the control's state is deterministic and does not flicker at the boundary.
- Rapid scroll or resize across the threshold: the control settles to the correct visibility without duplicate rendering or layout shift.
- The Search page is in its initial guidance state or shows an invalid-query message: back-to-top is not rendered.
- A valid search has no results or an error: the page is short and stays below the threshold; if it is long enough to scroll a viewport, the control follows the same rule as results.
- The visitor activates back-to-top during a pending list update: the page returns to the top, focus reaches the heading, and no stale focus or announcement remains.
- The interface language switches while the control is visible: its accessible name updates.
- Spanish labels are longer than English: the bulk buttons still share width and wrap without clipping; tooltips remain readable.
- 200% zoom or a narrow viewport: the floating control stays reachable, does not overlap the manage controls, and causes no horizontal overflow.

## Requirements *(mandatory)*

### Functional Requirements

#### Saved membership actions

- **FR-001**: On the Saved page, every readable or degraded entry MUST present the current-collection membership control and the other-collection membership control. The current-collection control MUST remove the title from the collection it is displayed in. The other-collection control MUST add or remove the title from the opposite collection without leaving the Saved page.
- **FR-002**: The controls MUST use the presentation established by the title detail page: a bookmark for Watchlist and a heart for Favorites, filled and visually selected while the title belongs to that collection, with the selected state exposed programmatically.
- **FR-003**: The current-collection removal control MUST use the collection-aware action text already available for that collection ("Remove from watchlist" / "Remove from favorites") as its tooltip, and an accessible name that states the action, the title, and the collection. It MUST NOT use the generic "Remove" or "Remove {title}" naming.
- **FR-004**: The other-collection control MUST use the opposite collection's add or remove action text as its tooltip, and an accessible name that states the action, the title, and the target collection.
- **FR-005**: Each control MUST convey its action and state through text available to assistive technology (accessible name and tooltip) and through its pressed state, and MUST NOT rely on the icon shape or color alone to communicate membership.
- **FR-006**: While a membership mutation is pending, its control MUST expose a busy state, MUST be non-operable, and MUST block duplicate submission. A synchronous local write MUST still set and clear the busy state and block re-entry for its duration.
- **FR-007**: Each membership interaction MUST produce exactly one success or failure announcement, through a single live region, with no duplicate announcements when both controls are present and no announcement for an interaction that did not occur.
- **FR-008**: When an entry is removed from the current collection, focus MUST move to the next entry's current-collection control, or to the page heading when the collection becomes empty, and the move MUST be announced once.
- **FR-009**: An unreadable entry MUST keep removal-only behavior, showing the current-collection removal control and no other-collection control. A degraded entry whose details are temporarily unavailable MUST keep both controls.
- **FR-010**: The feature MUST reuse the existing saved-title membership behavior, persistence, capability gating, duplicate and already-present handling, failure messages, session-only fallback, and recovery behavior. It MUST NOT introduce a second membership model or duplicate the storage logic.

#### Bulk destructive actions

- **FR-011**: The bulk destructive actions on Saved MUST remain text buttons ("Delete watchlist/favorites" and "Delete all saved titles") and MUST NOT be converted to icon-only controls.
- **FR-012**: Below the small breakpoint, the initial destructive pair MUST share equal width and each MUST span the available content width, stacked vertically. This rule MUST apply to Watchlist and Favorites symmetrically.
- **FR-013**: Below the small breakpoint, the confirmation pair (confirm delete and cancel) MUST follow the same equal-width, full-width, stacked rule.
- **FR-014**: At or above the small breakpoint, the buttons MAY sit in a row. The feature MUST NOT change their copy, order, two-step confirmation flow, cancel behavior, announcements, or deletion result.

#### Back-to-top control

- **FR-015**: The existing floating, icon-only back-to-top control MUST be rendered on catalog category pages, on Search when a valid query is active, and on Saved collections. It MUST be a single instance per page, mounted at the page level and not inside a result list.
- **FR-016**: The control MUST be hidden at the top of the document and MUST become visible once the document has scrolled at least one viewport height. Visibility MUST be re-evaluated on scroll and on resize.
- **FR-017**: The control MUST NOT be rendered on the Search page while the initial guidance state is shown (no valid query). It MUST NOT be rendered on Home or Settings.
- **FR-018**: Activating the control MUST return the document to the top. It MUST NOT change the address, add a browser history entry, or alter result, collection, or query state.
- **FR-019**: After activation, focus MUST move to the page heading without scrolling the page away from the top.
- **FR-020**: The control MUST respect the visitor's reduced-motion preference; the return MUST fall back to an immediate or non-animated change.
- **FR-021**: The Browse landing and title detail pages MUST keep their existing back-to-top behavior, including the pinned-section-navigation visibility rule. The one-viewport rule applies only to the three incremental list surfaces.
- **FR-022**: The catalog category page MUST reuse the existing catalog back-to-top name. Search and Saved MUST each use a localized back-to-top name available in English and Spanish.
- **FR-023**: The control MUST NOT cover essential content or controls and MUST NOT cause page-level horizontal scrolling at 360, 768, 1024, or 1440 CSS px width or at 200% zoom.

#### Accessibility, localization, and preserved behavior

- **FR-024**: Every new or changed control MUST be operable by keyboard in a logical focus order, MUST show a visible focus indicator, and MUST NOT create a keyboard trap or steal focus on load or when it appears.
- **FR-025**: Every membership control and the back-to-top control MUST provide an interactive target of at least 44 by 44 CSS pixels.
- **FR-026**: The Saved page MUST keep one page-level heading and its existing heading hierarchy, list semantics, collection navigation, and landmark names.
- **FR-027**: Every tooltip, accessible name, bulk label, status message, and back-to-top name owned or changed by this feature MUST be externalized and available in English and Spanish, with no raw translation keys and no untranslated fallback.
- **FR-028**: The feature MUST preserve saved-title data, storage format, recovery, capability gating, counts, batch size, query keys, ranking, provider behavior, and backend behavior.
- **FR-029**: The feature MUST preserve the title link, collection navigation links, "Show more", storage notice, empty/loading/error/recovery states, and all copy not explicitly changed by this feature.
- **FR-030**: The feature MUST NOT add save controls to catalog, discovery, or search result cards, and MUST NOT introduce new runtime dependencies or icon libraries.

### Key Entities *(include if feature involves data)*

- **Saved Entry Membership Control**: An icon-only control inside a Saved entry that targets one collection for that title. Attributes: target collection, action (add or remove), current membership and pressed state, pending state, tooltip, accessible name, hit area, and focus target after removal.
- **Bulk Destructive Action Pair**: The two text actions that clear the current collection or all saved titles, and their confirmation/cancel pair. Attributes: action, confirmation stage, equal-width mobile layout, and unchanged copy.
- **Incremental List Surface**: A page that appends results in batches: a catalog category page, a valid search result list, or a Saved collection. Attributes: paging control, page heading, and whether a valid query or collection is active.
- **Back-to-Top Control**: The existing floating icon-only control. Attributes: label, visibility threshold, focus destination, reduced-motion behavior, and hit area.
- **Page Heading Focus Target**: The single page-level heading that receives focus after back-to-top activation and when a collection becomes empty.

## Supersession and Refinement Record

### Feature 013 — Explore Section Navigation

Feature 013 governs the Browse landing and detail page section navigation and their back-to-top control.

- **FR-042** and the "Out of Scope" bullet that excludes a back-to-top control on category list pages, Search, and Saved are **refined**: the control now renders on catalog category pages, Search with a valid query, and Saved. The exclusion of Home and Settings remains in force.
- **FR-036–FR-041** and every other Feature 013 clause remain in force unchanged for the Browse landing and title detail pages. In particular, those surfaces keep the **pinned-section-navigation** visibility rule.
- The three incremental list surfaces use a **one-viewport scroll threshold** instead of pinned-navigation visibility because they have no sticky section navigation. These two rules are distinct and MUST NOT be conflated.
- If a future change appears to conflict with Feature 013's remaining contract, the conflict MUST be resolved in favor of Feature 013 unless a new specification records an explicit supersession.

### Feature 007 — Watchlist and Favorites

Feature 007 governs saved membership, persistence, feedback, pending state, and accessibility.

- **FR-013** is **refined for the Saved page per-entry membership actions**: controls MAY present membership with an icon and selected state instead of a visible text label, provided the action and state are carried by a localized tooltip, an accessible name containing the title and collection, a pressed state, a pending state, and a single announcement. The requirement that a change is announced once remains.
- **FR-030** is **refined for the Saved page per-entry membership actions**: the controls MAY be visually icon-only, but each MUST have a distinct accessible name that identifies the action and the target collection; a generic "Save" name remains forbidden.
- **FR-086** is **refined for the Saved page per-entry membership actions**: the "MUST NOT rely on an icon alone" clause is satisfied by the localized tooltip and the accessible name that includes the title and collection. The control MUST NOT communicate membership through the icon or color alone.
- **FR-005** (no save controls on catalog, discovery, or search result cards), **FR-019** (the other-collection action names its target), **FR-020** (pending state and duplicate prevention), and **FR-083** (focus after removal) remain in force unchanged.
- The title detail page icon controls from Feature 011 are the precedent for this presentation. They are reused, not superseded.

### Constitution alignment note

Constitution Principle XIV states that meaningful information MUST NOT be communicated exclusively through icons, colors, or visual positioning. This feature treats the icon controls as compliant because each control exposes the action and state in text through a localized tooltip and an accessible name containing the title and collection, plus a programmatic pressed state and a single live announcement. If governance review considers a visually icon-only membership action to be a formal exception to Principle XIV, an ADR or exception record MUST be created and approved before implementation. This is flagged here so it is not decided silently.

No data model, storage, route, provider, ranking, count, or backend contract is superseded.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: In 100% of tested Saved entries, both membership directions are present for readable and degraded entries, and only removal is present for unreadable entries.
- **SC-002**: In 100% of tested membership activations in both collections, membership changes correctly, the selected/pressed state and filled icon match the result, and exactly one success announcement is produced.
- **SC-003**: In 100% of tested membership controls, the accessible name states the action, title, and collection, and the tooltip is localized; no control uses the generic removal name.
- **SC-004**: In 100% of tested pending interactions, exactly one busy state is exposed, re-entry is blocked, and no duplicate mutation or announcement occurs.
- **SC-005**: In 100% of tested removals, focus lands on the next entry's current-collection control or the page heading, with one announcement and no focus loss.
- **SC-006**: In 100% of tested mobile widths below the small breakpoint, the initial destructive pair and the confirmation pair share equal width, fill the available width, and stack; at or above the breakpoint no copy, order, confirmation, or deletion behavior changes.
- **SC-007**: In 100% of tested category, valid-search, and Saved pages, back-to-top is hidden below one viewport of scroll and visible at or above it, and exactly one instance exists per page.
- **SC-008**: In 100% of tested back-to-top activations, the document returns to the top, focus moves to the page heading, the address and history are unchanged, the control hides, and reduced-motion behavior is respected.
- **SC-009**: Back-to-top is never rendered on the Search initial guidance state, Home, or Settings; Browse landing and Detail keep their pinned-navigation visibility rule in 100% of tested cases.
- **SC-010**: 100% of tested keyboard-only journeys reach every membership and back-to-top control in logical order with visible focus, no keyboard trap, and no focus theft; every control provides at least a 44×44 CSS pixel target.
- **SC-011**: 100% of tested English and Spanish renders show localized tooltips, accessible names, bulk labels, and back-to-top names with zero raw keys and no untranslated fallback.
- **SC-012**: Zero tested states at 360, 768, 1024, or 1440 CSS px width or at 200% zoom produce page-level horizontal scrolling, clipped bulk labels, overlapping controls, or a floating control that covers essential content.
- **SC-013**: Automated accessibility evaluation reports zero critical or serious violations on both surfaces, and manual keyboard and screen-reader checks pass under WCAG 2.2 Level AA.
- **SC-014**: In 100% of tested cases, saved data, storage, recovery, capability gating, counts, batch size, query keys, ranking, provider behavior, title links, collection navigation, "Show more", and storage notice are unchanged.

## Assumptions

- The Detail page's circular icon control and saved-title membership hook are the reference implementation and can be reused without changing membership behavior.
- The controls and the floating button reuse the existing semantic color, spacing, and focus tokens and the existing circular-control treatment; the feature introduces no new visual language.
- The existing localized action and accessibility strings for add/remove in each collection are reused for tooltips and accessible names; only the generic "Remove" name is retired for these controls.
- The small breakpoint is the existing project breakpoint (the `sm` breakpoint); no new breakpoint token is introduced.
- The one-viewport visibility threshold is evaluated from the current viewport height, so mobile, tablet, desktop, and zoom changes are reflected without a stored preference.
- The Saved page heading is present with the same identifier the back-to-top control uses everywhere else, so no new focus plumbing is required.
- Search is considered to have results only when the active query is valid; the initial guidance state is short and must not render the control.
- The feature adds no entity, data store, provider call, route, request, storage, recommendation, or personalization behavior.
- jsdom can verify structure, names, classes, and interactions, but cannot prove real fixed positioning, equal rendered widths, actual hit-area dimensions, tooltip placement, touch behavior, or zoom; those require manual real-browser verification.

## Current Implementation Findings

Verified in the repository on 2026-12-07. These findings describe the current implementation and are not requirements.

- The Saved page composes a collection section with a page heading, collection navigation, list, "Show more", manage area, and storage notice. Removing the last entry already moves focus to the page heading.
- `SavedEntryActions` currently renders a text "Remove" button for the current collection and a text add/remove button for the other collection. The current-collection button carries a ref used by the list to restore focus after removal, and it renders its own live region only when no announcement callback is supplied.
- `SaveToListIconControl` already presents one collection's membership as a circular icon control over the saved-title hook, with a localized tooltip, an accessible name, a filled icon, pressed state, busy state, and its own live region.
- `CircleIconControl` provides the 44×44 circular control, tooltip, `aria-pressed`, `aria-busy`, disabled/busy behavior, and selected styling; it does not currently forward a ref.
- `SavedCollectionManage` uses a two-step confirmation state machine with a collection-confirm branch and an all-confirm branch, currently laid out in a wrapping flex row with default-width buttons.
- `BackToTopButton` is a fixed, icon-only, 44×44 control that scrolls to the top, uses `prefersReducedMotion` to choose smooth or immediate scrolling, and focuses a target identifier after activation.
- On the Browse landing and detail pages the control is driven by the shared section navigation's pinned state. Category, Search, and Saved have no such navigation, so they need a scalar one-viewport visibility rule.
- Category pages reuse the catalog back-to-top name; Search and Saved currently have no back-to-top name in either locale.
- Search early-returns to an initial guidance view when the active query is not valid, so the control must be mounted only with the valid-query results view.
- The interface supports English and Spanish through externalized resources; the saved action, feedback, and manage strings already exist in both.
- Existing automated coverage asserts text buttons in `SavedEntryActions.test.tsx`, `SavedCollectionManage.test.tsx`, `SavedPage.keyboard.test.tsx`, `SavedPage.test.tsx`, and the Saved accessibility, locale, and scope variants. Those tests will need updating when the controls change.

## Testing Expectations

This section identifies expected coverage. No tests are modified during Specify.

### Existing automated coverage to update or preserve

- `frontend/src/features/toggle-saved-title/ui/SavedEntryActions.test.tsx` — update from text-button queries to icon-control names, tooltips, pressed/busy state, and single announcement.
- `frontend/src/widgets/saved-collection/ui/SavedCollectionManage.test.tsx` — add equal-width mobile layout assertions and preserve confirmation flow.
- `frontend/src/pages/saved/ui/SavedPage.keyboard.test.tsx` — update removal queries to the collection-aware accessible names and preserve focus-after-removal.
- `frontend/src/pages/saved/ui/SavedPage.test.tsx` and the Saved `.a11y`, `.locale`, and `.scope` variants — preserve behavior and add coverage for the new controls.
- `frontend/src/shared/ui/BackToTopButton.test.tsx` — preserve smooth versus immediate scrolling and hidden state; the new pages need visibility-threshold coverage.

### Expected new coverage for planning

- Watchlist/Favorites parity: selected current-collection icon, opposite-collection control, both directions, readable/degraded/unreadable entries.
- Accessible names include action, title, and collection; tooltips localized; pressed and busy exposure; one announcement per interaction; duplicate prevention; failure and session-only fallback.
- Focus after removal to the next entry's current-collection control or page heading, with a single announcement.
- Bulk actions: equal width and full width below the small breakpoint for the initial pair and the confirmation pair in both collections; unchanged copy and confirmation.
- Back-to-top: hidden at top, visible at one viewport, resize re-evaluation, one instance per page, activation and heading focus, unchanged address/history, reduced motion, hidden in search guidance, and localized names on category, search, and Saved.
- Preservation: no save controls on catalog/discovery/search cards; unchanged data, storage, recovery, counts, batch size, query keys, title links, collection navigation, "Show more", storage notice, and state copy.

### Validation limits

- jsdom and Testing Library can verify structure, names, classes, and interactions, but cannot prove fixed positioning, real fixed equal widths, actual hit-area dimensions, tooltip placement, touch physics, or zoom behavior.
- The feature must be manually verified in a real browser at 360, 768, 1024, and 1440 CSS px width and at 200% zoom before acceptance.
- Screenshots or recordings should be captured for both Saved collections with the icon controls, the manage area at mobile and desktop widths in initial and confirmation states, and the back-to-top control on category, search, and Saved.

## Scope Boundaries

This specification is a presentation and interaction refinement of existing Saved and incremental-list surfaces. It MUST NOT introduce new business features, authentication or account functionality, backend endpoints, external providers or APIs, data sources, availability logic, recommendation algorithms, persistence, or changes to unrelated Walplay pages. It preserves the existing data model, integrations, business rules, routes, and application architecture except for the controls and layout explicitly recorded here. It creates no new runtime dependency and no new icon library.

## Confirmation

No application source code, configuration, dependencies, or tests were modified during Specify. Only this specification, its quality checklist, and `.specify/feature.json` were created or updated. Feature 007 and Feature 013 documents were read but not edited; their refinements are recorded here.
