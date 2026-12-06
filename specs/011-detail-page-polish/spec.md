# Feature Specification: Movie and TV Detail Pages UI Polish

**Feature Branch**: `feat/011-detail-page-polish`

**Created**: 2026-12-06

**Last Updated**: 2026-12-06

**Status**: Draft

**Input**: User description: "Refine the movie and TV show detail pages introduced in Feature 010, improving interaction consistency, visual clarity, accessibility, and overall polish. This feature must preserve the existing application architecture, data models, business logic, integrations, privacy constraints, and localization behavior. The work focuses on targeted UI improvements rather than a redesign of the entire detail page."

## Overview and Scope

Feature 011 is a targeted presentation and interaction refinement of the movie and TV show detail pages delivered by Feature 010. It keeps the existing page information architecture, data sources, route behavior, business rules, privacy posture, and English/Spanish localization. It replaces several text-heavy controls and disclosures with compact, accessible icon controls; fixes active-section tracking in the sticky navigation; clarifies selected states; introduces consistent image fallbacks; and removes the Videos section's progressive "Show more / Show fewer" expansion so every available video is present in the horizontal list from the initial load.

The confirmed scope also includes three narrow data/presentation decisions: exposing the existing provider person identifier for cast and crew profile links, presenting the existing TMDB availability destination as a logo mark while preserving the existing JustWatch text attribution, and moving the complete YouTube and JustWatch disclosures into reusable dialogs while preserving their content. The only data-contract change permitted by this feature is the minimal cast/crew person identifier needed by FR-008; this narrow exception refines, and is the sole exception to, the original data-model preservation statement. The feature does not redesign unrelated pages, add a new metadata source, change existing provider destinations, add external services, or introduce a UI/icon dependency.

The specification is based on the actual repository state after Feature 010 (commit `c9a4932`) and re-verified against the current working tree. Where a requirement cannot be satisfied by the current implementation, a required destination or asset cannot be verified, or a requirement conflicts with an approved specification, this document records the gap rather than inventing a resolution.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - The navigation always shows where I am (Priority: P1)

A visitor on a long TV show detail page uses the sticky section navigation to jump between Videos, Where to watch, Seasons, Cast, and Similar titles. After selecting a destination, the highlighted item must match the section the visitor is actually viewing, including while the page is still smooth-scrolling. When the visitor scrolls manually afterwards, the highlight follows the section in view.

**Why this priority**: A stale highlight makes the primary orientation aid on a long page untrustworthy. The defect is visible today when a click scrolls to "Where to watch" while "Videos" remains active.

**Independent Test**: Open a detail page with at least four rendered sections, activate each navigation item, and verify that exactly one item is current at rest and during the scroll; then scroll manually and at the document end and verify the highlight follows the section in view.

**Acceptance Scenarios**:

1. **Given** a loaded detail page with at least two navigable sections, **When** the visitor activates "Where to watch", **Then** the page scrolls to that section and "Where to watch" is the only current navigation item once scrolling settles.
2. **Given** the visitor activates a far section while a smooth scroll is running, **When** intermediate sections pass through the viewport, **Then** the highlight does not visibly revert to an earlier section and then jump forward again.
3. **Given** the visitor scrolls manually through the page, **When** a different section becomes the current one, **Then** exactly one navigation item becomes current and the current item is conveyed by accessible state, not color alone.
4. **Given** the page is scrolled to the bottom, **When** the final section is visible, **Then** the final navigation item is current and never a stale earlier item.
5. **Given** a reduced-motion preference, **When** the visitor activates an item, **Then** the scroll is immediate and the same current-item behavior applies.

---

### User Story 2 - Compact actions stay understandable and operable (Priority: P1)

A visitor wants to add a title to the watchlist, add it to favorites, or jump to the trailer. These actions are presented as compact circular icon controls with tooltips, accessible names, and clear selected states, while "Back to catalog" remains a text link.

**Why this priority**: The actions are core detail-page capabilities. Replacing text with icons is only acceptable if discoverability, state, and keyboard access are preserved.

**Independent Test**: Render a movie with personal lists and trailers enabled, verify the three icon controls, their tooltips and accessible names, their selected/unselected states, keyboard focus, and that adding/removing still updates the saved state. Verify "Back to catalog" remains a text link with an arrow icon.

**Acceptance Scenarios**:

1. **Given** a movie detail page, **When** the visitor hovers or focuses the watchlist control, **Then** a localized tooltip explains the action and the control exposes the title and collection in its accessible name.
2. **Given** a title already in the watchlist, **When** the overview renders, **Then** the watchlist control exposes a selected appearance and assistive state distinct from the unselected state.
3. **Given** a keyboard-only visitor, **When** they tab to each icon control, **Then** a visible focus indicator appears and the tooltip is available.
4. **Given** the "Back to catalog" action, **When** the page renders, **Then** it remains a text link with a left-arrow icon and is not converted into an icon-only control.

---

### User Story 3 - Video actions are compact, every video is reachable, and privacy is preserved (Priority: P1)

A visitor browsing video cards sees a circular play control for in-app playback and a circular YouTube control for external viewing. A nearby information control explains that the external action opens YouTube in a new tab and leaves Walplay. Every video available in the section's inventory is present in the horizontal list from the start, with no "Show more videos" or "Show fewer videos" step. No third-party request or playback occurs before explicit activation.

**Why this priority**: Feature 008's privacy and explicit-activation contract is non-negotiable. The UI change must not weaken it, and a horizontal list that hides available videos defeats the purpose of the carousel.

**Independent Test**: On a clean session, open a detail page with more than six videos before any video activation. Verify every delivered video is present in the list, the list can be traversed from first to last with its controls, keyboard and touch navigation work, and the network log shows zero YouTube requests and zero iframes. Activate play and verify exactly one privacy-enhanced player loads. Activate the external action and verify it opens the authorized YouTube destination in a new tab, without navigating the detail page away.

**Acceptance Scenarios**:

1. **Given** an unactivated video card with embedded playback available, **When** the visitor activates the play control, **Then** the selected video begins loading in the in-page player and the control state reflects selection.
2. **Given** an unactivated video card, **When** the page is idle, **Then** no YouTube iframe, image, or network request exists.
3. **Given** the YouTube external control, **When** the visitor hovers or focuses it, **Then** its accessible name and tooltip communicate "opens YouTube" and "opens in a new tab and leaves Walplay".
4. **Given** the visitor activates the YouTube external control, **When** the new tab opens, **Then** the detail page keeps its current selection, player state, and scroll position.
5. **Given** a section inventory with more videos than fit on screen, **When** the Videos section first loads, **Then** every video in the inventory is present in the horizontal list and no expansion control is rendered.
6. **Given** the horizontal video list, **When** the visitor uses the previous and next controls, **Then** the list moves through its items from first to last and the controls are disabled at the corresponding boundary.
7. **Given** a touch device, **When** the visitor swipes the video list horizontally, **Then** native horizontal scrolling reaches every video.
8. **Given** a keyboard-only visitor, **When** they tab through the video list, **Then** every video card and both carousel controls are reachable in a logical order with a visible focus indicator, and focused cards scroll into view.
9. **Given** a section with no available videos, **When** the section renders, **Then** the existing empty state is shown and no carousel controls are rendered.
10. **Given** the Videos section is merely displayed, **When** no video has been activated, **Then** no playback starts and no third-party playback request is made.

---

### User Story 4 - Legal and explanatory information is available without permanent clutter (Priority: P1)

A visitor can open a reusable dialog from a circular information control to read the complete YouTube disclosure, including its Terms and Privacy links, or the complete JustWatch availability disclaimer in the selected language.

**Why this priority**: Existing legal/attribution disclosures must remain complete and reachable even when their permanent text is removed from the page surface.

**Independent Test**: Open each information dialog with pointer and keyboard, verify the title, complete content, both languages, external links, focus entry, Escape/close behavior, scrolling, and focus restoration. Confirm the disclosures are still available when the dialog is closed.

**Acceptance Scenarios**:

1. **Given** the Videos section, **When** the visitor activates its information control, **Then** a modal dialog opens with the full YouTube disclosure and working Terms and Privacy links.
2. **Given** the Where to watch section in English, **When** the visitor opens the information dialog, **Then** the full JustWatch disclaimer is shown in English; the same check in Spanish shows the full Spanish disclaimer.
3. **Given** an open dialog, **When** the visitor presses Escape or activates the close control, **Then** the dialog closes and focus returns to the control that opened it.
4. **Given** an open dialog on a narrow viewport with long content, **When** the content exceeds the viewport, **Then** the dialog content scrolls without the page background scrolling or receiving interaction.

---

### User Story 5 - Selected states are clear without extra text (Priority: P2)

A visitor can tell which video and which season are selected from the card treatment alone, without a visible "Selected" label, while assistive technology still receives the selected state.

**Why this priority**: Removing the label reduces visual noise but must not remove the distinction or the semantic state.

**Independent Test**: Select a video and a season, verify the accent border/background treatment, verify the accessible selected state remains, verify keyboard focus is visually distinct from selection, and verify selection still drives playback and episode loading.

**Acceptance Scenarios**:

1. **Given** a video card that is not selected, **When** the visitor selects it, **Then** the card gains the defined accent border and subtle background treatment and no visible "Selected" text remains.
2. **Given** the selected video card, **When** it also receives keyboard focus, **Then** the focus ring remains distinguishable from the selected treatment.
3. **Given** a TV show season selector, **When** a season is selected, **Then** the selected control uses the same visual language as a selected video card and retains its accessible pressed state.

