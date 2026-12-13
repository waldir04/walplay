# UI Contract: Detail Page Polish Interactions

**Feature**: `011-detail-page-polish` | **Date**: 2026-12-06

This contract defines the externally observable behavior of the refined movie and TV detail page. It
is a presentation and interaction contract. It does not authorize new data, requests, providers,
routes, fragments, history entries, or persistence. The only data-contract change is the optional
credits `personId` defined in [credits-person-contract.md](./credits-person-contract.md).

---

## 1. Global invariants

- Exactly one page `h1`, the existing landmark structure, heading hierarchy, and list semantics are
  preserved.
- Section order and stable identifiers are unchanged:
  `overview`, `videos`, `where-to-watch`, `seasons`, `cast`, `similar`, `collection`.
- No URL fragment, browser history entry, route parameter, or route state is added by navigation or
  interaction.
- Loading, empty, stale, error, retry, and unsupported states remain localized and authoritative.
- Capability gating is preserved; a control does not render when its capability or data is missing.
- English and Spanish resources stay at parity; no raw translation key renders.
- No new runtime dependency is introduced.
- The page never gains horizontal scrolling at 360, 768, 1024, or 1440 px or at 200% zoom, except
  inside the existing deliberately contained carousels.

---

## 2. Sticky section navigation

### Structure

- One labeled `nav` landmark containing one semantic list of rendered sections.
- Each item links to the stable section target but activation calls `preventDefault`.
- The navigation renders only when at least two sections render.
- Existing sticky positioning, horizontal scrolling, target size, and visual styling are preserved.

### Activation

| Requirement | Contract |
|---|---|
| Immediate state | The activated item becomes current immediately |
| Pending lock | Scroll observations cannot overwrite the activated target until the activation scroll settles |
| Scroll | Existing `scrollToTarget` aligns the section below the measured navigation height plus the target's `scroll-margin-top` |
| Focus | The section wrapper receives focus with `preventScroll`; no second scroll is caused |
| Address | Unchanged |
| History | No new entry and no replacement |
| Reduced motion | Immediate scroll; same final current-state calculation |
| Active threshold | The measured navigation bottom plus the target `scroll-margin-top` decides whether a section has been reached, so the activated section does not hand current state back to the previous section after settling |
| Missing target | Tolerated without throwing |

### Active tracking

- Exactly one rendered item is current and exposes `aria-current="location"`.
- The current item is also conveyed by visible text/underline treatment, not color alone.
- The determination is the last rendered section whose top crossed the measured navigation bottom,
  with the final rendered section forced current at the document end.
- Intermediate sections observed during an activation scroll do not replace the pending target.
- Manual `wheel`, `touchstart`, or scroll-key input cancels the pending lock immediately and the
  observed position becomes authoritative.
- The lock also clears on `scrollend` when supported, otherwise after a bounded no-scroll settle
  window.
- State updates are coalesced and occur only when the active id changes; no live region announces
  scroll movement.
- A section that resolves empty and disappears cannot remain current; the nearest remaining rendered
  section becomes current.
- Navigation-height changes from label wrapping, text enlargement, or viewport resize are measured
  and applied to the scroll offset.

---

## 3. Overview actions

### Controls

| Action | Contract |
|---|---|
| Watchlist | Circular icon-only button; bookmark icon; localized accessible name includes the action, title, and any applicable collection; `aria-pressed` reflects saved state |
| Favorites | Circular icon-only button; heart icon; localized accessible name includes the action, title, and any applicable collection; `aria-pressed` reflects saved state |
| Trailer entry | Circular icon-only control; play icon; localized accessible name; existing behavior scrolls to the Videos section and moves focus there |
| Back to catalog / search | Remains a text link with a left-arrow icon and subtle secondary style; never becomes icon-only |

### Behavior

- Every control has a localized tooltip available on pointer hover and keyboard focus.
- The tooltip is rendered in a body portal with fixed positioning above the page's stacking contexts, so
  overflow ancestors, scroll containers, and stacked surfaces cannot clip it.
- The tooltip is associated through `aria-describedby` while open and is dismissible with Escape.
- Selected and unselected states are visually distinguishable and expose an assistive state. Saved
  watchlist and favorites controls switch to a filled icon when saved.
