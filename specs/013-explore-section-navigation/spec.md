# Feature Specification: Explore Section Navigation

**Feature Branch**: `feat/013-explore-section-navigation`

**Created**: 2026-12-07

**Status**: Draft

**Input**: Redesign the Browse landing page ("Explorar", `/browse/movies` and `/browse/tv-shows`) so its capability-declared catalog sections — Trending, Popular, and Top rated — are reachable through the same sticky, horizontally scrollable in-page section navigation already used on movie and TV detail pages. Keep sections rendered and stacked in provider order. The menu is anchor navigation and must never behave like tabs, hide content, change the address, or add history entries.

## Overview and Scope

Feature 013 adds one presentation capability to the Browse landing created by Feature 002: a secondary in-page navigation that lets a visitor jump between the stacked catalog sections and see which section is currently being read. It applies the navigation pattern already defined for detail pages by Feature 010 to a surface that Feature 010 did not cover.

This is a presentation-only application of an existing pattern. The catalog capability model, provider boundary, section membership, ordering, previews, pagination rules, states, retry behavior, attribution, cards, routes, and localization resources remain owned by Features 001, 002, and 010 exactly as written. No clause is replaced.

Once the shared navigation exists, a floating return-to-top control is added wherever that navigation renders, including the detail pages. The detail addition is additive: it does not change the detail navigation's items, targets, active tracking, addresses, history, or Feature 010 contract.

### In Scope

- A sticky, horizontally scrollable in-page section navigation on the Browse landing only (`/browse/movies`, `/browse/tv-shows`).
- Stable, focusable in-page targets for each rendered catalog section, including loading, empty, and inline-error containers.
- Active-section tracking that identifies exactly one current item while scrolling.
- Item derivation from the sections actually rendered for the active media type, including the minimum-sections rule.
- Media-type switch behavior for the navigation: items update and the current section resets without stale state.
- A floating, icon-only control that returns the visitor to the top of the page once the sticky navigation has scrolled into its pinned state, on every surface that renders the shared section navigation (the Browse landing and the detail pages).
- Keyboard, focus, touch-target, reduced-motion, localization, and responsive obligations for the new navigation and the back-to-top control.
- Explicit confirmation that Feature 002's section order, capability gating, `See all` rules, and state contracts, and Feature 010's detail navigation contract, remain in force.

### Out of Scope

- Changes to category list pages, detail pages, Home, Search, Saved, Settings, or the shared application shell beyond the Browse landing composition.
- New routes, filters, query parameters, data, provider calls, backend behavior, storage, recommendation logic, personalization, or release gates.
- Turning the navigation into tabs, a dropdown, a menu, a modal, or a content-switching control.
- Hiding, reordering, merging, filtering, paginating, or prefetching sections from the navigation.
- Changes to the fixed section order, capability gating, preview bounds, `See all` rules, or pagination contract owned by Feature 002.
- Changes to the detail page navigation behavior, visual pattern, labels, or types beyond the internal reuse required to serve both surfaces.
- A back-to-top control on category list pages, Home, Search, Saved, or Settings.
- New provider attribution, card, or state copy.

## Clarifications

### Session 2026-12-07

- Q: Should the navigation stay visible while the catalog capabilities are still loading or have failed? → A: No. The navigation is derived from actually rendered sections; while capabilities are loading or failed there are no section targets, so the navigation is not rendered.
- Q: When every catalog section fails and the page-level error replaces the section list, should the navigation remain? → A: No. The page-level error is the only rendered content, no section containers remain, and the navigation is hidden.
- Q: Does a section that resolves empty or fails lose its navigation item as it does on detail pages? → A: No. On the Browse landing the section container, including its empty state, inline error, and retry control, remains rendered and remains a valid, stable target, so its item stays.
- Q: Is the navigation a second navigation landmark next to the primary application navigation? → A: Yes. It is a separately labeled in-page navigation landmark, distinct from the primary navigation landmark, and it does not change the primary navigation.
- Q: When should the floating return-to-top control appear on the Browse landing? → A: Only while the page has scrolled and the sticky section navigation is pinned to the top. It is hidden at the top of the page and whenever the section navigation itself is not rendered.
- Q: Where does the return-to-top control render? → A: Wherever the shared section navigation renders: the Browse landing and the detail pages. It does not render on category list pages, Home, Search, Saved, or Settings. On detail pages it is additive and does not change Feature 010's navigation contract.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Jump directly to the section I care about (Priority: P1)