---

### User Story 6 - Where to watch is readable at a glance (Priority: P2)

A visitor sees each streaming provider as a centered logo inside a circular elevated container, with the provider name available on hover/focus and to assistive technology. A provider without a usable logo gets an understandable fallback. TMDB and JustWatch attribution remain available.

**Why this priority**: Provider recognition is faster with logos, but removing names must not make providers unidentifiable or make non-interactive logos look clickable.

**Independent Test**: Render availability with logos, without logos, and with a failing logo; verify the circular treatment, aspect ratio, tooltip, accessible name, fallback, and that no provider entry behaves like a link.

**Acceptance Scenarios**:

1. **Given** a provider with an authorized logo, **When** the availability section renders, **Then** the logo is centered in a 48–52 px circular container with no adjacent provider-name text and exposes the provider name to assistive technology and a tooltip.
2. **Given** a provider without a usable logo, **When** it renders, **Then** a consistent fallback that names the provider appears in the same circular container and no broken image is shown.
3. **Given** a provider entry, **When** the visitor clicks or presses it, **Then** nothing happens because provider entries are informational, not links.

---

### User Story 7 - Images fail gracefully everywhere (Priority: P2)

A visitor on a slow or blocked network sees a consistent dark-surface fallback instead of a broken-image icon, and the layout does not jump when an image fails.

**Why this priority**: Detail pages display many images from an external provider. Broken images undermine the calm, trustworthy presentation.

**Independent Test**: Force failures for posters, backdrops, video artwork, episode stills, cast/crew portraits, related-title posters, and collection artwork; verify every container keeps its dimensions, uses the fallback treatment, and shows no broken-image icon or layout shift.

**Acceptance Scenarios**:

1. **Given** a poster or related-title image that fails, **When** the failure occurs, **Then** the container keeps its 2:3 aspect ratio and shows the shared fallback.
2. **Given** a backdrop, video artwork, or episode still that fails, **When** the failure occurs, **Then** the container keeps its aspect ratio and shows the shared fallback without collapsing.
3. **Given** a cast or crew portrait that fails, **When** the failure occurs, **Then** the existing portrait fallback remains and no broken image appears.

---

### User Story 8 - Cast and crew can reach TMDB profiles when available (Priority: P3)

A visitor selects a cast or crew portrait or name and opens that person's TMDB profile in a new tab, with a small external-link indicator; entries without a valid profile stay informational.

**Why this priority**: Useful navigation. The provider already supplies a person identifier in its credits response, but the current application boundary drops it; this feature exposes that identifier so the profile destination can be reliable rather than name-derived.

**Independent Test**: Render credits whose data includes the provider person identifier and verify portrait, name, and icon share the generated TMDB profile destination and new-tab warning; render a credit whose identifier is absent or invalid and verify no link and no icon appear and the portrait fallback is preserved.

**Acceptance Scenarios**:

1. **Given** a cast or crew entry with a valid provider person identifier, **When** the entry renders, **Then** the portrait and displayed name are links to the same TMDB person profile, open in a new tab, and expose a visible focus state.
2. **Given** a cast or crew entry with a valid identifier, **When** the entry renders, **Then** a small circular external-link icon with a localized "View profile on TMDB" tooltip accompanies the entry and uses the same destination.
3. **Given** a cast or crew entry without a valid identifier, **When** the entry renders, **Then** the portrait and name are not links, no external-link icon appears, and the existing portrait fallback is preserved.
4. **Given** a cast or crew entry, **When** the entry renders, **Then** the character, job title, or crew role remains informational text and is never a separate link or button.

---

### User Story 9 - Service identity and availability destination are accurate (Priority: P2)

A visitor sees a TMDB logo as the existing availability destination action in the Where to watch section. The TMDB availability mark links to the URL the availability source already supplies for the title and region. The page-level TMDB attribution remains a non-linked logo plus required statement, and the JustWatch attribution remains its existing localized text. No service is interchanged, no new URL is invented, and no JustWatch logo is introduced in this feature.

**Why this priority**: Attribution and destination accuracy are trust and legal requirements. Mixing services or inventing destinations would misrepresent the source of the data.

**Independent Test**: Render an availability result with a source-supplied destination and verify the TMDB logo links to exactly that URL in a new tab, with the accessible name and tooltip carrying the leaving/new-tab warning and no separate information control. Render an availability result without a destination and verify no link or mark appears. Render the page-level attribution and verify it remains the existing logo plus statement, not the availability link. Render JustWatch and verify the existing text attribution is present and not a link.

**Acceptance Scenarios**:

1. **Given** an availability result with a valid source-supplied TMDB destination, **When** the Where to watch section renders, **Then** the existing TMDB logo appears in the circular elevated treatment and links to exactly that destination in a new tab with the existing safe `rel` behavior.
2. **Given** the TMDB availability destination mark, **When** the visitor hovers or focuses it, **Then** its accessible name and tooltip identify the action and TMDB and explain that the link opens TMDB in a new tab and takes the visitor outside Walplay.
3. **Given** no source-supplied destination, an unsupported region, or a destination that fails the TMDB host checks, **When** the availability section renders, **Then** the TMDB availability mark does not render and no URL is constructed.
4. **Given** the page-level TMDB attribution area, **When** it renders, **Then** it remains the existing TMDB logo plus required non-endorsement statement and is not repurposed as the availability destination link.
5. **Given** the JustWatch attribution area, **When** it renders, **Then** the existing localized text attribution remains visible, is not a link or button, and no JustWatch logo is substituted.
6. **Given** the TMDB availability mark or the JustWatch text attribution, **When** the visitor uses keyboard or pointer, **Then** each identifies its service correctly and does not describe or link to the other service.

---

### Edge Cases

- The sticky navigation is rendered while a section is still loading or in an inline error state; its item must still reach the section.
- A section resolves empty after its navigation item appeared; the item disappears and the current state moves to a remaining section.
- The navigation height changes because labels wrap, text is enlarged, or the viewport is resized; offsets and active tracking remain correct.
- The document is shorter than the viewport, or the last section is short; the final item must still become current at the document end.
- A click-initiated smooth scroll is interrupted by manual scrolling or by a route/language change; the highlight must reflect the real position without a stale lock.
- The visitor opens a dialog while a tooltip is visible; the tooltip must be dismissed and must not overlay the dialog.
- A dialog contains a link that opens a new tab; closing the dialog returns focus to the triggering information control.
- The visitor uses 200% zoom or increased text spacing with the dialog, the navigation, and the provider circles.
- A provider logo URL fails after a first successful render (for example, a re-render with a new region).
- A cast or crew profile image is missing but a profile destination exists, or vice versa.
- A cast or crew entry has a valid person identifier but no portrait, or a portrait but no identifier: the link applies only when the identifier is valid, and the portrait fallback remains independent.
- The provider person identifier is zero, negative, non-integer, missing, or malformed: the entry stays informational and no profile URL is constructed.
- The TMDB logo asset is missing or fails to load: the mark uses an accessible fallback and no wrong-service logo is substituted.
- The availability result has no destination, or the destination is malformed, unauthorized, or not a TMDB host: the TMDB availability mark is omitted and no URL is constructed.
- The page-level TMDB attribution area renders: it remains the existing logo plus required statement, is not the availability destination link, and is not turned into a new external link.
- The JustWatch attribution renders: the existing localized text remains, no JustWatch logo is introduced, and the text never becomes a button or link.
- The TMDB availability mark is a single control: its tooltip explains leaving Walplay and opening TMDB in a new tab, and activating it follows only its own destination.
- A permanent disclosure is removed but its dialog is closed: the complete disclosure content is still reachable, and no privacy or attribution claim disappears from the product.
- A saved-state action is pending or fails while the icon control is used; pending and error feedback remain available.
- The selected video is also currently loading or playing; selection and playback indicators must not contradict each other.
- An image fails in a carousel; the carousel's size and scroll position must not collapse.
- JavaScript-driven tooltips must not be the only way to obtain the accessible name.
- The video inventory contains exactly one video: the list renders it, no expansion control appears, and the previous/next controls are disabled or not shown.
- The inventory contains many videos: all delivered videos are present, the list can be traversed to the last item, and focus or keyboard navigation does not strand the visitor at the first group.
- The inventory is empty: the existing empty state appears, no video list container with controls is rendered, and no third-party request is made.
- A video's artwork fails to load while the video is still in the list: the video card stays present and navigable, and the fallback treatment appears.
- The list is resized, the viewport rotates, or the interface language changes while the list is scrolled: the list keeps its items and the boundary controls recalculate correctly.
- The visitor reaches the start or end of the list with keyboard or pointer; the corresponding control is disabled and does not scroll past the boundary.
- The Videos section is present only because its capability is enabled but the inventory is loading, stale, or failed; the existing loading, stale, error, and empty states remain authoritative and no incomplete carousel is presented as a complete inventory.

## Requirements *(mandatory)*

### Functional Requirements

#### FR-001: Sticky navigation synchronization

- System MUST keep the existing sticky, horizontally scrollable section navigation and its present visual styling.
- The navigation MUST indicate exactly one current section.
- The current indicator MUST reflect the section in view after click-triggered, programmatic, manual, and smooth scrolling.
- A click-triggered destination MUST remain current while the page is travelling to it, and MUST NOT be overwritten by observations of intermediate sections.
- The synchronization MUST account for the measured sticky navigation height, the section scroll offsets, viewport resizing, and the document end.
- The synchronization MUST NOT rely exclusively on click handlers or on URL fragments.
- System MUST NOT add or change URL fragments, browser history entries, or route state.
- The navigation MUST preserve reduced-motion behavior, mobile horizontal scrolling, and the existing minimum target size.
- State updates MUST be coalesced so manual scrolling does not announce on every frame.
- When a rendered section is removed, the current state MUST move to a remaining rendered section without pointing at a missing target.