- Keyboard focus is visible and distinct from the selected state.
- Pending state exposes `aria-busy` and prevents duplicate activation.
- Existing saved-state behavior, failure feedback, announcements, and capability gating are preserved.
- The existing guest-storage notice remains visible below the actions; it is not hidden behind the
  icon controls.
- No permanent explanatory paragraph is added below the actions.
- Tooltips never carry a complete legal disclosure.

---

## 4. Videos section

### Disclosure placement

- The permanent YouTube disclosure paragraph is removed from the featured cover and the video list.
- One section-level circular information control in the Videos section opens the complete YouTube
  disclosure dialog.
- The disclosure control is a single section-level information control; there is no separate per-video
  external-action information control.

### Video card actions

Each delivered video card and the featured cover render:

| Control | Contract |
|---|---|
| Play | Circular icon-only button; localized accessible name includes the video title and selection/playing state; `aria-pressed` reflects selection; activation preserves existing playback behavior |
| External YouTube | Circular icon-only link using the same YouTube icon language as the video controls; rendered only when `externalUrl` exists; localized accessible name includes the platform, leaving-Walplay warning, and new tab behavior; `target="_blank"` and `rel="noopener noreferrer"` |

- The external link's accessible name and tooltip carry the leaving-Walplay and new-tab warning.
- The external link is absent when no authorized external destination exists.
- No separate external-action information button is rendered; the warning lives on the link itself.
- The external control is used both in the video cards and in any playing/external-only panel, so a
  playing video shows the YouTube icon rather than a text button.
- No autoplay, preload, prefetch, iframe, image request to the platform, or third-party playback
  request occurs before explicit activation.
- Activating the external link opens the authorized destination in a new tab and does not change the
  detail page's selection, player state, or scroll position.
- The featured cover keeps its existing playback and external behavior.
- The play and external controls are pinned to the bottom of every video card so they align across
  the row regardless of title or metadata length.

### Complete inventory

- Every video delivered by the section's inventory renders in the horizontal list on initial load,
  in the existing ranking order.
- There is no "Show more videos" or "Show fewer videos" control, no expanded state, no display-side
  slice, and no expansion announcement.
- The existing backend inventory cap remains a data boundary and is not changed.
- The list uses the shared `Carousel`; scrolling, snapping, desktop controls, mobile native touch
  scrolling, focus-driven scrolling, and boundary behavior are not reimplemented.
- Previous is disabled at the start, next is disabled at the end, or the controls are hidden when the
  list cannot scroll.
- Every video card and every rendered carousel control is keyboard reachable with a visible focus
  indicator.
- Focused cards scroll into view without causing a vertical page jump.
- Displaying the list starts no playback, creates no player, and issues no third-party playback
  request.
- The existing empty state renders with no carousel controls when no videos are available.
- The section's loading, stale, error, retry, and no-video states remain authoritative.
- An image failure does not remove a card from the list or change its reachability.

---

## 5. Disclosure dialogs

### Shared component

One reusable dialog component serves both disclosures. It supports a title, description, body content,
optional links, and a close action.

### Triggers

| Trigger | Purpose |
|---|---|
| Videos section information control | Opens the complete YouTube disclosure |
| Where to watch information control | Opens the complete JustWatch disclaimer |

- Each trigger is a circular information icon with a localized accessible name and a concise
  localized tooltip.
- Tooltips describe only the information behind the icon; they do not contain the complete disclosure
  and do not replace the dialog.

### Dialog behavior

| Requirement | Contract |
|---|---|
| Semantics | `role="dialog"`, `aria-modal="true"`, accessible title and description |
| Focus entry | Focus moves to the close control or first focusable element on open |
| Containment | Tab and Shift+Tab cycle inside the dialog |
| Escape | Closes the dialog |
| Close control | Present, localized, and closes the dialog |
| Focus restoration | Focus returns to the control that opened the dialog |
| Background | Pointer interaction is blocked by the overlay; keyboard interaction is contained; the application root is inert when present |
| Scroll | Long content scrolls inside the dialog without scrolling the page background |
| Language change | Content re-renders in the active language without stale text |
| Tooltip interaction | Opening a dialog dismisses any visible tooltip; tooltips render above page surfaces but dialogs remain the active layer |
| Links | External links open their existing authorized destinations in a new tab with safe `rel` |