A visitor opens the Explore landing on a phone or desktop and sees a compact secondary navigation with the labels of the catalog sections that are currently rendered. Activating a label moves the page to that section without leaving the page or changing the address. The visitor can reach Trending, Popular, or Top rated without scrolling through the others.

**Why this priority**: The jump behavior is the requested product outcome and the reason the detail-page navigation pattern is being reused.

**Independent Test**: Open the landing for a media type with at least two rendered sections at mobile and desktop widths, activate every navigation item, and verify that the page reaches the matching section, the section heading is not obscured, focus moves to the target, and the address and history are unchanged.

**Acceptance Scenarios**:

1. **Given** the Browse landing has at least two rendered sections, **When** it renders, **Then** a labeled in-page navigation is visible below the page header with one item per rendered section, in the same order as the sections.
2. **Given** the navigation is visible, **When** the visitor activates an item, **Then** the page scrolls to that section's stable target, the heading is not covered by the sticky navigation, and focus moves to the section target or heading.
3. **Given** the navigation is visible, **When** the visitor activates an item, **Then** the address does not change, no browser history entry is added, and no section is hidden or replaced.
4. **Given** the navigation is visible at a narrow width, **When** the item strip is wider than the viewport, **Then** the strip scrolls horizontally within itself, every item remains reachable by touch and keyboard, and the page itself does not scroll horizontally.
5. **Given** the visitor navigated to a section and uses the browser back action, **When** the back action runs, **Then** the visitor is not stepped through section history entries and the previous page context is restored.

---

### User Story 2 - Always know which section I am reading (Priority: P1)

While the visitor scrolls the landing, exactly one navigation item is indicated as current, and the indication follows the section in view. The current state does not flicker, does not leave a stale item when the page reaches the end, and does not announce on every scroll frame.

**Why this priority**: Navigation without a trustworthy current state would make orientation worse on a page with several long sections.

**Independent Test**: Scroll continuously from the top of the landing to the bottom at mobile and desktop widths, including a resize and a reduced-motion preference, and verify that exactly one item is current at every settled position, the last section becomes current at the document end, and announcements are meaningful rather than per-frame.

**Acceptance Scenarios**:

1. **Given** the navigation is visible and the visitor scrolls, **When** a different section becomes current, **Then** exactly one item exposes the current state in accessible terms, not by color or position alone.
2. **Given** the visitor scrolls quickly or resizes the viewport, **When** the page settles, **Then** the current item matches the section in view and does not flicker between items.
3. **Given** the page is scrolled to the document end, **When** the last section is in view, **Then** the last item is current and no earlier item remains current.
4. **Given** the current section changes during scrolling, **When** assistive technology receives updates, **Then** the change is not announced on every scroll frame and duplicate announcements are not produced.
5. **Given** a reduced-motion preference, **When** the visitor activates an item, **Then** the movement is immediate or non-animated and the same target and focus behavior applies.

---

### User Story 3 - The navigation reflects what is actually on the page (Priority: P2)

The navigation only offers sections that are genuinely rendered for the active media type. Unsupported sections never appear, a media type with too few sections gets no navigation, and a section that is still loading, empty, or showing an inline error keeps its item because its container is still a destination.

**Why this priority**: A navigation item that points nowhere is worse than no item, and the catalog's capability gating and state model must not be weakened.

**Independent Test**: Use controlled capabilities and section responses to render supported, unsupported, loading, ready, empty, inline-error, all-failed, and fewer-than-two-sections cases, and verify item presence, hiding, and target stability for each.

**Acceptance Scenarios**:

1. **Given** the active provider supports only some of the catalog sections, **When** the landing renders for a media type, **Then** the navigation contains only the supported sections rendered for that media type and omits the others entirely.
2. **Given** fewer than two sections are rendered for the active media type, **When** the landing renders, **Then** no navigation is rendered and no empty navigation region remains.
3. **Given** the catalog capabilities are loading or have failed, **When** the landing renders, **Then** no navigation is rendered.
4. **Given** a rendered section is loading, empty, or showing an inline error with retry, **When** the navigation renders, **Then** that section has an item and activating it reaches the section container without retrying unrelated sections.
5. **Given** every section fails and the page-level error is shown, **When** the page settles, **Then** the navigation is not rendered and no item points to a removed section.
6. **Given** a section is removed from the rendered set, **When** the navigation updates, **Then** the current item moves to the nearest remaining section and no item points to a missing target.

---

### User Story 4 - Switch media type without stale navigation (Priority: P2)

A visitor switches between Movies and TV shows. The section labels and items update to the sections rendered for the new media type, and the current section resets to the first rendered section rather than keeping an item from the previous type.

**Why this priority**: The landing already guarantees that content agrees with the selected media type; the new navigation must not reintroduce cross-type stale state.

**Independent Test**: Switch media type repeatedly, including with different supported-section sets, and verify that items update, the current section resets, no stale active state remains, and rapid switches settle on the final selection.

**Acceptance Scenarios**:

1. **Given** the landing shows Movies with a navigation, **When** the visitor switches to TV shows, **Then** the navigation items reflect only the sections rendered for TV shows.
2. **Given** the visitor switches media type, **When** the new sections render, **Then** the current section resets to the first rendered section for the new type and no item from the previous type remains current.
3. **Given** the new media type has fewer than two rendered sections, **When** the switch completes, **Then** the navigation is hidden.
4. **Given** the visitor switches media type rapidly, **When** the page settles, **Then** the final media type's items and current section are the only ones shown.

---

### User Story 5 - Use the navigation with keyboard, screen reader, zoom, and either language (Priority: P2)

A visitor who uses a keyboard, a screen reader, 200% zoom, a narrow viewport, long Spanish labels, or reduced motion can operate the navigation and understand the page structure without losing focus or content.

**Why this priority**: The landing is a primary surface and must meet the accessibility, localization, and responsive standards that govern every Walplay feature.

**Independent Test**: Exercise the navigation with keyboard only, with a screen reader, at 360, 768, 1024, and 1440 CSS px, at 200% zoom, in English and Spanish, and with reduced motion, and run automated accessibility checks.

**Acceptance Scenarios**:

1. **Given** a keyboard-only visitor, **When** they tab through the landing, **Then** every navigation item is reachable in logical order with a visible focus indicator, no keyboard trap, and no focus theft on initial load.
2. **Given** a screen reader, **When** the landing renders, **Then** the page has one page-level heading, a logical heading hierarchy, labeled section regions, a labeled in-page navigation landmark distinct from the primary navigation, and a semantic list for the navigation items.
3. **Given** any navigation item, **When** it is measured, **Then** its interactive target is at least 44 by 44 CSS pixels even when the visible label is smaller.
4. **Given** 360, 768, 1024, or 1440 CSS px width, or 200% zoom, **When** the landing renders, **Then** there is no page-level horizontal scrolling, no clipped text, no overlapping controls, and the navigation and headings wrap or scroll within their own regions.
5. **Given** long Spanish labels or enlarged text, **When** the sticky navigation height changes, **Then** the scroll offset still keeps every section heading clear of the navigation.
6. **Given** the interface language is English or Spanish, **When** the navigation renders, **Then** every navigation label and landmark name is localized with no raw translation keys and no untranslated fallback.
7. **Given** the visitor uses the existing skip link, page-heading focus behavior, route announcements, or document title, **When** the navigation is present, **Then** those behaviors continue to work unchanged.

---

### User Story 6 - Return to the top after scrolling (Priority: P3)

A visitor has scrolled down a page with the sticky section navigation — the Explore landing or a detail page — and the navigation is pinned to the top. A floating icon-only control appears and returns the page to the top in one activation, without changing the address or losing keyboard context.

**Why this priority**: Long pages make returning to the header or first section require a long manual scroll. The control is a convenience that must not interfere with the navigation or the content.