#### FR-002: Overview action buttons

- The watchlist, favorites, and trailer-entry actions MUST be compact circular icon-only controls.
- Each control MUST use an inline SVG icon consistent with the existing icon conventions; no icon library may be added.
- Each control MUST use a circular elevated surface with a subtle border and restrained shadow from the existing design tokens.
- Each control MUST have a localized accessible name that identifies the action and, where the existing contract requires it, the title and collection.
- Each control MUST have a localized tooltip available on pointer hover and keyboard focus.
- Existing action behavior, saved-state management, pending state, failure feedback, and capability gating MUST be preserved.
- Saved/selected and unsaved/unselected states MUST be visually distinguishable and MUST expose an assistive state (for example, pressed).
- Every control MUST have a visible keyboard focus indicator distinct from the selected state.
- The trailer entry MUST keep its existing behavior of reaching the Videos section and moving focus there.
- "Back to catalog" (or "Back to search" when applicable) MUST remain a text link with a left-arrow icon and a subtle secondary style; it MUST NOT become an icon-only control.
- The existing storage notice for guest personal lists MUST remain available; it MUST NOT be hidden behind the icon controls.

#### FR-003: Video card actions

- Each video card MUST replace its text actions with circular icon-only controls: one for in-app playback and one for the authorized external YouTube destination.
- The play control MUST use a recognizable play icon; the external control MUST use a recognizable YouTube mark or icon drawn with the existing inline SVG approach.
- Both controls MUST use the same circular elevated container language as FR-002 and MUST have localized accessible names and tooltips.
- The play control MUST preserve the existing per-video accessible activation semantics, including the video title, selection state, and playing state.
- The external control MUST preserve the authorized destination for that video, open it in a new tab, and keep the detail page state on return.
- No autoplay, preload, prefetch, iframe, or third-party request may occur before explicit activation.
- The external YouTube control's accessible name and tooltip MUST communicate that the action opens YouTube in a new tab and takes the visitor outside Walplay.
- No separate per-video information control is required; the warning lives on the external control itself.
- No permanent explanatory paragraph may be added below the actions.
- If a video has no authorized external destination, the external control MUST NOT be rendered.

#### FR-004: Reusable information dialogs

- The permanent YouTube disclosure MUST be removed from the featured video area and the video list, and the permanent JustWatch availability disclaimer MUST be removed from the Where to watch section; both MUST be made available through a reusable modal dialog. No partial permanent copy may remain on any page surface.
- One reusable dialog component MUST serve both disclosures; it MUST support a title, body content, optional links, and a close action.
- Each triggering control MUST be a circular information icon with a localized accessible name and a concise localized tooltip.
- Tooltips MUST describe only the information available behind the icon. They MUST NOT contain the complete disclosure and MUST NOT replace the dialog.
- The disclosure information control MUST be distinguishable from the FR-003 external-action information control. It MUST have its own accessible name and tooltip, and neither control may substitute for the other.
- The dialog MUST have an accessible title and description, modal semantics, and a close control.
- Focus MUST move into the dialog when it opens and MUST return to the triggering control when it closes.
- Escape MUST close the dialog.
- Background content MUST not be interactive while the dialog is open.
- Long content MUST scroll inside the dialog on desktop and mobile.
- The complete existing YouTube disclosure MUST be preserved, including the existing Terms of Service and Privacy Policy links and their existing URLs. No external URL may be invented or replaced.
- The complete existing JustWatch disclaimer MUST be preserved in English and Spanish. It MUST NOT be removed, shortened, or weakened.
- The short JustWatch attribution line is not the complete disclaimer. It remains visible as localized text in this feature; the disclaimer itself always remains available through the dialog. No JustWatch logo is introduced by FR-022.
- The dialog MUST work with keyboard and pointer and MUST remain usable at 200% zoom.
- The dialog MUST NOT be used for content other than the defined disclosures in this feature.
- **Supersession:** This feature explicitly refines the visibility mechanism of Feature 008 FR-070/FR-106, Feature 006 FR-069, and the derivative visibility clauses in Feature 010 FR-052/FR-105. Those clauses required the complete disclosure or attribution text to be permanently visible before activation or without interaction. Feature 011 replaces permanent visibility with a clearly labeled, keyboard-operable information control that opens the complete disclosure. The disclosure content, Terms/Privacy links, privacy protections, and attribution obligations remain in force; only the requirement that the full text be permanently exposed is superseded. The supersession MUST be recorded in planning and MUST NOT be interpreted as permission to shorten, reword, or remove the underlying content.

#### FR-005: Selected video card styling

- The visible "Selected" text label MUST be removed from video cards and the featured cover.
- The selected card MUST use an accent border and a subtle accent background treatment built from existing semantic tokens.
- The selected state MUST remain exposed to assistive technology without duplicate or conflicting announcements: `aria-current` on the selected card and `aria-pressed` on its play control, consistent with the existing semantics.
- The selected treatment MUST be visually distinguishable from keyboard focus.
- Contrast for text and the selection indicator MUST meet WCAG 2.2 AA.
- Video selection, playback activation, and the single-player rule MUST remain unchanged.

#### FR-006: Streaming provider logos

- Each provider MUST be presented as a logo inside a circular elevated container approximately 48–52 px in diameter.
- Adjacent provider-name text MUST be removed from the default presentation.
- The logo MUST be centered and preserve its aspect ratio with contain behavior.
- Containers MUST use subtle borders, restrained shadows, and consistent spacing from existing tokens.
- Each provider MUST expose its supplied name through an accessible name and a localized tooltip.
- The provider entry MUST preserve the supplied name and availability data; no provider field may be invented.
- Provider entries MUST remain non-interactive: no pointer cursor, no link role, no click action.
- If the logo is missing, malformed, unauthorized, or fails to load, a consistent fallback MUST appear inside the same circular container and MUST keep the provider identifiable by name to assistive technology.
- The fallback MUST NOT display a broken-image icon.
- The existing authorization gate for provider logo display MUST be respected.
- The existing provider category grouping, ordering, and freshness information MUST be preserved.
- Provider logos are streaming-service marks and MUST NOT be used as, or interchanged with, the TMDB availability mark or the JustWatch text attribution. The JustWatch attribution is preserved separately by FR-022.

#### FR-007: TMDB availability destination mark

- The existing text-based "View availability details" action in the Where to watch section MUST be replaced by the existing TMDB logo inside a circular elevated container consistent with FR-006 and the Feature 011 visual language. The JustWatch logo MUST NOT be used for this action.
- The mark MUST preserve the existing source-supplied destination exactly: `destination.url` from the availability result, with the existing `target="_blank"` and `rel="noopener noreferrer"` behavior. No URL may be constructed, templated, inferred, or replaced.
- The mark MUST render only when the availability result supplies a destination that passed the backend's existing TMDB host authorization and the frontend's defense-in-depth TMDB host check (HTTPS, no credentials, allowlisted TMDB hostname from shared config). If the destination is absent, malformed, unauthorized, or not a TMDB destination, the mark MUST NOT render and no substitute URL may be used.
- The destination is the existing TMDB availability page for the title and active region (for example, `https://www.themoviedb.org/movie/{id}/watch?locale={region}` as supplied by the source). It is not a new attribution URL and does not change the availability integration.
- The mark MUST have a localized accessible name that identifies the action, names TMDB, and communicates that it opens an external website in a new tab.
- The destination mark's localized accessible name and tooltip MUST explain that it opens TMDB in a new tab and takes the visitor outside Walplay. No separate adjacent information control is required.
- The permanent "View availability details" and "Opens {host} in a new tab" text MUST be removed. The tooltip and accessible name carry that explanation instead.
- The page-level TMDB attribution area (`ProviderAttribution`) is separate. It remains the existing logo plus required non-endorsement statement, is not the availability destination link, and MUST NOT be converted into a new external link by this feature.
- The TMDB availability destination mark is distinct from the TMDB attribution mark and from the JustWatch attribution. Each must use the correct service identity and its actual destination.
- No new TMDB URL, attribution URL, or destination is authorized by this requirement.

#### FR-008: Cast and crew external profiles

- Cast and crew data MUST include the existing TMDB person identifier supplied by the provider. The provider credits response already contains a numeric `id`; this feature exposes it through the internal credits contract as a stable person identifier (conceptually `personId`, mapped from TMDB `id`/`person_id`).
- The identifier MUST be a positive integer. Missing, zero, negative, non-integer, or malformed identifiers MUST be treated as unavailable.
- A valid identifier MUST be used to form the canonical TMDB person profile destination under the approved TMDB web base and person path. Profile destinations MUST NOT be constructed from person names, credited character names, crew roles, or portrait URLs.
- The feature MUST NOT add an API request, a provider call, or any data field beyond the person identifier needed by this requirement. The permitted contract change is limited to carrying the provider-supplied identifier through the existing server boundary, internal credits model, API response, frontend schema, fixtures, and tests.
- When a valid identifier exists, the person's portrait and displayed name MUST be links to the same TMDB person profile and MUST open in a new browser tab.
- A small circular external-link icon MUST accompany such entries, use the same destination, and have a localized "View profile on TMDB" tooltip and accessible name that communicates the new tab. The visible mark may be smaller, but its interactive hit area MUST meet the shared icon-control minimum of 44×44 CSS px.
- The portrait, name, and external-link icon MUST be keyboard accessible and have visible focus indicators. The icon and any link on the name or portrait MUST share one destination and MUST NOT create competing or redundant actions.
- The character, job title, or crew role MUST remain informational text and MUST NOT become a separate link or button.
- Entries without a valid identifier MUST remain informational: no link, no external-link icon, and the existing portrait fallback. A portrait with no identifier MUST NOT be made clickable.
- The behavior MUST be identical for cast and crew.
- The existing card layout, responsive behavior, content hierarchy, preview limits, and portrait fallback MUST be preserved.
- No additional profile source, including Wikipedia, may be introduced.