### Content preservation

- The complete existing YouTube disclosure is preserved, including the existing Terms of Service and
  Privacy Policy links and their exact URLs.
- The complete JustWatch disclaimer is preserved in English and Spanish; it is not shortened,
  reworded, or weakened.
- No permanent disclosure or disclaimer text remains on the page surface.
- No external URL is invented or replaced.

### Recorded supersession

This section records the approved supersession of the permanent-visibility mechanism in Feature 008
FR-070/FR-106, Feature 006 FR-069, and the derivative visibility clause in Feature 010 FR-052/FR-105.
Only permanent visibility is superseded. Disclosure content, links, privacy protections, explicit
activation, no-pre-activation contact, and attribution remain in force.

---

## 6. Selected video and season treatment

- The visible "Selected" text is removed from video cards, the featured cover, and the season selector.
- The selected video card and selected season use the same selected-surface language: an accent
  `primary` border and subtle `primary`-derived background.
- The selected video card exposes `aria-current` on the card and its play control exposes
  `aria-pressed`, kept consistent without duplicate announcements; the season control keeps
  `aria-pressed`.
- Selection remains distinguishable without color alone because the semantic state is present.
- The `focus-visible` outline remains visually distinct from the selected treatment.
- Video selection, single-player behavior, playback activation, season selection, season address
  behavior, and episode loading are unchanged.
- Selected text remains distinguishable from keyboard focus and meets WCAG 2.2 AA contrast.

---

## 7. Provider badges

- Each provider renders as a 48–52 px circular elevated container with a centered `object-contain`
  logo.
- No adjacent provider-name text is rendered.
- The supplied provider name is exposed through the badge's accessible name and a localized tooltip.
- The badge is non-interactive: no link role, no button role, no click action, no pointer cursor.
- The badge performs no action and is not an interactive control; its tooltip is available on pointer
  hover while the accessible name always carries the provider name.
- Missing, unauthorized, or failed logos render a consistent fallback in the same container; the
  fallback shows short initials and the full provider name remains accessible; no broken-image
  indicator appears.
- Provider category grouping, ordering, freshness, and the backend logo-authorization gate are
  preserved.
- Provider logos are never used as TMDB or JustWatch attribution marks.

---

## 8. Service attribution and availability destination

### TMDB availability mark

| Requirement | Contract |
|---|---|
| Rendering | The existing TMDB logo in the circular elevated treatment |
| Destination | Exactly `destination.url` supplied by the availability result |
| Authorization | HTTPS, no credentials, hostname in the approved TMDB web-host allowlist |
| Omission | No mark and no constructed URL when the destination is absent, malformed, unauthorized, or not a TMDB host |
| Link behavior | `target="_blank"`, `rel="noopener noreferrer"` |
| Accessible name | Identifies the action, names TMDB, and communicates leaving Walplay and the new tab |
| Fallback | If the TMDB asset fails, accessible "TMDB" text renders in the same container; no wrong-service logo is substituted |
| Permanent text | "View availability details" and "Opens {host} in a new tab" are removed; the accessible name and mark tooltip carry the explanation, with no separate adjacent information control |

### Page-level TMDB attribution

- `ProviderAttribution` remains the existing non-linked TMDB logo plus required non-endorsement
  statement.
- It is not repurposed as the availability destination link.
- It remains separate from the streaming provider badges and the availability mark.

### JustWatch attribution

- The existing localized text attribution remains visible and informational.
- It is not a link, button, or pointer-interactive element.
- No JustWatch logo, circular mark, or destination is introduced.
- The TMDB logo is never used as a JustWatch attribution or substitute.
- The complete disclaimer remains available through the dialog.
- The text remains visually and semantically distinct from the TMDB mark, the page-level TMDB
  attribution, provider logos, and information icons.
- No JustWatch URL, asset, integration, provider call, or data field is introduced.

---

## 9. Cast and crew profile links

- A valid positive-integer `personId` produces the same TMDB person profile destination for the
  portrait, displayed name, and external-link icon.