**Independent Test**: Open the landing and a detail page, scroll until the section navigation is pinned, verify the control appears, activate it by pointer and keyboard, and verify the page returns to the top, focus moves to the page heading, and the control hides.

**Acceptance Scenarios**:

1. **Given** the landing is at the top and the navigation is visible, **When** the page renders, **Then** the return-to-top control is not shown.
2. **Given** the visitor scrolls until the section navigation is pinned, **When** the page settles, **Then** exactly one floating return-to-top control is shown.
3. **Given** the control is shown, **When** the visitor activates it, **Then** the page returns to the top, focus moves to the page heading, the address and history are unchanged, and the control hides once the top is reached.
4. **Given** a reduced-motion preference, **When** the visitor activates the control, **Then** the return is immediate or non-animated.
5. **Given** the navigation is not rendered because capabilities are loading or failed, because the page-level all-failed error is shown, or because fewer than two sections exist, **When** the page renders, **Then** the control is not shown.
6. **Given** a keyboard or screen-reader visitor, **When** the control is present, **Then** it is reachable in logical order, has a localized accessible name, provides a 44×44 CSS px target, shows visible focus, and does not steal focus when it appears.

---

### Edge Cases

- The catalog capabilities are pending: the landing shows its existing loading treatment and no navigation, because no section target exists yet.
- The catalog capabilities fail: the landing shows its existing page-level error and no navigation.
- Every section fails after rendering: the page-level error replaces the sections and the navigation is hidden.
- Only one section is supported for the active media type: the landing still shows that section and no navigation.
- The active provider supports a section for movies but not for TV shows: switching media type adds or removes the item accordingly.
- A section is loading when the navigation first appears: its item targets the labeled loading container, and the target remains stable when the section resolves to ready, empty, or error.
- A section resolves empty: its item remains because the empty container with retry is still a valid target.
- A section fails inline: its item remains and reaches the inline error and retry without retrying other sections.
- A section is removed from the rendered set while its item was current: the current state moves to the nearest remaining item and no broken target remains.
- The visitor scrolls to the document end: the last item is current.
- The visitor resizes the viewport or changes zoom so that the sticky navigation height changes: the scroll offset is recalculated from the rendered height and every heading stays clear.
- The visitor switches media type while a scroll activation is settling: the new type's items and first section win, and no item from the previous type remains current.
- The visitor uses reduced motion: activation is immediate or non-animated with the same target and focus.
- The visitor uses only keyboard and presses navigation keys during an activated scroll: the pending activation is cancelled and the visitor keeps control.
- The navigation strip is wider than a narrow viewport: it scrolls within itself and does not make the page scroll horizontally.
- The visitor opens a landing address directly or refreshes it: the navigation derives from the resolved sections and does not depend on previous in-page navigation.
- The interface language switches: navigation labels and the landmark name update, and the current-item indication remains coherent.
- The visitor is at the top of the landing: the return-to-top control is hidden.
- The page is scrolled but the section navigation has not yet pinned to the top: the return-to-top control is hidden.
- The section navigation is not rendered: the return-to-top control is hidden even if the page is scrolled.
- The visitor activates the return-to-top control while a section activation is settling: the page returns to the top and the control hides; no stale section state remains.
- The visitor uses reduced motion: the return to the top is immediate or non-animated.
- The visitor uses 200% zoom or a narrow viewport: the floating control remains reachable, does not cover essential controls, and does not cause horizontal overflow.
- The interface language switches while the control is visible: its accessible name updates to the selected language.

## Requirements *(mandatory)*

### Functional Requirements

#### Composition and targets

- **FR-001**: The Browse landing MUST keep exactly one page-level h1 and the existing page header with the Movies/TV switch, and MUST NOT add new introductory copy.
- **FR-002**: The landing MUST continue to render its capability-declared sections stacked in provider order. The navigation MUST NOT reorder, merge, filter, hide, paginate, or prefetch sections.
- **FR-003**: Every rendered catalog section MUST expose a stable, focusable in-page target that includes the section heading. The target MUST remain stable across loading, ready, empty, and inline-error states, and the visible heading text MUST NOT change to create the target.
- **FR-004**: The navigation MUST be rendered only on the Browse landing, only when the catalog capabilities have resolved successfully, and only when at least two sections are rendered for the active media type. It MUST be hidden when capabilities are loading or failed, when the page-level all-failed error is shown, and when fewer than two sections are rendered.
- **FR-005**: The navigation MUST be a labeled in-page navigation landmark, distinct from the primary application navigation, containing a semantic list of items. It MUST NOT be presented as a tab interface and MUST NOT replace, hide, or toggle section content.