#### FR-009: Selected season styling

- The visible "Selected" text label MUST be removed from the season selector.
- The selected season MUST use the same selected visual language as a selected video card (accent border and subtle background).
- The existing accessible pressed state MUST be preserved.
- Selection styling MUST be distinguishable from keyboard focus.
- Season selection, the season address behavior, and episode loading MUST remain unchanged.

#### FR-010: Shared image fallbacks

- A consistent fallback treatment MUST cover every image the detail pages render: movie/TV posters, backdrops and hero imagery, trailer artwork (the title backdrop or poster used behind the video), episode stills, cast and crew portraits, similar-title posters, and collection artwork.
- The fallback MUST prevent the browser's broken-image indicator.
- Each container MUST preserve its expected aspect ratio and dimensions so failure causes no layout shift.
- The existing object-fit behavior for successful images MUST be preserved for the corresponding container.
- Fallbacks MUST use the Walplay dark surface, border, and text tokens and a single visual language.
- Fallbacks MUST be decorative when adjacent text already identifies the content, and MUST NOT create duplicate or misleading announcements.
- A loading state MUST remain distinguishable from a failed/unavailable state where the current UI shows one (for example, surface skeletons).
- Existing image sources, `srcSet`, `sizes`, lazy loading, decoding, and performance behavior MUST be preserved.
- No new image service, proxy, or dependency may be introduced.
- A reusable shared fallback or shared image component MUST be used rather than per-call-site ad hoc markup where the architecture allows it.
- Poster fallbacks MUST continue to show the title and media type where the current poster fallback does.
- Season controls currently render no season artwork and the season data model has no artwork field; this feature MUST NOT invent season artwork.

#### Cross-cutting functional requirements

- **FR-011**: All new controls MUST preserve the existing capability gating. A control MUST NOT render when its capability or underlying data is unavailable.
- **FR-012**: The page MUST retain one primary heading, the existing landmark structure, heading hierarchy, and list semantics.
- **FR-013**: The existing loading, empty, stale, error, and retry states MUST remain intact and localized.
- **FR-014**: The existing single-player, explicit-activation, and no-pre-activation-third-party-request behavior MUST remain intact.
- **FR-015**: The existing return-navigation behavior from catalog and search MUST remain intact.
- **FR-016**: The feature MUST NOT add URL fragments, browser history entries, or route parameters.
- **FR-017**: The feature MUST NOT alter the detail page's section order or section identifiers.
- **FR-018**: The feature MUST NOT introduce new backend calls, provider requests, metadata sources, or API fields, except for the single provider-supplied cast/crew person identifier explicitly authorized by FR-008. That identifier is carried through the existing boundary; it is not a new provider request.
- **FR-019**: The feature MUST NOT make informational elements (provider logos, character names, roles, media-type labels, ratings) appear interactive. A provider badge that is focusable only to expose its tooltip does not count as interactive when it has no action, no link or button role, and no pointer cursor.
- **FR-020**: The feature MUST NOT add a runtime UI, icon, tooltip, or dialog library.

#### FR-021: Complete videos list without progressive expansion

- The Videos section MUST render every video present in the section's available inventory in the horizontal list from the initial section load.
- The "Show more videos" and "Show fewer videos" controls, their expanded/collapsed state, and their progressive-expansion behavior MUST be removed.
- No pagination, expansion action, or display-side limit may hide videos that the section's inventory contains.
- The existing provider/inventory cap that bounds how many videos the backend supplies is a data-boundary constraint, not a presentation expansion step; this feature MUST NOT change that cap.
- The existing horizontal carousel interaction MUST be preserved: horizontal scrolling, snap behavior, and the previous/next navigation controls.
- The list MUST be traversable from the first video to the last using the navigation controls.
- The previous control MUST be disabled when the list is at its start, and the next control MUST be disabled when the list is at its end, where those controls are rendered.
- Native touch-based horizontal scrolling MUST remain available on mobile devices.
- Keyboard users MUST be able to reach and traverse the complete list, including every video card and the carousel controls, with a visible focus indicator.
- The existing selected-video behavior, selected visual state, and single-player behavior MUST be preserved.
- Displaying the list MUST NOT start playback, create a player, or trigger any third-party playback request; video metadata loading and list display MUST remain separate from activation.
- Lazy loading of images or other visual resources is permitted, but it MUST NOT remove videos from the list, reorder them, or make them unreachable.
- When no videos are available, the existing empty state MUST remain, and no unnecessary carousel navigation controls may be rendered.
- The Videos section's existing loading, stale, error, retry, and no-video states MUST remain authoritative; an incomplete inventory MUST NOT be presented as complete.
- Removing progressive expansion MUST NOT add a new request or a new inventory source.
- The section MUST preserve the existing video order established by the inventory ranking.
- The Videos section MUST reuse the shared Carousel behavior rather than reimplementing scrolling, snapping, controls, or keyboard behavior locally.

**Carousel interaction by input mode**

- **Desktop**: The existing previous/next controls MUST remain. Their availability MUST reflect the carousel's actual scroll position, and every available video MUST be reachable through them. No permanent expansion control may be added.
- **Mobile**: Native horizontal touch scrolling MUST remain the navigation mechanism. No additional mobile navigation buttons may be introduced. Every available video MUST be reachable by touch scrolling, and the page itself MUST NOT gain horizontal scrolling.
- **Keyboard**: The existing shared Carousel keyboard interaction pattern MUST be preserved. Every video card and every rendered carousel control MUST remain keyboard reachable, with a visible focus indicator. The feature MUST NOT invent arrow-key scrolling or another keyboard convention that the shared Carousel does not already support.

#### FR-022: JustWatch attribution preservation

- The existing localized JustWatch text attribution in the availability section MUST remain visible. Option A of Q2 is approved: no JustWatch logo or circular mark is introduced in Feature 011.
- The attribution MUST remain informational and MUST NOT be a link, button, or pointer-interactive element. No JustWatch destination exists in the current integration, and none may be invented.
- The TMDB logo MUST NOT be used as a JustWatch attribution or as a substitute for the text.
- The complete JustWatch disclaimer MUST remain available through the reusable dialog required by FR-004, in English and Spanish.
- The text attribution MUST remain visually and semantically distinct from the TMDB availability mark, the page-level TMDB attribution, the streaming-provider logos, and the information icons.
- The attribution MUST NOT imply that Walplay owns, verifies, or guarantees the availability data, and MUST NOT imply a partnership or endorsement.
- No new JustWatch URL, logo asset, integration, provider call, or data field may be introduced by this feature.
- Replacing the text with an authorized JustWatch mark is explicitly deferred to a future approved change and is out of scope for Feature 011.

### Key Entities

- **Detail Section**: A rendered region with a stable identifier, a localized label, and a navigable target. The navigation reflects only rendered sections.
- **Video Inventory**: The complete set of eligible videos the section receives for a title, in ranking order, bounded only by the existing provider/inventory limit. It is not paginated or progressively expanded by the interface.
- **Video Card**: A video inventory item with a title, type, platform, optional authorized embed and external destinations, selection state, and playing state.
- **Provider Offer**: A source-supplied provider name and optional authorized logo, grouped by availability category. It is informational and never a per-provider link.
- **Person Credit**: A cast or crew member with a name, an optional provider person identifier, an optional character/role, and an optional portrait. A valid identifier produces the TMDB profile destination; no destination is derived from the name.
- **Availability Destination**: The source-supplied TMDB page for the title and active region, opened in a new tab. It is the destination of the Where to watch mark and is not a new attribution URL.
- **Service Attribution Mark**: The TMDB logo presented in the circular elevated treatment for the availability destination. It is distinct from streaming-provider logos, information icons, the page-level TMDB attribution, and the JustWatch text attribution. It links only to the existing source-supplied destination. No JustWatch mark exists in this feature.
- **Disclosure**: A legal or explanatory text block (the complete YouTube platform disclosure or the complete JustWatch disclaimer) available through the reusable dialog, with optional external links and preserved content. Attribution marks are separate service entities, not dialog content.
- **Image Asset**: A provider-supplied poster, backdrop, still, portrait, or artwork with a display container that must survive a load failure.

## Non-Functional Requirements

