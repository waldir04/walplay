# UI Contract: Detail Page Interactions

**Feature**: `010-detail-page-redesign` | **Date**: 2026-12-06

This contract defines the keyboard, focus, scrolling, disclosure, carousel, video, responsive, and
localization behavior of the redesigned detail page. It is a presentation contract; it does not
authorize new data, requests, providers, or persistence.

---

## 1. Section navigation

### Structure

- One labeled `nav` landmark, localized.
- One semantic list of items.
- Item labels come from the `detail.sections.*` resources and remain unambiguous in English and
  Spanish.
- The navigation renders only when at least two navigable sections render.
- On narrow viewports the list scrolls horizontally and never becomes a dropdown, menu, or modal.

### Position

- At rest the navigation sits below the shared header in normal flow.
- While scrolling it sticks to the top of the viewport after the header scrolls away.
- It uses the `canvas` background, `border` token, and a z-index below application overlays.

### Activation

| Requirement | Contract |
|---|---|
| Target | The stable section wrapper for the item's identifier |
| Address | Unchanged |
| History | No new entry and no replacement |
| Visibility | No section is toggled or hidden |
| Scroll | Section start is aligned below the measured navigation height plus section rhythm |
| Focus | The section wrapper receives focus with `preventScroll`; next Tab enters the section |
| Reduced motion | Immediate change; no smooth animation |
| Active state | The activated section becomes current immediately |

The helper must tolerate a missing target without throwing and must never fall back to a route
navigation.

### Active tracking

- Exactly one item has the current accessible state (`aria-current="location"` or equivalent).
- Active state is conveyed in visible text/underline treatment and accessible state, not color alone.
- The item updates from a deterministic last-crossed-section calculation.
- At the top the first section is current; at the document end the last rendered section is current.
- State writes occur only when the active id changes.
- No live region announces scroll-driven changes.
- Season changes and language changes preserve a valid active id.
- If an active section is removed because it resolved empty, the nearest remaining section becomes
  current.

---

## 2. Carousel

### Structure

- One labeled region per carousel; the label identifies the content and the horizontal browsing
  behavior.
- One semantic list of cards inside the region.
- One horizontal scroll container.
- Only videos, cast, similar titles, and movie collection use this pattern.

### Controls

| Requirement | Contract |
|---|---|
| Visibility | Previous and next controls appear at the `md` breakpoint and above when scrolling is possible |
| Narrow viewports | Arrow controls are hidden; native touch scrolling is used |
| Names | Localized accessible name includes the carousel label and direction |
| Hit area | At least 44×44 CSS pixels, even when the icon is smaller |
| Focus | Visible focus indicator |
| Bounds | Previous is disabled/inert at the start; next is disabled/inert at the end |
| Scroll amount | Approximately one carousel viewport per activation |
| Motion | Smooth by default; immediate under reduced motion |
| Layout | No control shifts surrounding content |

### Content

- Cards preserve readable metadata and actions; no important content is hover-only, animation-only,
  or truncation-only.
- Every focusable card element is reachable in logical order.
- Focusing an off-screen card scrolls it into the carousel view with `block: nearest` so the page
  does not jump vertically.
- Focus is never trapped.
- Card dimensions and image aspect ratios are reserved.
- One carousel occupies one horizontal row on wide viewports.
- The page itself never scrolls horizontally.
- Long, localized, and non-Latin titles wrap or reveal without losing access.
- An image failure uses the existing fallback.

---

## 3. Expandable text disclosure

Applies to the synopsis and every episode overview.

| State | Visible content | Assistive content | Control state |
|---|---|---|---|
| Collapsed, text exceeds preview | Preview text plus ellipsis | The same preview text | `aria-expanded="false"`, label "Show more" localized |
| Expanded | Full text | The full text | `aria-expanded="true"`, label "Show less" localized |
| Text within preview | Full text | The full text | No control |

Additional requirements:

- The control is a native button, keyboard operable, with a visible focus indicator.
- `aria-controls` references the text element.
- The full text is not present in the DOM while the control reports collapsed.
- No live region duplicates the state change.
- Visual and assistive presentation match in both states.
- Collapsing hides the remainder consistently again.

---

## 4. Videos and featured area

| Requirement | Contract |
|---|---|
| Default | Highest-ranked eligible video selected, not playing |
| Pre-activation | Static title-artwork cover, supplied metadata, disclosure, play control, external option |
| Activation | Only explicit selection of a specific video or its play control starts playback |
| No autoplay | Page load, default selection, hover, focus, scroll, and language change never start playback |
| Player count | At most one iframe; the previous player unloads before another is created |
| Third-party contact | None before activation: no iframe, platform request, platform image, cookie, or storage write |
| Embed | Existing privacy-enhanced host, referrer policy, accessible title, and platform controls |
| Width rule | Below the supported minimum, the existing external-only state appears; no undersized player |
| Selection race | Only the newest selection survives a late load or late response |
| Cards | Localized type, provider title, available official/language/date/platform/mode only |
| Accessible name | The activation control states that it plays the video and includes the provider title |
| State | Selected and playing are present in text or accessible state, not color alone |
| Expansion | At most six initially; in-place reveal of the remaining bounded inventory with no request |
| Entry focus | Activating the Overview trailer entry reaches the `videos` target and moves focus to it |
| Announcements | Inventory load, expansion, selection, playback readiness, failure, and no-video each announce once |
| Disclosure | Visible adjacent to the featured play control and adjacent to the carousel and its play actions |
| Language change | Walplay labels update; inventory is not refetched; active playback is not interrupted |
| Failures | No-video, inventory error, stale, unavailable, and width-too-small remain distinct and usable |

---

## 5. Focus and keyboard

- Every interactive element is keyboard operable in document order.
- Visible focus uses the existing `focus` token and focus treatment.
- Activating a navigation item moves focus to the section wrapper.
- Activating the Overview item reaches the hero/synopsis section start.
- Activating a failed-section item reaches that section's inline error and retry.
- Activating the Overview trailer entry targets `videos`, aligns the section below the sticky
  navigation, and moves focus to the section target (feature 008 FR-004).
- Carousel arrows, cards, season controls, disclosures, saved controls, and video controls meet the
  44×44 primary/row target standard.
- Adjacent hit areas do not overlap.
- No interactive element requires hover.
- No keyboard trap exists in a carousel, player, or disclosure.
- The skip link, `main` landmark, primary navigation, season address behavior, and browser
  back/forward behavior are unaffected.

---

## 6. Responsive and zoom

- Supported widths: 360, 768, 1024, and 1440 CSS pixels; also verified at 200 % zoom.
- No page-level horizontal scrolling; only carousels and the season strip scroll.
- No clipped essential text or overlapped controls.
- Sticky navigation height is re-measured when labels wrap or text is enlarged.
- The Overview remains compact on narrow widths and uses the available content width on wide widths.
- Long Spanish labels and provider titles remain readable.
- Images and players reserve dimensions and use existing failure fallbacks.

---

## 7. Localization and announcements

- All Walplay-owned labels, section names, navigation names, carousel names, control names, state
  text, and announcements exist in English and Spanish.
- English is the fallback; no raw translation keys are rendered.
- Provider titles, person names, network names, and platform names remain as supplied.
- Dates, durations, counts, ratings, and popularity use the existing locale-aware formatting and
  tabular numerals.
- Existing live-region patterns are reused. Each user-visible state change announces once; scrolling
  and active-section changes do not announce.

---

## 8. Preserved behavior

- Direct detail addresses, reloads, catalog and search return behavior, and season addresses.
- Watchlist, favorites, storage notice, pending, success, failure, and selected states.
- Availability regions, destinations, freshness, disclaimers, and attribution.
- Trailer inventory, ranking, privacy, activation, external destinations, failures, and width rule.
- Seasons, episodes, credits, related titles, provider metadata, stale data, errors, not found, and
  isolated retries.
- No backend, provider, data-field, persistence, or unrelated-page change.