#### Navigation behavior

- **FR-006**: At rest the navigation MUST sit below the page header; once the header scrolls past, it MUST stick to the top of the viewport and remain visible while the landing scrolls.
- **FR-007**: On narrow viewports the navigation MUST remain a single compact strip that scrolls horizontally, without becoming a dropdown, menu, or modal. Its horizontal scrolling MUST be contained and MUST NOT cause page-level horizontal scrolling.
- **FR-008**: Each navigation item MUST have a compact, unambiguous, localized label drawn from the existing catalog section names, and an accessible name.
- **FR-009**: Activating an item MUST scroll to the corresponding stable section target. It MUST NOT change the address, add a browser history entry, or toggle section visibility.
- **FR-010**: The section heading or target MUST NOT be obscured by the sticky navigation. The scroll offset MUST account for the navigation's actual rendered height at the current viewport and zoom, including when labels wrap or text is enlarged.
- **FR-011**: After activation, focus MUST move to the section target or its heading in a way that preserves a logical next keyboard position and does not scroll the page away from the target.
- **FR-012**: The navigation MUST indicate exactly one current section while scrolling. The indication MUST be conveyed in accessible state or text, not by color or position alone.
- **FR-013**: Active-section tracking MUST update without visible jitter, without announcing every scroll frame, and without leaving a stale current item when the page reaches the document end or a section is removed.
- **FR-014**: The navigation MUST respect the visitor's reduced-motion preference; an activated scroll MUST fall back to an immediate or non-animated change with the same target and focus behavior.
- **FR-015**: An activation in progress MUST be cancellable by a manual scroll, wheel, touch, or keyboard scroll action without trapping the visitor or forcing the page to an unwanted section.

#### Item derivation and states

- **FR-016**: Navigation items MUST be derived only from the sections actually rendered for the active media type. Sections the active provider does not support MUST be omitted entirely and MUST NOT appear as empty, failed, or "coming soon" items.
- **FR-017**: A rendered section that is loading, empty, or showing an inline error with retry MUST keep its navigation item, because its rendered container remains a valid destination.
- **FR-018**: The navigation MUST NOT render an item for a section that has no rendered target.
- **FR-019**: When the rendered section set changes, the navigation MUST update and MUST NOT leave an item pointing to a missing target.

#### Media-type switch

- **FR-020**: When the visitor switches media type, the navigation items MUST update to the sections rendered for the new media type without a full page reload.
- **FR-021**: After a media-type switch, the current section MUST reset to the first rendered section for the new media type. No item or current state from the previous media type MAY remain.
- **FR-022**: If the new media type has fewer than two rendered sections, the navigation MUST be hidden after the switch.
- **FR-023**: Rapid media-type switching MUST settle on the final media type's items and current section without stale content or duplicate announcements.

#### Accessibility

- **FR-024**: Every navigation item MUST be operable by keyboard in a logical focus order, MUST have a visible focus indicator, and MUST NOT create a keyboard trap.
- **FR-025**: Each navigation item MUST provide an interactive hit area of at least 44 by 44 CSS pixels, even when the visible content is smaller.
- **FR-026**: The navigation MUST NOT steal focus on initial page load and MUST NOT interfere with the existing skip link, the page-heading focus behavior, route announcements, or the document title.
- **FR-027**: The landing MUST keep one page-level heading, a logical heading hierarchy, labeled section regions, and a labeled in-page navigation landmark, and the navigation items MUST be exposed as a semantic list.
- **FR-028**: Current-section changes MUST NOT be announced on every scroll frame, and any announcement MUST be meaningful and non-duplicated.
- **FR-029**: The landing MUST NOT scroll horizontally at 360, 768, 1024, or 1440 CSS px width, or at 200% zoom, when the navigation is present.