- **NFR-001 Performance**: The changes MUST NOT add a runtime dependency or materially increase the JavaScript bundle. Tooltips, dialogs, and image fallbacks MUST use existing React, Tailwind, and browser capabilities.
- **NFR-002 Layout stability**: Replacing text with icons, adding fallbacks, and opening dialogs MUST NOT introduce avoidable cumulative layout shift in the primary composition.
- **NFR-003 Responsiveness**: The navigation, action groups, provider circles, dialogs, and fallbacks MUST work at 360, 768, 1024, and 1440 px widths and at 200% zoom without page-level horizontal scrolling, clipping, or overlap.
- **NFR-004 Resilience**: A failed image, tooltip, or dialog MUST NOT break the section or the page. A failed provider logo MUST degrade to the fallback.
- **NFR-005 Privacy**: No third-party request may be caused by tooltips, preloading, image optimization, or dialog initialization. Existing YouTube privacy behavior is preserved.
- **NFR-006 Maintainability**: Shared controls MUST have explicit typed props, focused responsibilities, and tests. Reusable behavior MUST not be duplicated per call site.
- **NFR-007 Backward compatibility**: Existing tests, routes, saved data, query keys, and localization resources MUST continue to work; only the presentation and interaction refinements in this spec may change.
- **NFR-008 No regression in capability isolation**: A failure in credits, availability, trailers, or related titles MUST remain contained to that surface.
- **NFR-009 Video list performance and privacy**: Rendering every inventory video MUST NOT start playback, preload a player, or issue third-party playback requests. Existing image loading behavior may remain lazy, but list completeness and navigability MUST NOT depend on an image loading. Removing progressive expansion MUST NOT add a request or increase the inventory beyond what the backend already supplies.
- **NFR-010 Minimal data-contract change**: The only contract change in this feature is carrying the provider-supplied cast/crew person identifier through the existing server boundary, internal model, API response, frontend schema, fixtures, and tests. It MUST NOT add a provider request, a new endpoint, a new metadata source, or any other field. The identifier MUST be validated; invalid identifiers degrade to the existing informational credit.

## Accessibility Requirements

- **A11Y-001**: Every icon-only control MUST have a localized accessible name; decorative SVG artwork MUST be hidden from assistive technology.
- **A11Y-002**: Tooltips MUST appear on keyboard focus as well as pointer hover, MUST be associated with the trigger (for example, `aria-describedby`), MUST be dismissible, and MUST NOT contain interactive content.
- **A11Y-003**: Tooltips MUST NOT be used to carry the complete disclosure or disclaimer. Required external-navigation warnings MUST also be present in the triggering control's accessible name. The complete legal, privacy, and attribution content MUST remain available through the dialog required by FR-004.
- **A11Y-004**: Every interactive element MUST have a visible `focus-visible` indicator using the shared focus token, distinct from selected styling.
- **A11Y-005**: Selected video and season states MUST be exposed semantically (`aria-current`, `aria-pressed`, or an equivalent) and MUST NOT rely on color alone.
- **A11Y-006**: The dialog MUST satisfy modal dialog semantics: accessible name and description, focus entry, focus containment where required, Escape, explicit close, background inertness, and focus restoration.
- **A11Y-007**: External links MUST communicate the destination and new-tab behavior in their accessible name; a visible external-link icon MUST be decorative or consistently labeled, not announced redundantly.
- **A11Y-008**: Provider logos MUST expose the provider name; provider entries MUST not acquire a false link or button role.
- **A11Y-009**: Image fallbacks MUST preserve accessible names where the image itself carried meaning, and MUST stay hidden where adjacent text already provides the name.
- **A11Y-010**: The sticky navigation MUST expose exactly one current item and MUST not announce on every scroll frame.
- **A11Y-011**: Interactive targets MUST meet the constitutional minimum of 24×24 CSS px, and primary or row actions MUST provide at least a 44×44 CSS px hit area.
- **A11Y-012**: Color contrast MUST meet WCAG 2.2 AA for normal text, large text, and interface components in normal, hover, selected, and focus states.
- **A11Y-013**: Reduced-motion preferences MUST be respected by navigation scrolling, tooltips, dialogs, and transitions.
- **A11Y-014**: All changes MUST pass axe checks for the affected surfaces and MUST be manually verified with keyboard navigation.
- **A11Y-015**: The complete video list MUST remain reachable by keyboard and by touch. The carousel navigation controls MUST have localized accessible names, visible focus, correct disabled states at the boundaries, and MUST NOT trap focus. Every video card MUST remain in the list regardless of image loading or viewport width.
- **A11Y-016**: The TMDB availability mark MUST expose the correct service name, must not be announced as JustWatch, and must not be announced as a link when no destination exists. There is no separate TMDB information control; the mark itself carries the accessible warning. The JustWatch text attribution MUST remain readable as text and MUST NOT acquire a link or button role.
- **A11Y-017**: Cast and crew portrait, name, and external-link icon links MUST expose the new-tab and TMDB destination behavior consistently; decorative duplicate icons MUST NOT create duplicate announcements. Character, job, and role text MUST remain non-interactive informational text.

## Localization Requirements

- **L10N-001**: Every new or modified user-facing string MUST use the existing i18next English and Spanish resources; no hardcoded user-facing string may be added to components.
- **L10N-002**: Tooltip text, accessible names, dialog titles and descriptions, close labels, external-link explanations, fallback labels, and navigation state announcements MUST exist in both English and Spanish.
- **L10N-003**: The YouTube disclosure content and its Terms and Privacy link labels MUST remain localized in both languages.
- **L10N-004**: The complete JustWatch disclaimer MUST exist in both languages and MUST be the same substantive disclaimer.
- **L10N-005**: Provider names and person names are provider-supplied and MUST NOT be translated by Walplay.
- **L10N-006**: Missing translations MUST fall back to English and MUST NOT display raw translation keys.
- **L10N-007**: Locale-sensitive formatting (dates, numbers, ratings) MUST remain unchanged.
- **L10N-008**: Language switching while a dialog, tooltip, or selection is active MUST not leave stale English or Spanish text.
- **L10N-009**: The expand, collapse, and expansion-announcement copy removed by FR-021 MUST no longer be rendered. Any carousel control labels introduced or retained by the videos list MUST exist in both English and Spanish.
- **L10N-010**: TMDB availability accessible names, service tooltips, "View profile on TMDB", new-tab warnings, person-link labels, and the existing JustWatch text attribution MUST exist in both English and Spanish. Service names themselves are proper nouns and MUST NOT be translated inconsistently.

## Dependencies and Implementation Constraints

### Current stack and conventions

- Frontend: React 19, React Router 7, TanStack Query 5, Zod 4, i18next/react-i18next, Tailwind CSS 4 with `@theme` tokens. Testing: Vitest 3, Testing Library, jest-dom, user-event, vitest-axe, jsdom.
- Shared UI currently provides `Button`, `Link`, `Skeleton`, `LiveRegion`, `ExpandableText`, `Carousel`, and `ChevronIcon`. There is no Tooltip, Dialog, CircularIconButton, or generic image component.
- Existing icons are inline SVG React components with `aria-hidden` handling and token-based classes. There is no icon dependency.
- The semantic palette, radii, focus outline, and reduced-motion rules are defined in `frontend/src/app/styles/index.css`.
- Detail composition is implemented in `frontend/src/pages/title-detail/ui/TitleDetailPage.tsx` and `frontend/src/widgets/title-detail/ui/*`.
- Section navigation is implemented in `useSectionNavigation.ts`, `SectionNav.tsx`, and `scrollToTarget.ts`, with `scroll-margin-top` driven by `--detail-nav-offset`.
- Selection state is expressed with `aria-current`/`aria-pressed`; the visible "Selected" label is currently rendered in `TrailerItem`, `TrailerCover`, and `SeasonSelector`.
- The Videos list is implemented by `TrailerList.tsx` using the shared `Carousel`. It currently slices the inventory to six visible videos and reveals up to the 24-video inventory limit behind localized "Show more videos" and "Show fewer videos" controls. The shared `Carousel` hides its previous/next controls below the `md` breakpoint, relies on native horizontal touch scrolling on mobile, and disables controls at the list boundaries.
- The backend also enforces a 24-video inventory limit (`TRAILER_MAX_INVENTORY`). This limit bounds the data supplied to the browser; it is not a display expansion step.
- Availability renders provider name text next to a logo, with the logo hidden from assistive technology. A failed logo is currently removed entirely.
- The existing poster fallback is `frontend/src/entities/catalog/ui/PosterFallback.tsx`; it is used by `CatalogCard` and the detail hero poster only. Episode stills, cast/crew portraits, trailer artwork, and provider logos use different or no fallbacks.
- Credits data exposes `name`, optional `character`/`role`, and an optional `profile` image. It does not expose a person identifier or profile URL in the current internal contract, although the provider credits DTO already contains a numeric `id` that the backend mapper currently drops.
- The page-level TMDB attribution component renders the existing TMDB logo and the required statement but is not a link. It remains separate and unchanged; no new attribution URL is required.
- The Where to watch section already renders a working text-based external destination from the availability result: `<a href={destination.url} target="_blank" rel="noopener noreferrer">` with localized "View availability details" and "Opens {host} in a new tab" text. In the fixtures the URL is `https://www.themoviedb.org/movie/550-fight-club/watch?locale=CO`; production uses the source-supplied title/region URL. This is the URL FR-007 preserves. The backend already validates that destination against a TMDB host allowlist; the frontend adds a defense-in-depth re-check against the shared allowlist before rendering the mark.
- No JustWatch logo asset exists in the repository, and the current JustWatch attribution is text-only with no destination. It is rendered by `AvailabilityAttribution` and is not a link. Per approved Q2 Option A, it remains text in Feature 011.
- The only service mark asset used by this feature is `frontend/src/shared/assets/tmdb-logo.svg`. No JustWatch mark is introduced; the TMDB asset MUST NOT be substituted for JustWatch.
- Trailer Terms and Privacy URLs already exist in `frontend/src/shared/config/trailerPlatform.ts`; they must be reused, not replaced.
- Availability uses a source-supplied aggregate destination and JustWatch attribution. Provider entries are not links.
- Tests run in jsdom. Native `<dialog>` behavior (including `showModal`) must be verified in that environment before relying on it; if it is not reliable, a shared modal built from existing primitives is required.