- All person links open in a new tab with `target="_blank"` and `rel="noopener noreferrer"`.
- The external-link icon is a small circular control with a localized "View profile on TMDB" tooltip
  and accessible name that communicates the new tab.
- Portrait, name, and icon links share one destination and do not create competing actions.
- The character, job title, or crew role remains informational text and is never a separate link or
  button.
- A missing, zero, negative, non-integer, or malformed identifier renders no link and no icon; the
  existing portrait fallback remains.
- A portrait without a valid identifier is not clickable.
- Behavior is identical for cast and crew.
- Existing card content, responsive behavior, content hierarchy, preview limits, and portrait
  fallbacks are preserved. The crew preview uses the shared `Carousel` for horizontal scrolling,
  matching the cast row, instead of a wrapping grid.
- No additional profile source, including Wikipedia, is introduced.

---

## 10. Image fallbacks

- Every rendered image category uses the shared fallback primitive: posters, backdrops/hero imagery,
  video artwork, episode stills, cast/crew portraits, related-title posters, collection artwork,
  provider logos, and the TMDB availability mark.
- The browser's broken-image indicator never appears.
- Each container preserves its expected aspect ratio and dimensions; failure causes no layout shift.
- Existing `object-fit`, `srcSet`, `sizes`, lazy loading, decoding, and performance behavior are
  preserved.
- Fallbacks use the Walplay dark surface, border, and text tokens with one visual language.
- Fallbacks are decorative when adjacent text already names the content and do not create duplicate or
  misleading announcements.
- Loading skeletons remain distinguishable from failed/unavailable fallbacks.
- No image service, proxy, or dependency is introduced.
- Season controls render no artwork and the season model has no artwork field; no season artwork is
  invented.

---

## 11. Localization, accessibility, and responsive contract

### Localization

- Every new or modified Walplay-owned string uses the existing English and Spanish resources.
- Action names, tooltips, dialog titles/descriptions, close labels, service warnings, fallback labels,
  and person-link labels exist in both languages.
- The YouTube disclosure and Terms/Privacy labels remain localized.
- The complete JustWatch disclaimer exists in both languages and is substantively the same.
- Provider names and person names are not translated.
- Missing translations fall back to English and never render raw keys.
- Removed expansion and visible selected-label copy no longer renders.
- Locale-sensitive formatting is unchanged.

### Accessibility

- Every icon-only control has a localized accessible name; decorative SVG artwork is hidden.
- Tooltips appear on focus and hover, are associated with the trigger, are dismissible, and contain no
  interactive content.
- Tooltips are not the only source of required external-navigation warnings.
- Dialogs provide name, description, focus entry, containment, Escape, explicit close, background
  inertness, scroll containment, and focus restoration.
- Selected states are exposed semantically and are not color-only.
- External links communicate destination and new-tab behavior; decorative icons are not announced
  redundantly.
- Provider badges expose the provider name and have no false link or button role.
- Targets meet the 24×24 minimum, with primary and row actions at least 44×44 CSS px.
- Contrast meets WCAG 2.2 AA in normal, hover, selected, and focus states.
- Reduced-motion preferences are respected by scrolling, tooltips, dialogs, and transitions.
- Relevant surfaces pass axe checks and manual keyboard verification.

### Responsive

- The navigation, action groups, provider badges, dialogs, video list, and fallbacks work at 360, 768,
  1024, and 1440 px and at 200% zoom.
- No page-level horizontal scrolling, clipping, or overlap is introduced.
- The video list remains horizontally scrollable inside its container; the page itself does not gain
  horizontal scrolling.
- Focus indicators remain visible and controls remain operable on touch.

---

## 12. Preserved behavior

The following remain owned by existing features and are not changed by this contract:

- TMDB metadata, omission rules, ratings, seasons, credits, related titles, collection membership, and
  provider attribution.
- Availability data, region behavior, grouping, freshness, destination authorization, and the
  no-per-provider-link policy.
- Video inventory source, ranking, activation, single-player rule, privacy-enhanced playback,
  external destinations, and no-pre-activation third-party contact, except the removal of the
  six-video display slice and in-place expansion.
- Watchlist/favorites storage, persistence, guest behavior, and the storage-loss notice.
- Return navigation from catalog and search.
- Route structure, section order, section identifiers, and capability flags.
