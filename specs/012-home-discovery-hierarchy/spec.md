# Feature Specification: Home Discovery Hierarchy

**Feature Branch**: `feat/012-home-discovery-hierarchy`

**Created**: 2026-12-06

**Status**: Draft

**Input**: Redesign the Home discovery hierarchy so "Popular now" is the first content block. Compact the page header; when recommendations are enabled, remove the standalone "Start browsing" card above discovery and render the recommendation area immediately after the header as one labelled region with one "Popular now" h2, the media-scope control in the section header, a circular information control that opens the complete explanation in a modal, a compact popular-category link in the header, and a compact catalog link below the grid. Preserve all recommendation states, truthfulness rules, provider attribution, the 12-card cap, empty/error/retry behavior, and English/Spanish parity. When recommendations are disabled, the area renders nothing and the existing full "Start browsing" card remains. Record the narrow supersession of the Home composition and explanation mechanism in Features 001/002/009 without rewriting their completed specifications.

## Overview and Scope

Feature 012 changes the Home discovery hierarchy first defined by Feature 001 (foundation home contract), Feature 002 (minimal Home catalog entry, T056/FR-074), and Feature 009 (guest recommendation area and its `contracts/area.md`, T018/T022). It changes only the order and prominence of existing Home content and the mechanism that reveals the recommendation explanation.

The recommendation capability, its provider, its data, its requests, its routes, its storage behavior, and its personalization truthfulness rules are unchanged. This specification defines a new presentation composition and records the narrow clauses it supersedes. It does not rewrite the completed Feature 001, 002, or 009 specifications.

### In Scope

- A compact Home page header with one h1 and the existing tagline.
- Recommendation-area placement immediately after the page header when recommendations are enabled.
- Removal of the standalone "Start browsing" card above the recommendation area only while recommendations are enabled.
- One recommendation region with a single "Popular now" h2 whose accessible name includes the active media type.
- The existing Movies / TV shows scope control placed in the section header.
- A circular information control that opens the complete existing explanation in a modal disclosure.
- A compact "See all" header link in the ready and stale states and a compact "Browse the catalog" link below the grid in the ready, stale, and loading states.
- Preservation of every existing recommendation state, accessibility rule, and truthfulness rule.
- The recorded supersession of only the Home composition/order and explanation mechanism clauses identified below.

### Out of Scope

- New recommendation sources, personalization, seeds, reasons, personalization controls, or provider calls.
- New routes, filters, storage, backend behavior, availability behavior, or data changes.
- A featured hero for the first popular title.
- Changes to Browse, Search, Saved, or detail pages beyond reusing the existing disclosure/dialog pattern.
- Changes to the recommendation copy, provider attribution, card design, state model, retry semantics, announcements, or 12-card cap.
- Rewriting or retracting the completed Feature 001, 002, or 009 specifications.

## Clarifications

### Session 2026-12-06

- Q: Should Home keep a working catalog entry while the recommendation section is loading and recommendations are enabled? → A: Yes. Show the compact lower "Browse the catalog" link during loading; do not show the header popular-category link.
- Q: Must the media-scope control remain operable while the explanation modal is open? → A: No. The modal is a true modal whose inert background includes the media-scope control; scope changes occur only while the modal is closed, and the section's accessible name reflects the active scope after closing.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Popular now is the first thing I see (Priority: P1)

A guest opens Home with recommendations enabled. After a compact page header, the visitor immediately sees the "Popular now" section, with the media-scope control, the information control, and recommendation cards visible in the first viewport. The visitor is not asked to scroll past a separate "Start browsing" card or a "Discover" wrapper before reaching discovery content.

**Why this priority**: This is the requested product outcome. It directly addresses the recommendation content being pushed below the fold, especially on mobile.

**Independent Test**: Enable recommendations, open Home at a mobile and a desktop width, and verify that the first content section after the header is the single "Popular now" h2 region and that at least the first recommendation card is visible in the initial viewport without scrolling.

**Acceptance Scenarios**:

1. **Given** recommendations are enabled and the visitor opens Home, **When** the page renders, **Then** the page has exactly one h1 and the existing tagline, and the next content section is the recommendation region.
2. **Given** recommendations are enabled and the section is ready, **When** the visitor opens Home at 360 CSS px width, **Then** the "Popular now" heading and at least the first recommendation card are visible in the initial viewport without scrolling.
3. **Given** recommendations are enabled, **When** the recommendation region renders, **Then** it is one labelled region with exactly one h2 whose visible text is "Popular now" and whose accessible name includes the active media type, and no separate "Discover" heading or description appears.
4. **Given** recommendations are enabled, **When** the visitor looks above the recommendation region, **Then** no standalone "Start browsing" card is rendered between the page header and the region.
5. **Given** recommendations are enabled, **When** the region renders, **Then** no separate h3 heading introduces the popular section.

---

### User Story 2 - I can still learn exactly how recommendations work (Priority: P1)

A guest wants to know why the section shows these titles and whether it is personalized. A circular information control next to the "Popular now" heading is always available. Activating it opens a modal with the complete existing explanation, without leaving the full explanation permanently visible above the cards.

**Why this priority**: Moving the explanation must not weaken truthfulness or make the disclosure unreachable, especially in loading, empty, and error states.

**Independent Test**: With recommendations enabled, open Home and verify the information control in loading, ready, empty, and error states; open the modal in English and Spanish; confirm the complete explanation, Escape, explicit close, focus containment, inert background, scroll containment, and focus restoration to the trigger.

**Acceptance Scenarios**:

1. **Given** the recommendation region is loading, ready, empty, or in error, **When** it renders, **Then** exactly one operable circular information control is present adjacent to the "Popular now" heading.
2. **Given** the information control, **When** the visitor activates it, **Then** a modal opens containing the complete existing explanation: provider-popularity basis, saved titles not used, no AI or machine learning and no separate visitor profile, guest scope, local-storage retention, and the available controls.
3. **Given** the modal is open, **When** the visitor presses Escape or activates the explicit close control, **Then** the modal closes and focus returns to the information control that opened it.
4. **Given** the modal is open, **When** the visitor presses Tab or Shift+Tab, **Then** focus remains contained within the modal; the background is inert and does not scroll while the modal is open.
5. **Given** the full explanation, **When** the page is not in the modal, **Then** the complete explanation text is not permanently visible anywhere on Home.
6. **Given** the interface language is English or Spanish, **When** the information control and modal render, **Then** all labels, names, descriptions, and explanation text are localized, complete, and contain no raw translation keys.

---

### User Story 3 - I can still reach the catalog (Priority: P2)

A guest who wants more than the recommended titles can open the popular category for the active media scope from the section header, or browse the full catalog from a compact link below the grid. The lower catalog link also remains available while the section is loading. When the section is empty or in error, the existing Browse, Search, and Retry actions remain available and the lower browse link is not duplicated.

**Why this priority**: The redesign removes a prominent catalog card from above discovery, so the replacement entries must remain obvious and functional.

**Independent Test**: With recommendations ready and stale, verify the header popular-category link targets the active media scope and the lower catalog link works. Verify that the lower catalog link is still available while loading without the header popular-category link. Verify empty and error states retain their existing actions without a duplicated lower browse link.

**Acceptance Scenarios**:

1. **Given** the section is ready or stale for Movies, **When** the visitor inspects the section header, **Then** a compact "See all" link opens the existing popular category route for Movies.
2. **Given** the section is ready or stale for TV shows, **When** the visitor activates the header link, **Then** it opens the existing popular category route for TV shows, not the Movies route.
3. **Given** the section is ready or stale, **When** the visitor inspects below the card grid, **Then** a compact "Browse the catalog" link opens the existing catalog.
4. **Given** the section is empty, **When** it renders, **Then** the existing Browse and Search actions remain available and no duplicate lower "Browse the catalog" link is added.
5. **Given** the section is in error, **When** it renders, **Then** the existing Retry and Browse actions remain available and no duplicate lower "Browse the catalog" link is added.
6. **Given** the section is loading, **When** it renders, **Then** the header popular-category link is not shown and the compact lower "Browse the catalog" link is shown and opens the existing catalog.

---

### User Story 4 - Home still works when recommendations are off (Priority: P2)