### Known implementation constraints

- The sticky navigation bug is caused by the interaction between immediate click state, smooth scrolling, and the scroll observer: intermediate scroll positions can overwrite the clicked destination before the target is reached. The fix must establish a deterministic current-section source of truth that survives the full scroll.
- `scrollToTarget` moves focus to the section after scrolling. Any new synchronization must not fight that focus move or cause a second scroll.
- The dialog cannot move focus to an element that is not rendered; disclosure content must exist in the DOM when opened (portals are acceptable if focus and inertness are preserved).
- The existing availability logo failure path returns `null`; FR-006 changes that to a named fallback, so the section must reserve the circular container even when the logo is absent.
- The existing image fallbacks differ per component. A shared abstraction must not break the existing poster fallback's visible title/media-type text or the crew portrait's compact 2:3 box.
- The trailer disclosure is currently rendered in two places (featured cover and list). FR-004 must not duplicate dialogs or leave one permanent copy behind.
- The current implementation has no season artwork and no per-video thumbnail. FR-010 applies only to images that are actually rendered; no new artwork fields may be added.
- FR-021 removes the six-video initial view and the in-place expansion from `TrailerList`. The shared `Carousel` itself remains the interaction model; its desktop-only arrow visibility and mobile native touch behavior are preserved. The existing provider/inventory cap still determines the maximum inventory, so "all available videos" means all videos the section actually receives, not an unbounded provider query.
- The current list announces expansion and collapse through a live region. FR-021 removes the expansion action, so no expansion announcement remains; selection and playback announcements must still work.
- The current carousel hides controls entirely when the list cannot scroll. FR-021 requires correct boundary behavior, so the implementation must retain the existing hidden-when-not-scrollable treatment or an equivalent disabled state; it must not render controls that point at no content.
- **FR-008 contract change scope**: the permitted change is limited to mapping the provider `id` into the internal `Person` contract, exposing it through the existing credits API response, adding it to the frontend credits schema, and updating fixtures/tests. It MUST NOT alter the provider request, add a field unrelated to person identity, or expose raw provider payloads. Existing credit omission and preview limits remain unchanged.
- **Shared TMDB configuration**: the TMDB web base, person path, and availability host allowlist are declared once in `frontend/src/shared/config/tmdb.ts`; the person-profile URL builder imports them and MUST NOT redeclare the base URL, preserving a single source of truth (Constitution XII).
- **TMDB availability destination**: the current action is the source-supplied availability link. FR-007 changes only its visual presentation and removes the permanent label/explanation text; it preserves `destination.url`, `target`, and `rel`. The page-level TMDB attribution statement is not changed by FR-007.
- **JustWatch attribution**: the current text-only attribution remains under FR-022. No authorized JustWatch asset exists, no JustWatch destination exists, and Q2 Option A defers the logo mark. The TMDB logo MUST NOT be substituted and no JustWatch link may be invented.

### Specification conflicts and supersessions

No row is unresolved. Rows marked **Confirmed supersession**, **Confirmed refinement**, or **Confirmed deferral** follow directly from the approved Feature 011 decisions; they must still be recorded explicitly during planning so the earlier specifications do not appear to remain silently in force.

| Source | Clause | Conflict with Feature 011 | Required resolution |
|---|---|---|---|
| 008 | FR-070, FR-106 | Require the third-party YouTube disclosure to be visible adjacent to the video list and every play action, before activation. FR-004 moves the complete disclosure behind a labeled information control and dialog. | **Confirmed supersession.** FR-004 supersedes only the permanent-visibility mechanism. The complete disclosure, Terms/Privacy links, privacy protections, explicit activation, and no-pre-activation third-party contact remain in force. |
| 010 | FR-052, FR-105 | Restate the requirement that the third-party disclosure remain permanently visible adjacent to the video carousel and play actions. FR-004 replaces that surface text with the information control and dialog. | **Confirmed supersession.** The derivative visibility clause in 010 FR-052/FR-105 is superseded to stay consistent with Feature 008; all other video obligations remain. |
| 006 | FR-069 | Requires availability attribution visible without interaction. FR-004 moves the complete JustWatch disclaimer behind the information control and dialog; FR-022 keeps the existing JustWatch text attribution visible. | **Confirmed supersession.** FR-004 supersedes the permanent full-text visibility requirement only; the JustWatch text attribution remains visible, and the complete disclaimer remains available. |
| 004 | FR-061 | Prohibits icon-only controls for capability entry points (personal lists, trailer entry). FR-002 requires icon-only controls. | **Confirmed refinement.** This feature refines FR-061 for the detail-page overview and video actions; record the supersession in planning. |
| 010 | FR-073 | Limits icon-only controls to non-capability controls and requires visible labels for capability entry points. FR-002 contradicts this. | **Confirmed refinement.** Record as an explicit refinement/supersession of 010 FR-073 for the overview and video actions. |
| 008 | FR-048 | Requires external destinations to be labeled in localized text and expose the leaving warning in their accessible name. FR-003 uses an icon-only control. | **Confirmed refinement.** The external control's accessible name and tooltip carry the warning; the destination behavior is unchanged. |
| 006 | FR-058, FR-061 | Requires the external availability destination to be shown only when the source supplies it, labeled in localized text, and to state the leaving-Walplay warning in its accessible name or description. FR-007 replaces the visible text with the TMDB logo mark whose accessible name and tooltip carry the warning. | **Confirmed refinement.** FR-007 preserves the source-supplied URL, host authorization, new tab, and safe `rel`. The accessible name and tooltip carry the localized action and leaving warning. The destination itself is unchanged. |
| 006 | FR-070 | Requires exact JustWatch attribution wording, logo treatment, and placement from official guidance; forbids improvisation. No authorized JustWatch asset exists. | **Confirmed deferral (Q2 Option A).** The existing approved JustWatch text attribution remains in force; the logo mark is deferred to a future approved change. No asset is substituted or invented. |
| 006 | FR-028, FR-030 | Require provider names shown and, when not adjacent, exposed as the logo's accessible name. FR-006 removes adjacent provider-name text. | **Confirmed refinement.** FR-006 satisfies FR-030 via accessible name and tooltip; the fallback names the provider. |
| 004 | FR-064 | Personal-list state must be reflected in text. FR-002 removes visible text labels. | **Confirmed refinement.** The icon's selected state, accessible name, and tooltip carry the state. |
| 008 | FR-020 | Requires the initial maximum of six videos and the in-place reveal of additional eligible videos. FR-021 removes the expansion and shows the complete inventory from the initial load. | **Confirmed supersession.** FR-021 supersedes 008 FR-020's six-video bound and expansion only for the Videos section; privacy, activation, and inventory-source rules remain in force. |
| 010 | FR-057, FR-105 | Preserve the six-video initial view and in-place expansion as part of Feature 008 compatibility. FR-021 replaces both with a complete horizontal list. | **Confirmed supersession.** FR-021 supersedes 010 FR-057 and FR-105 only for the video count/expansion clause; the rest of the video contract remains in force. |

### Missing or unverified capabilities (do not invent)

- **TMDB person identifier in the internal contract**: present in the provider credits DTO but dropped by the current mapper. FR-008 authorizes only carrying it through; the profile destination is then derived from that identifier.
- **TMDB availability destination**: already supplied by the availability source and rendered by the current text action. No separate TMDB attribution URL exists or is required. The URL must be used exactly as supplied. The backend already authorizes it against a TMDB host allowlist; the frontend re-checks it against the shared allowlist (HTTPS, no credentials, allowlisted hostname) before rendering the mark.
- **JustWatch logo asset**: no authorized JustWatch mark exists in the repository. Per approved Q2 Option A, the existing text attribution remains and the logo mark is out of scope.
- **JustWatch destination**: no JustWatch link or destination exists in the current integration. FR-022 therefore keeps the text attribution informational.
- **Season artwork**: absent from the season data model.
- **Per-video thumbnail artwork**: absent from the trailer mapping; video artwork currently reuses the title backdrop/poster.

### Dependency policy