#### Localization

- **FR-030**: Every navigation-owned label, landmark name, and accessibility name MUST be externalized and available in English and Spanish, with no raw translation keys and no untranslated fallback.
- **FR-031**: The navigation item labels MUST reuse the existing localized catalog section names; the feature MUST NOT introduce alternate section naming.

#### Preserved behavior and scope boundaries

- **FR-032**: The feature MUST preserve the existing page header and media switch, capability-driven section presence and order, section previews, per-section `See all` links, loading/empty/error/stale states with retry, provider attribution, card behavior, and English/Spanish localization.
- **FR-033**: The feature MUST NOT add routes, filters, query parameters, pagination controls, data, provider calls, backend behavior, storage, recommendation logic, personalization, or release-gate changes.
- **FR-034**: The feature MUST NOT change Feature 002's fixed section order, capability gating, preview bounds, `See all` rules, pagination rules, or state contracts, and MUST NOT change Feature 010's detail page navigation contract or behavior.
- **FR-035**: The navigation MUST NOT render on category list pages or detail pages, and MUST NOT interfere with their existing navigation, addresses, history, or state behavior.

#### Return to top

- **FR-036**: When the navigation is rendered and the page has scrolled until the navigation is pinned to the top, a floating return-to-top control MUST be shown.
- **FR-037**: The control MUST be hidden at the top of the page, while the navigation has not yet pinned, whenever the navigation is not rendered, and whenever the page-level error replaces the sections.
- **FR-038**: Activating the control MUST return the document to the top. It MUST NOT change the address, add a browser history entry, or toggle section visibility.
- **FR-039**: After activation, focus MUST move to the page heading without scrolling the page away from the top.
- **FR-040**: The control MUST respect the visitor's reduced-motion preference; the return MUST fall back to an immediate or non-animated change.
- **FR-041**: The control MUST be icon-only with a localized accessible name, MUST be operable by keyboard and pointer, MUST show a visible focus indicator, MUST provide a 44×44 CSS px hit area, and MUST NOT steal focus when it appears.
- **FR-042**: The control MUST be fully localized in English and Spanish, MUST NOT cover essential content or controls, and MUST NOT cause page-level horizontal scrolling at 360, 768, 1024, or 1440 CSS px width or at 200% zoom. It MUST render wherever the shared section navigation renders (the Browse landing and detail pages) and MUST NOT render on category list pages, Home, Search, Saved, or Settings. On detail pages it MUST use the same visibility and activation rules and return focus to the detail page heading.

### Key Entities *(include if feature involves data)*

- **Browse Section**: A capability-declared catalog grouping rendered on the landing for one media type. Attributes: identity, localized label, provider order, rendered container, stable in-page target, and current state.
- **Section Navigation Item**: A control inside the in-page landmark that corresponds to one rendered Browse section. Attributes: label, target, current state, and hit area.
- **Section Target**: The stable, focusable in-page element for a rendered section, including its loading, empty, and inline-error states.
- **Current Section State**: The single section identified as current while the visitor scrolls. It updates with the viewport and resets when the rendered set or media type changes.
- **Pinned Navigation State**: Whether the page has scrolled far enough that the sticky navigation is pinned to the top. It is the sole condition that reveals the floating return-to-top control while the navigation is rendered.

## Supersession Record

No clause is superseded by Feature 013.

Feature 002's fixed section order, capability gating, per-section `See all` rules, preview bounds, pagination rules, and loading/empty/error/stale/retry contracts remain in force. Feature 010's detail page navigation contract remains in force and unchanged. This feature adds a presentation-only in-page navigation to the Browse landing using the same interaction pattern.