A visitor opens Home while the recommendation capability is disabled. The recommendation region renders nothing and makes no request. The existing full "Start browsing" card remains, so Home is not empty and still offers a working catalog entry.

**Why this priority**: The composition change must not create an empty or misleading Home when the optional capability is disabled.

**Independent Test**: Disable recommendations, open Home, and verify no recommendation region, attribution, explanation, or popular request appears while the full "Start browsing" card remains and works.

**Acceptance Scenarios**:

1. **Given** recommendations are disabled, **When** Home renders, **Then** no recommendation region, explanation control, provider attribution, or media-scope control renders and no popular request is issued.
2. **Given** recommendations are disabled, **When** Home renders, **Then** the existing full "Start browsing" card remains and opens the catalog.
3. **Given** recommendations are disabled, **When** Home renders, **Then** Home still has exactly one h1 and the existing tagline.

---

### Edge Cases

- The section is stale: the stale label and last-updated time remain visible and the header popular link and lower catalog link remain available.
- The section is loading: the lower catalog link remains available while the header popular-category link is hidden.
- The section is empty because the provider returned nothing, or because all available titles are already saved: the existing distinct empty copy and Browse/Search actions remain, and the lower catalog link is not duplicated.
- The section is in error due to rate limiting, timeout, or unavailability: the existing specific error copy, Retry, and Browse remain distinct from empty, and the lower catalog link is not duplicated.
- The visitor changes the media scope through another channel while the modal is open (the modal's inert background prevents using the scope control): the modal remains usable and the accessible name of the section reflects the active scope after closing.
- The visitor opens the modal during loading and the section resolves to ready, empty, or error: the modal remains operable and focus still returns to the information control.
- The visitor uses only a keyboard: the information control, media-scope buttons, header link, cards, lower catalog link, and state actions are reachable in logical order with visible focus.
- A 200% zoom or a narrow viewport causes the section header to wrap: the page does not scroll horizontally, and the heading, scope control, information control, and link remain operable.
- The explanation is long or the viewport is short: the modal contains its own scrolling and the background does not scroll.
- The interface language switches to Spanish: all new labels, the modal, and the explanation are localized with no raw keys and no English fallback text.

## Requirements *(mandatory)*

### Functional Requirements

#### Page header and Home composition

- **FR-001**: Home MUST keep exactly one page-level h1 with the existing Walplay heading and the existing tagline. The feature MUST NOT add new introductory copy.
- **FR-002**: The page header MUST be more compact than the current Home header, reducing vertical space while preserving the h1 and tagline.
- **FR-003**: When recommendations are enabled, the recommendation region MUST render immediately after the page header, with no other content block between them.
- **FR-004**: When recommendations are enabled, the standalone "Start browsing" card MUST NOT render above the recommendation region.
- **FR-005**: When recommendations are enabled, a separate "Discover" wrapper heading, description, or equivalent introductory block MUST NOT render.
- **FR-006**: When recommendations are enabled, Home MUST render exactly one content h2. That h2 belongs to the recommendation area, which MUST be a single labelled region; its visible text MUST be "Popular now", and its accessible name MUST include the active media type.
- **FR-007**: The area MUST NOT introduce a separate h3 section heading for the popular section; the h2 is the section's only section-level heading.

#### Media scope

- **FR-008**: The Movies / TV shows selector MUST be placed in the section header next to the heading.
- **FR-009**: The selector MUST remain a labelled group of two toggle buttons with accessible pressed state. Each button's name MUST include the media type it selects.
- **FR-010**: Each toggle MUST provide a 44×44 CSS px target, keyboard operation, and a visible focus indicator.
- **FR-011**: The selector MUST remain in effect only for the current visit; it MUST NOT create a stored preference or change a route.

#### Explanation

- **FR-012**: Exactly one circular information control MUST be present adjacent to the "Popular now" heading.
- **FR-013**: The information control MUST be present and operable in the loading, ready, stale, empty, and error states.
- **FR-014**: Activating the information control MUST open a modal disclosure containing the complete existing explanation text: the provider-popularity basis, that saved titles are not used, that no AI or machine learning is applied and no separate visitor profile is created, the guest scope, local-storage retention and loss, and the available controls.
- **FR-015**: The complete explanation text MUST NOT be permanently visible on Home when the modal is closed.
- **FR-016**: The modal MUST have an accessible name and description and MUST move focus into the modal when it opens.
- **FR-017**: The modal MUST contain focus while open, support Escape and an explicit close control, keep the background inert, contain its own scrolling, and restore focus to the information control when it closes. The media-scope control is part of the inert background and MUST NOT be operable while the modal is open.
- **FR-018**: The information control and modal MUST be fully localized in English and Spanish with no raw translation keys.
- **FR-019**: The modal MUST reuse the existing disclosure/dialog pattern rather than introduce a second disclosure mechanism or change other surfaces.

#### Catalog entry

- **FR-020**: When the section is ready or stale, the section header MUST show a compact "See all" link that opens the existing popular category route for the active media scope.
- **FR-021**: When the section is ready, stale, or loading, a compact "Browse the catalog" link MUST appear below the card grid, or below the loading region, and open the existing catalog.
- **FR-022**: In the empty state, the existing Browse and Search actions MUST remain available, and the lower "Browse the catalog" link MUST NOT be duplicated.
- **FR-023**: In the error state, the existing Retry and Browse actions MUST remain available, and the lower "Browse the catalog" link MUST NOT be duplicated.
- **FR-024**: In the loading state, the header popular-category link MUST NOT be shown and the lower "Browse the catalog" link MUST be shown and open the existing catalog.
- **FR-025**: The header link and the lower catalog link MUST use existing routes; the feature MUST NOT add a route, filter, or destination.

#### Disabled and preserved behavior

- **FR-026**: When recommendations are disabled, the recommendation region MUST render nothing and MUST make no provider request.
- **FR-027**: When recommendations are disabled, the existing full "Start browsing" card MUST remain on Home and MUST open the catalog.
- **FR-028**: The feature MUST preserve provider attribution, the provider-popularity basis label, provider order, and the cap of up to 12 cards.
- **FR-029**: The feature MUST preserve the stale label and last-updated time, the empty-state and error-state distinctions, the retry behavior, and the existing announcements.
- **FR-030**: The feature MUST preserve the existing exclusion of already-saved titles and the existing media-scope refetch behavior.
- **FR-031**: The feature MUST NOT introduce personalized language, match scores, quality claims, availability claims, "Watch now", "Play", or an outbound provider destination.
- **FR-032**: Changing the media scope or activating Retry MUST NOT move focus away from the control the visitor activated.

#### Accessibility and responsiveness

- **FR-033**: The information control, media-scope buttons, header link, cards, lower catalog link, and state actions MUST be keyboard reachable in logical order with visible focus.
- **FR-034**: Cards MUST remain a semantic list.
- **FR-035**: Home MUST NOT scroll horizontally at 360, 768, 1024, or 1440 CSS px width, or at 200% zoom.
- **FR-036**: Initial page load MUST NOT steal focus.
- **FR-037**: The feature MUST NOT change Browse, Search, Saved, detail pages, providers, data, requests, storage, routes, or backend behavior.

## Supersession Record

Feature 012 supersedes only the Home composition/order and explanation mechanism identified below, and only while recommendations are enabled. All other obligations in Features 001, 002, and 009 remain in force.

| Source | Clause | Requirement before Feature 012 | Effect of Feature 012 |
|---|---|---|---|
| Feature 009 `contracts/area.md` | Composition rules | The Home heading and tagline, then the "Start browsing" section, then the area; the area has an h2 and a "How recommendations work" details block; the media control is above the section; the section has an h3. | Superseded for Home while recommendations are enabled. The compact header is followed immediately by one region with one "Popular now" h2, the scope control in the section header, the information control, and no h3. |
| Feature 009 `contracts/area.md` | Area accessibility contract | The explanation is a permanently reachable native details/summary; the media control is above the section it controls; the section uses an h3. | Superseded only for the explanation mechanism and header composition. The complete explanation remains always reachable through the circular information control and modal, and all other accessibility guarantees remain. |
| Feature 009 `contracts/area.md` | Media scope contract | Exactly one section at a time, one media scope, no merged lists; the control is component state only. | Not superseded. Only the control's placement moves into the section header. |
| Feature 009 task T018 | Explanation component | A native details/summary explanation always rendered in the area header. | Superseded by FR-012 through FR-019. The complete existing copy is retained inside the modal. |
| Feature 009 task T022 | Home composition | Render the area after the existing "Start browsing" section. | Superseded by FR-003 and FR-004. The area renders immediately after the page header and the standalone card above it is omitted while the capability is enabled. |
| Feature 002 task T056, Feature 002 FR-074, and the Feature 001 Home contract | Standalone working catalog entry on Home | Home replaces the foundation placeholder with a working entry point to Browse, presented as the standalone "Start browsing" card. | Superseded only as to the placement and visibility of that standalone card while recommendations are enabled. The obligation to provide a working catalog entry remains satisfied by the header popular-category link, the lower "Browse the catalog" link, and the existing state actions. |
| Feature 009 spec FR-060 and FR-127 | Persistently reachable full explanation | The "How recommendations work" explanation must be reachable from the area at all times. | Not superseded. The circular information control is present and operable in all states. Only the permanently visible disclosure mechanism is replaced. |

### Preserved obligations

- The complete explanation content remains mandatory and truthful; it may not be shortened, reworded, or removed.
- A working catalog entry remains mandatory on Home in every recommendation state, including when recommendations are disabled.
- Provider attribution, the non-personalized basis, provider order, the 12-card cap, stale labeling, state distinctions, retry behavior, announcements, and the prohibition on personalized language and availability claims remain in force.
- Feature 001's one-h1 and localization obligations, Feature 002's catalog routes, and Feature 009's data, provider, and state contracts remain in force.
- The completed Feature 001, 002, and 009 specifications are not rewritten by this feature.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: In every tested enabled-and-ready case at 360 CSS px width and at desktop width, the "Popular now" heading and at least the first recommendation card are visible in the initial viewport without scrolling.
- **SC-002**: In 100% of enabled Home renders, zero standalone "Start browsing" cards and zero separate "Discover" headings or descriptions appear between the page header and the recommendation region.
- **SC-003**: In 100% of tested loading, ready, stale, empty, and error states, exactly one operable information control is present, and activating it exposes the complete explanation in a modal.
- **SC-004**: In 100% of tested modal sessions, Escape and the explicit close control close the modal, focus stays contained while open, the background (including the media-scope control) is inert and does not scroll, and focus returns to the information control.
- **SC-005**: In 100% of tested ready and stale states, the header popular-category link opens the correct media-scope category, and the lower catalog link opens the catalog; in the loading state, the lower catalog link opens the catalog and the header popular-category link is absent.
- **SC-006**: In 100% of tested empty and error states, the existing actions remain available and the lower catalog link is not duplicated.
- **SC-007**: With recommendations disabled, 100% of tested Home renders show no recommendation region or popular request and still show a working "Start browsing" card.
- **SC-008**: Zero tested Home states scroll horizontally at 360, 768, 1024, or 1440 CSS px width or at 200% zoom.
- **SC-009**: Zero tested Home states use personalized language, match scores, quality claims, availability claims, "Watch now", or "Play".
- **SC-010**: 100% of tested English and Spanish renders show localized information-control and modal copy with zero raw translation keys and no untranslated fallback.

## Assumptions

- Feature 009's guest recommendation capability and its flag remain in their current state; this feature changes presentation only and does not change the release gate.
- The existing "Popular now", basis, attribution, state, and explanation copy is retained; only the disclosure mechanism and section composition change.
- The existing disclosure/dialog pattern introduced for other surfaces is available and reusable without adding a new dependency or interaction model.
- The existing popular category routes for Movies and TV shows remain available and unchanged.
- The page header keeps its current heading and tagline text; no new product copy is introduced.
- "First viewport" is assessed at a common mobile viewport such as 360×640 CSS px and at larger widths, with the section heading and at least one card visible without scrolling.
- The recommendation area remains on Home only and remains gated by the validated configuration flag.
- No new entity, data store, provider call, route, or request is introduced by this feature.