- No new runtime UI, icon, tooltip, dialog, or image dependency may be added without prior written approval covering need, alternatives, bundle impact, license, security, accessibility, and maintenance.
- Native platform capabilities (for example, `<dialog>`, `aria-describedby`, CSS positioning, `onError`) and existing dependencies are the preferred implementation path.
- If native `<dialog>` cannot meet the required focus, modal, and scroll behavior in the supported browsers and test environment, the gap must be documented and a shared in-repo modal built from existing primitives must be evaluated before any dependency is proposed.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: In 100% of tested detail pages with at least two navigable sections, exactly one navigation item is current at rest, after every click-triggered scroll, after manual scrolling, and at the document end; no stale highlight persists after a click settles.
- **SC-002**: In 100% of tested video activations, zero third-party requests exist before explicit activation and exactly one privacy-enhanced player exists after in-app activation.
- **SC-003**: 100% of new icon-only controls have a non-empty accessible name, an available tooltip on focus and hover, a visible focus indicator, and a hit area of at least 44×44 CSS px.
- **SC-004**: 100% of tested disclosure dialogs expose their complete content, close by Escape and by the close control, move focus into the dialog, restore focus to the trigger, and prevent background interaction.
- **SC-005**: The complete YouTube disclosure and the complete JustWatch disclaimer are present in the dialogs in both English and Spanish, the existing external links remain functional and unchanged, and no shortened substitute appears on the page surface.
- **SC-006**: In 100% of forced image failures across every applicable category, no broken-image icon appears and the container's aspect ratio does not change.
- **SC-007**: 100% of tested selected video and season cards expose a selected semantic state, show the selected visual treatment without visible "Selected" text, and keep keyboard focus visually distinct.
- **SC-008**: 100% of tested provider entries expose the supplied name through accessible name and tooltip, render in the 48–52 px circular treatment, and do not behave as links.
- **SC-009**: 100% of tested cast and crew entries either link portrait, name, and external icon consistently to the same profile destination derived from a valid provider person identifier, or remain fully informational with no icon when the identifier is missing or invalid. No profile destination is derived from a person name.
- **SC-010**: Keyboard-only completion of the detail-page critical journey passes with zero critical axe violations and visible focus at every step.
- **SC-011**: The feature adds no runtime dependency and no provider request. The only data-contract change is the single cast/crew person identifier authorized by FR-008; no other API field, endpoint, or metadata source is added.
- **SC-012**: At 360, 768, 1024, and 1440 px and at 200% zoom, the modified surfaces show no page-level horizontal scrolling, clipped controls, or overlapping content.
- **SC-013**: In 100% of tested inventories containing 1, 6, 7, and the maximum delivered inventory, every delivered video is present in the horizontal list on initial load, no "Show more videos" or "Show fewer videos" control is rendered, and the list can be traversed from the first to the last video using its navigation controls.
- **SC-014**: In 100% of tested Videos sections, displaying the complete list triggers zero player instances, zero playback starts, and zero third-party playback requests before explicit activation; an empty inventory shows the empty state with no carousel controls; and the previous/next controls are disabled or absent at the corresponding boundary.
- **SC-015**: In 100% of tested surfaces, the TMDB availability mark uses the TMDB logo and exactly the source-supplied destination; the page-level TMDB attribution remains the existing non-linked logo plus statement; the JustWatch attribution remains the existing localized text, is non-interactive, and uses no logo; no service is interchanged; and the TMDB mark has a correct accessible name/tooltip.
- **SC-016**: In 100% of tested person-credit surfaces, the exposed identifier is a positive integer, the generated profile destination matches the approved TMDB person path, and no more than the single identifier field was added to the existing credits contract.

## Acceptance Criteria

1. **FR-001**: A click on any navigation item ends with that item current at rest; manual scrolling updates the current item; no URL/history change occurs; reduced motion uses an immediate scroll.
2. **FR-002**: The overview shows three circular icon controls with localized names/tooltips and working saved/trailer behavior; "Back to catalog" remains a text link with a left arrow.
3. **FR-003**: Each video card shows play and YouTube icon controls; no pre-activation third-party contact; the external action opens the authorized destination in a new tab and its accessible name/tooltip state the new-tab/leaving warning.
4. **FR-004**: One reusable dialog serves both disclosures; complete content and links are present in both languages; focus entry/restoration, Escape, close, inert background, and scrolling work; permanent disclosure text is gone; tooltips remain concise; and the documented supersession of the earlier permanent-visibility clauses is recorded.
5. **FR-005**: The selected video card has the accent treatment and no visible "Selected" text, while its accessible selected state remains and focus is distinct.
6. **FR-006**: Provider logos render in circular containers without adjacent names, with tooltips/accessible names and a consistent named fallback; no provider entry is interactive, and provider logos are never used as TMDB or JustWatch attribution marks.
7. **FR-007**: The TMDB availability mark uses the TMDB logo in the circular treatment; it links to exactly the existing source-supplied `destination.url`, opens in a new tab with safe `rel`, has a separate information control and localized leaving warning, renders only when the destination passes the backend and frontend TMDB host checks, and removes the permanent label/explanation text. The page-level attribution remains the existing non-linked logo plus statement.
8. **FR-008**: The provider person identifier is carried through the credits contract; portrait, name, and external icon link to the same TMDB profile derived from a valid identifier; invalid or missing identifiers leave the entry informational with no icon.
9. **FR-009**: The selected season uses the video-card selected language, no visible "Selected" text, retained pressed state, and unchanged selection behavior.
10. **FR-010**: Forced failures across all applicable image categories show the shared fallback with stable dimensions and no broken-image icon.
11. **FR-021**: Every video delivered in the section inventory is present in the horizontal list on initial load; no expansion control is rendered; the list is traversable first-to-last with its controls; touch and keyboard access reach every video; the empty state renders without carousel controls; and no playback or third-party request occurs from display alone.
12. **FR-022**: The existing localized JustWatch text attribution remains visible and informational, introduces no logo and no link, does not use the TMDB logo, and keeps the complete disclaimer in the dialog.
13. **A11Y/L10N**: All new content is localized in English and Spanish; keyboard, focus, semantics, contrast, and reduced-motion requirements pass automated and manual checks.
14. **Regression**: Existing detail navigation, video privacy, availability, personal lists, seasons, credits, related titles, loading/error/stale states, and route/return behavior continue to work.

## Testing Requirements

Extend the existing Vitest, Testing Library, user-event, jest-dom, and vitest-axe setup. Do not add an end-to-end or visual-regression framework.

### Automated coverage

1. **Sticky navigation**: click each item with a simulated smooth scroll and intermediate positions; verify the clicked item stays current until the target; verify manual scroll and document-end behavior; verify no URL/history changes; verify reduced-motion path; verify removal of an empty section moves the current state.
2. **Overview actions**: render watchlist, favorites, and trailer controls; assert accessible names, tooltips, selected states, pending state, failure feedback, keyboard focus, and the unchanged trailer-focus behavior; assert "Back to catalog" remains a link with visible text.
3. **Video actions**: assert play and external icon controls, accessible names/tooltips, selection and playing states, no iframe/third-party image before activation, and the authorized external destination with `target="_blank"` and safe `rel`.
4. **YouTube dialog**: assert complete disclosure text, Terms and Privacy link URLs, dialog title/description, focus entry, Escape, close control, focus restoration, background inertness, and scrolling.
5. **JustWatch dialog**: assert the complete disclaimer in English and Spanish, the localized title, and the same dialog behavior.
6. **Selected video**: assert no visible "Selected" label, the selected class tokens, the accessible selected state, and that focus styling is a distinct class.
7. **Providers**: assert circular container classes, contain behavior, accessible name, tooltip, no adjacent name, missing-logo fallback, failed-logo fallback, and absence of link/button semantics.
8. **TMDB availability destination**: assert the TMDB logo and circular treatment, exact `destination.url`, `target="_blank"`, `rel="noopener noreferrer"`, accessible new-tab/leaving warning, separate information control, no permanent label/explanation text, and omission when the destination is absent or fails host checks. Assert the page-level attribution remains a non-linked logo plus statement.
9. **JustWatch attribution**: assert the existing localized text attribution remains, has no logo, no link, and no button role, does not use the TMDB logo, and the complete disclaimer remains in the dialog.
10. **Cast/crew with identifier**: assert the provider identifier is carried through the data contract, portrait/name/icon share the generated TMDB profile destination and new-tab semantics, and tooltip/focus are correct.
11. **Cast/crew without a valid identifier**: assert no links, no external icon, the existing portrait fallback, and that names are never used to construct a URL. Include zero, negative, non-integer, and missing identifiers.
12. **Selected season**: assert no visible "Selected" label, selected treatment, retained pressed state, and unchanged episode-loading behavior.
13. **Image fallbacks**: for each category, render a failing image, assert `onError` state, fallback content, stable aspect-ratio classes, and absence of a visible broken image.
14. **Responsive**: assert the documented widths and 200% zoom class/layout expectations without page-level horizontal scrolling.
15. **Keyboard and axe**: tab through navigation, action controls, video cards, provider entries, the TMDB availability mark, JustWatch text, person links, dialogs, and season controls; run axe on the modified surfaces.
16. **Localization**: run the disclosure, tooltip, accessible-name, fallback, selected-state, service-mark, and person-link tests under `en` and `es`.
17. **Complete videos list**: render inventories of 1, 6, 7, and the maximum delivered size; assert every video card is present on initial render, no "Show more videos"/"Show fewer videos" control exists, the list has no expansion announcement, previous/next controls are disabled at the corresponding boundary or absent when the list cannot scroll, and selecting a later video works without an expansion step.
18. **Video list privacy and input**: assert no player/iframe and no third-party playback request while the complete list is displayed; assert keyboard tabbing reaches every card and both controls and focused cards scroll into view; assert the no-video state renders without carousel controls; assert touch/swipe behavior through the existing horizontal-scroll container where the test environment can observe it.
19. **Disclosure removal and supersession**: assert the permanent YouTube and JustWatch disclosure text is not present on the page surface, the information controls are present with concise tooltips, the complete content remains in the dialogs, and the recorded supersession of 008 FR-070/FR-106, 006 FR-069, and 010 FR-052/FR-105's visibility clause is reflected in the traceability notes.
20. **Credits contract**: backend mapper tests assert the provider numeric `id` becomes the internal person identifier, invalid IDs are omitted or treated as unavailable, no provider request is added, and no unrelated field appears; frontend schema tests assert the identifier is parsed or rejected consistently and existing fixtures are updated.
21. **Regression**: rerun the existing detail navigation, keyboard, motion, responsive, trailer privacy/selection/activation, availability, personal-list, season, related, locale, and a11y suites.