If a future change appears to conflict with Feature 002 or Feature 010, the conflict MUST be resolved in favor of those existing contracts unless a new specification records an explicit supersession.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: In 100% of tested Browse landing views with at least two rendered sections, a labeled in-page navigation is visible with exactly one item per rendered section, in section order.
- **SC-002**: In 100% of tested item activations, the page reaches the matching section, the section heading is not obscured, focus moves to the target or heading, the address is unchanged, and no history entry is added.
- **SC-003**: In 100% of tested scroll positions, exactly one item exposes the current state; at the document end the last item is current; and no stale current item remains.
- **SC-004**: In 100% of tested cases with fewer than two rendered sections, loading or failed capabilities, or the page-level all-failed error, no navigation is rendered.
- **SC-005**: In 100% of tested media-type switches, items update to the new type and the current section resets to the first rendered section, with no stale item or current state from the previous type.
- **SC-006**: In 100% of tested loading, ready, empty, and inline-error section states, a rendered section keeps exactly one working navigation item whose target reaches that section's container.
- **SC-007**: Zero tested Browse landing states produce page-level horizontal scrolling at 360, 768, 1024, or 1440 CSS px width or at 200% zoom; the navigation strip's own horizontal scrolling is contained.
- **SC-008**: 100% of tested keyboard-only journeys reach every navigation item in logical order with visible focus, no keyboard trap, and no focus theft on load.
- **SC-009**: 100% of tested English and Spanish renders show localized item labels and landmark names with zero raw translation keys and no untranslated fallback.
- **SC-010**: Automated accessibility evaluation reports zero critical or serious violations for the Browse landing with the navigation present, and the manual keyboard and screen-reader checks pass under WCAG 2.2 Level AA.
- **SC-011**: In 100% of tested cases, the existing page header, media switch, section previews, `See all` links, states, retry, stale labeling, attribution, and card behavior are unchanged.
- **SC-012**: Active-section changes during continuous scrolling produce no per-frame announcements and no duplicate announcements.
- **SC-013**: In 100% of tested states, the floating return-to-top control is hidden at the top and whenever the navigation is not rendered, and visible once the page has scrolled and the navigation is pinned.
- **SC-014**: In 100% of tested activations, the control returns the page to the top, moves focus to the page heading, leaves the address and history unchanged, and hides after the top is reached; keyboard, reduced-motion, and English/Spanish checks pass.

## Assumptions

- The landing exposes the same three provider-supported sections defined by Feature 002 (trending, popular, top rated) for each media type, gated by the active provider's capability declaration and rendered in provider order.
- The detail page's existing sticky navigation behavior and visual pattern are the reference implementation and remain unchanged for detail pages.
- The existing localized catalog section names are reused as navigation labels.
- A new localized in-page navigation landmark name is required for the Browse landing because the existing detail landmark name is specific to detail pages.
- A section's rendered container, including its empty state, inline error, and retry control, is a valid stable target; unlike detail pages, an empty section is not removed from the navigation on the landing.
- The landing remains a single continuous document; section navigation is anchor navigation and never changes the route.
- The shared application header remains non-sticky; the secondary navigation sits below it at rest and sticks after the header scrolls away, matching the detail page pattern.
- The return-to-top control is a small icon-only floating button using existing semantic tokens and the existing circular-control treatment; it adds no new visual language and renders wherever the shared section navigation renders.
- The control's visibility is derived from the same scroll and navigation measurement that drives active-section tracking; there is no separate scroll threshold or stored preference.
- The feature adds no entity, data store, provider call, route, request, storage, recommendation, or personalization behavior.
- jsdom can verify structure, names, and interaction contracts but cannot prove real sticky offsets, actual overflow, hit-area dimensions, or touch behavior; those require manual real-browser verification.

## Current Implementation Findings

Verified in the repository on 2026-12-07. These findings describe the current implementation and are not requirements.

- The Browse landing maps the capability-declared sections filtered by the active media type and sorted by provider order, then renders one preview per section, stacked.
- Each section preview exposes a stable identifier on the section container and a distinct heading identifier, and the container is focusable for in-page activation.
- The detail page already ships a sticky, horizontally scrollable secondary navigation with exactly one current item, 44 px item heights, a minimum-sections rule, reduced-motion handling, focus movement, and a measured offset token used by section scroll margins.
- The detail navigation's active tracking uses a settle window, a scroll/resize/scroll-end/wheel/touch/key listener set, a document-end clamp, and a measured navigation height.
- The detail navigation types are closed to detail section identities, and the Browse section identities are a separate closed set. The shared navigation and hook therefore accept a generic string identity and a target identifier, while thin detail adapters preserve the original detail API.
- The Browse landing and detail pages share the navigation component and hook. Both surfaces expose the page heading with the same stable identifier and `tabIndex={-1}`, which the return-to-top control uses as its focus destination.
- The Browse landing has automated coverage for the navigation, item derivation, media-switch reset, stable targets, active tracking, and preservation tests. A floating return-to-top control did not exist before this feature; it now renders on both surfaces that use the shared section navigation.
- The section `See all` action uses a short visible label ("See all" / "Ver todo") and keeps an accessible name that includes the section ("See all Popular") so multiple links remain distinguishable.

## Testing Expectations

This section identifies expected coverage. No tests are modified during Specify.

### Existing automated coverage to preserve and extend

- `frontend/src/pages/browse/ui/BrowsePage.test.tsx`: one page heading, section order, attribution, capability filtering, and page-level error.
- `frontend/src/pages/browse/ui/BrowsePage.a11y.test.tsx`: accessibility checks for the landing.
- `frontend/src/pages/browse/ui/BrowsePage.allFailed.test.tsx`: all-failed page-level error.
- `frontend/src/pages/browse/ui/BrowsePage.rapidSwitch.test.tsx`: rapid media-type switching.
- `frontend/src/widgets/title-detail/model/useSectionNavigation.test.tsx`, `frontend/src/widgets/title-detail/ui/SectionNav.test.tsx`, and `frontend/src/pages/title-detail/ui/TitleDetailPage.navigation.test.tsx`: detail navigation guardrails; the page-level test also covers the additive return-to-top control.

### Expected new coverage for planning

- Navigation rendering: items from rendered sections, provider order, minimum-sections hiding, capabilities loading/failed hiding, all-failed hiding, unsupported-section omission.
- Target stability: loading, ready, empty, and inline-error containers each expose a working target; the heading remains the section's labeled heading.
- Activation: correct target, heading not obscured, focus movement, no address or history change, reduced motion, pending-activation cancellation.
- Active tracking: exactly one current item, document-end clamp, no stale item, no per-frame announcements, resize and zoom offset recalculation.
- Media-type switch: items update, current resets to first, hiding when fewer than two, rapid-switch final state.
- Return to top on both Browse and detail: hidden at the top and when the navigation is absent; visible once the page is scrolled and the navigation is pinned; activation returns to the top, moves focus to the page heading, leaves the address and history unchanged, hides after the top is reached, and respects reduced motion.
- Accessibility: one page heading, landmark names, semantic list, keyboard order, visible focus, 44 px hit areas, localized return-to-top name, skip link and page-heading focus unaffected.
- Responsive: contained horizontal strip scrolling and no page-level horizontal overflow at 360, 768, 1024, and 1440 CSS px and 200% zoom.
- Localization: English and Spanish labels and landmark name, no raw keys, long Spanish labels.
- Preservation: existing header, switch, section order, previews, `See all`, states, retry, stale, attribution, and card behavior.

### Validation limits

- jsdom and Testing Library can verify structure, names, classes, and interactions, but cannot prove sticky positioning, real overflow, actual hit-area dimensions, touch physics, or zoom behavior.
- The feature must be manually verified in a real browser at 360, 768, 1024, and 1440 CSS px width and at 200% zoom before acceptance.
- Screenshots or recordings should be captured for the landing navigation at mobile and desktop widths, the sticky state, the contained horizontal strip, and the active-section indication.

## Scope Boundaries

This specification is a presentation-only addition to the Browse landing. It MUST NOT introduce new business features, authentication or account functionality, backend endpoints, external providers or APIs, data sources, availability logic, recommendation algorithms, persistence, or changes to unrelated Walplay pages. It preserves the existing data model, integrations, business rules, routes, and application architecture except for the in-page navigation explicitly recorded here.

## Confirmation

No application source code, configuration, dependencies, tests, Feature 002, or Feature 010 was modified during Specify. Only this specification and its quality checklist were created. The existing feature branch and document structure were preserved.