### Manual browser verification checklist

- Click each navigation item and confirm the highlight follows the target during and after smooth scrolling; repeat with reduced motion.
- Manually scroll from top to bottom and back; confirm exactly one current item and no flicker at the document end.
- Hover and keyboard-focus every icon control, provider logo, and external indicator; confirm tooltip placement, no clipping at viewport edges, and Escape dismissal where applicable.
- Open both dialogs at 360 px and 1440 px; confirm focus entry, Tab containment, Escape, close button, background inertness, long-content scrolling, and focus restoration.
- Confirm the YouTube dialog links open the existing Terms and Privacy destinations in a new tab, and that no request occurs before activation.
- Confirm the JustWatch dialog content in English and Spanish.
- Confirm the complete YouTube disclosure remains complete after the permanent copy is removed.
- Confirm no permanent YouTube or JustWatch disclosure/disclaimer text remains on the page surface, while both information controls open the complete content.
- Confirm the TMDB availability destination mark uses the TMDB logo, links to exactly the source-supplied `destination.url`, opens in a new tab, and has a separate nearby information control; confirm the page-level TMDB attribution remains a non-linked logo plus statement.
- Confirm a title/region with no source-supplied availability destination shows no TMDB availability mark and no constructed URL.
- Confirm the existing localized JustWatch text attribution remains, is not clickable, uses no logo, and does not imply a destination.
- Confirm the JustWatch text and the TMDB availability mark are never interchanged and never describe each other's service.
- Open a cast and crew entry with a valid identifier and confirm the portrait, name, and external-link icon all open the same TMDB profile in a new tab; confirm a credit without a valid identifier has no link and no icon.
- On a title with more than six videos, confirm every video is visible in the initial list, no "Show more videos" or "Show fewer videos" control exists, and each video can be reached with the previous/next controls.
- On a touch device, swipe the video list from the first to the last video and confirm native scrolling, no accidental activation, and no dropped cards.
- With a keyboard, tab into the video list and confirm every card and both carousel controls are reachable, focused cards scroll into view, and the controls disable at the start and end.
- With the network panel open, load a Videos section and confirm no iframe, media, or third-party playback request occurs until an explicit play activation.
- Confirm a title with no videos shows the existing empty state and no carousel navigation controls.
- Confirm the selected video's visual treatment and accessible state remain intact after removing the expansion controls.
- Force image failures using the browser devtools for each category and confirm no broken icons, no layout shift, and consistent fallback visuals, including a failed video card artwork that stays in the list.
- Keyboard-only walkthrough of the full detail journey; confirm visible focus and logical order.
- Screen-reader spot check of navigation current state, selected video/season, provider names, external-link warnings, dialog announcements, and image fallback behavior.
- Confirm no horizontal page scroll at supported widths and at 200% zoom.

## Out of Scope

- Redesigning the overall detail-page information architecture or section order established by Feature 010.
- Changing API contracts, backend behavior, data models, caching, or provider integrations, except for the single provider-supplied cast/crew person identifier explicitly authorized by FR-008.
- Adding any metadata field beyond that person identifier; adding TMDB person profile URLs that are not derived from a valid identifier; adding season artwork, video thumbnails, or another profile source.
- Adding a new icon library, UI kit, tooltip library, dialog library, image service, or runtime dependency without prior approval.
- Introducing automatic playback, previews, prefetching, or pre-activation third-party requests.
- Removing or weakening disclosure content, attribution content, privacy notices, or external-destination warnings. Moving the complete content behind the accessible dialog authorized by FR-004 is in scope; deleting or shortening it is not.
- Adding a JustWatch destination or URL, adding a JustWatch logo/mark, or making the JustWatch text attribution interactive.
- Changing the watchlist/favorites data model, persistence, or guest storage behavior.
- Changing the video selection, single-player, embed, external-destination, or consent behavior owned by Feature 008.
- Keeping, reintroducing, or adding pagination, progressive expansion, "Show more videos"/"Show fewer videos" controls, or an artificial display limit for the Videos list.
- Removing or raising the backend/provider inventory limit, which would be an API/backend change.
- Changing availability data, region behavior, category grouping, destination authorization, or provider-link policy owned by Feature 006.
- Adding per-provider links or making provider entries interactive.
- Adding Wikipedia or any destination other than the authorized TMDB/YouTube destinations.
- Changing unrelated pages, shared navigation, catalog cards, search, saved pages, or the application shell.
- Adding end-to-end or visual-regression test frameworks.
- Changing supported languages beyond English and Spanish.

## Assumptions

- Feature 010's detail-page structure, section identifiers, sticky navigation, and capability gating remain the baseline.
- Feature 008 remains the owner of video inventory, explicit activation, privacy, embed behavior, and external destinations, except that FR-021 replaces its six-video initial view and in-place expansion with a complete list of the delivered inventory.
- "All available videos" means every video the section's existing inventory delivers; the provider/backend inventory limit is unchanged and out of scope.
- The Videos list may be long; horizontal scrolling is the intended browsing model and the page itself must not gain horizontal scrolling.
- The shared carousel's existing desktop controls and mobile native touch scrolling are the accepted navigation model; no new mobile control is required by FR-021.
- Feature 006 remains the owner of availability data, region behavior, attribution, and the prohibition on per-provider links.
- Feature 004 remains the owner of TMDB attribution and its release dependency OD-D4; Feature 011 does not resolve that dependency by inventing a link.
- The existing YouTube Terms and Privacy URLs are the authorized URLs and must be reused unchanged.
- The existing TMDB logo asset is the authoritative TMDB mark. No authorized JustWatch mark asset exists, so Feature 011 preserves the existing JustWatch text attribution and does not introduce a JustWatch logo.
- The provider credits response already contains the person identifier; FR-008 authorizes carrying only that identifier through the existing contract. No provider request, endpoint, or additional metadata field is authorized.
- Tooltips are supplementary; every required external-navigation warning and control name is also present in the trigger's accessible name. The full disclosure content is in the dialog, not the tooltip.
- The complete disclosure content is preserved substantively when its permanent surface text is removed; only the visibility mechanism changes.
- The TMDB availability destination is the existing source-supplied URL and is used exactly as supplied. The page-level TMDB attribution remains the existing non-linked logo plus statement.
- Q2 is resolved for both services: TMDB uses the existing source-supplied availability destination, and JustWatch keeps its existing text attribution because no authorized mark asset exists.
- A tooltip is an acceptable way to expose a provider name visually when the name is also the logo's accessible name; if legal review requires a persistently visible provider name, the fallback must show it.
- Selection can be communicated accessibly without visible "Selected" text, because the existing `aria-current`/`aria-pressed` state is preserved.
- Images are decorative when their adjacent text already names the content; fallbacks for those images need not be announced.
- The current test environment can be extended with these checks without changing the test runner or adding dependencies.

## Resolved Decisions and Remaining Uncertainty

### Q1 (Resolved): Cast and crew profile destinations

**Decision**: The provider person identifier is now in scope. The provider credits DTO already supplies a numeric `id`; the backend mapper currently drops it. FR-008 authorizes carrying that single identifier through the existing server boundary, internal credits model, API response, frontend schema, fixtures, and tests. Profile destinations are derived only from a valid identifier, never from names. Invalid or missing identifiers keep the entry informational.

**Scope boundary**: No new provider request, endpoint, metadata source, or field beyond the person identifier. No name-derived URLs, no Wikipedia, and no additional profile source.

**Traceability**: FR-008, FR-018, NFR-010, User Story 8, Key Entities (Person Credit), SC-009, SC-016, automated coverage 10–11, and manual verification.

### Q3 (Resolved): Disclosure visibility versus Features 008 and 006

**Decision**: The complete YouTube and JustWatch disclosure content moves behind circular information controls and one reusable dialog. This feature explicitly supersedes only the permanent-visibility mechanism in Feature 008 FR-070/FR-106, Feature 006 FR-069, and the derivative visibility clause in Feature 010 FR-052/FR-105. The complete disclosure text, YouTube Terms and Privacy links, privacy protections, explicit activation, no-pre-activation third-party contact, and attribution content remain in force.

**Important distinction**: Tooltips are concise descriptions of the information control. Dialogs contain the complete legal, privacy, or attribution content. Neither may shorten or weaken the content.

**Traceability**: FR-004, FR-022, the conflict table, Acceptance Criterion 4, SC-004/SC-005, automated coverage 4–5 and 19, and manual verification.

### Q2 (Resolved): TMDB availability mark and JustWatch text attribution

**TMDB**:
- The existing working TMDB URL is the availability destination supplied by the source, rendered today as the "View availability details" text link with `href={destination.url}`, `target="_blank"`, and `rel="noopener noreferrer"`.
- FR-007 preserves that exact URL and changes only the visual presentation to the TMDB logo plus a separate information control.
- The page-level TMDB attribution remains the existing non-linked logo plus required statement; no new attribution URL or brand/legal change is needed.
- No new URL is invented.

**JustWatch — approved Option A**:
- The existing localized JustWatch text attribution remains visible and informational.
- No JustWatch logo, circular mark, destination, or link is introduced.
- The TMDB logo is never substituted for JustWatch.
- The complete JustWatch disclaimer remains available through the reusable dialog.
- Replacing the text with an authorized JustWatch mark is deferred to a future approved change and is out of scope for Feature 011.

**Affected requirements**: FR-022, SC-015, Acceptance Criterion 12, and automated coverage 9. No clarification remains open.
