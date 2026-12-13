# UI Contract: Detail Page Composition

**Feature**: `010-detail-page-redesign` | **Date**: 2026-12-06

This contract defines the rendered page composition for one resolved movie or TV title. It is a
presentation contract only. Data shapes, API responses, query behavior, and provider boundaries are
owned by features 004, 006, 007, and 008 and are not changed.

---

## 1. Document contract

- One continuous document with exactly one `h1`, the title.
- The route identity and return behavior are unchanged.
- One `main` landmark comes from the shared shell. The page adds no competing landmark.
- Section headings are `h2`, with one exception: the Overview section has no visible `h2`; it is
  named from the localized resources and contains the page `h1` title. Grouping sub-headings inside a
  combined section are `h3` (`Episodes` inside `Seasons`, `Crew` inside `Cast`).
- Provider details are the final rendered block.
- The shared header is not made sticky and the shared content width is not changed.

---

## 2. Stable identifiers and targets

| Order | Section | Required identifier | Navigation item | Target |
|---|---|---|---|---|
| 1 | Overview | `overview` | Yes, when at least two sections render | Start of the section, including hero, core facts, actions, synopsis, and extended facts |
| 2 | Videos | `videos` | Yes, when the section renders | Section heading / section wrapper |
| 3 | Where to watch | `where-to-watch` | Yes, when the section renders | Section heading / section wrapper |
| 4 | Seasons | `seasons` | TV only, when the section renders | Section heading / section wrapper |
| 5 | Cast | `cast` | Yes, when the section renders | Combined cast and crew section |
| 6 | Similar | `similar` | Yes, when the section renders | Section heading / section wrapper |
| 7 | Collection | `collection` | Movie only, when the section renders | Section heading / section wrapper |
| — | Provider details | None | Never | Supplementary, last |

Rules:

- A rendered section and its navigation item use the same identifier.
- A section that is not rendered must not leave a DOM target with its identifier.
- Provider details is not a navigation item and has no stable section target.
- The Overview target includes the synopsis. A separate `synopsis` target, heading, or navigation
  item is forbidden.
- Every target is focusable with `tabIndex={-1}` and carries the token-based scroll offset.

---

## 3. Presence matrix

| Section | Movie | TV show | Rendered while loading | Rendered on stale | Rendered on inline error | Rendered when empty |
|---|---|---|---|---|---|---|
| Overview | Yes | Yes | No, page-level loading uses the skeleton | Yes | Yes, page-level states remain | Yes, even without a synopsis |
| Videos | Capability enabled | Capability enabled | Yes | Yes | Yes | Yes, no-video state |
| Where to watch | Capability enabled | Capability enabled | Yes | Yes | Yes | Yes, truthful availability state |
| Seasons | No | At least one season | Yes | Yes | Yes | Not applicable; season list drives presence |
| Cast | Content or surface state | Content or surface state | Yes | Yes, when data exists | Yes | No, when loaded with no cast and no crew |
| Similar | Content or surface state | Content or surface state | Yes | Yes, when items exist | Yes | No, when loaded with no items |
| Collection | Content or surface state | No | Yes | Yes, when items exist | Yes | No, when loaded with no items |

The capability-gated sections are the explicit exceptions to feature 004's empty-section omission.
When the video capability is enabled, the Videos section and its navigation item remain rendered for
loading, no-video, stale, and error states; when it is disabled, no Videos section, item, entry, or
placeholder exists. When the availability capability is enabled, the Where to watch section remains
rendered with its truthful unsupported-region or no-offer state and its navigation item; when it is
disabled, the section and item are absent.

---

## 4. Section order and content

### 4.1 Overview

Contains, in this order:

1. Hero: backdrop atmosphere, content type, title, optional differing original title, return action,
   and the existing poster/fallback with reserved dimensions.
2. Core facts: available date or year, runtime or episode length, rating with vote count, genres.
3. Existing actions: watchlist, favorites, and the trailer entry when eligible.
4. Synopsis: optional tagline and the shared disclosure.
5. Extended facts: status, TV counts, latest air date, networks, visually subordinate.

Requirements:

- On wide viewports the poster sits beside the identity, core facts, and actions.
- On narrow viewports the identity, facts, and actions precede the artwork in reading order.
- Missing values are omitted, never replaced by placeholders.
- The rating attribution visible today remains visible wherever a rating appears.
- The Overview section has one accessible name from the localization resources and no duplicate
  `Overview` heading before the `h1`.
- No new artwork, field, or action is introduced.

### 4.2 Videos

- Section heading uses the Videos label.
- Featured area defaults to the highest-ranked video selected but not playing.
- Video carousel shows up to six eligible videos initially and an in-place reveal for the remaining
  bounded inventory.
- Third-party disclosure, terms and privacy links, and playback-mode statement are visible before
  every activation area.
- Cards use title-authorized artwork and Walplay-owned treatments only.
- No iframe, platform request, platform image, cookie, or storage write before explicit activation.
- The trailer entry in the Overview targets `videos` and appears only when at least one eligible
  video is known. Activating it scrolls to the `videos` target and moves focus to it (feature 008
  FR-004).

### 4.3 Where to watch

- Reuses the existing structured availability card, region selector, freshness, destination,
  disclaimer, and attribution.
- Remains outside a carousel and does not embed a player.

### 4.4 Seasons and episodes (TV only)

- One combined section target `seasons` with a `Seasons` `h2`.
- Horizontal, non-wrapping season selection strip with the existing single-select behavior, specials
  labeling, selected state, address replacement, and announcement.
- `Episodes` is an `h3` grouping inside the Seasons section.
- Complete chronological episode list for the selected season.
- Episode overviews use the shared disclosure contract.
- Movies never render seasons or episodes.

### 4.5 Cast and crew

- One combined section target `cast` with a `Cast` `h2`.
- Cast is a horizontal carousel of up to `CAST_PREVIEW_LIMIT` portraits.
- Crew is an `h3` grouping inside the Cast section and remains a compact grouped list, not a
  carousel.
- A loaded state with neither cast nor crew renders nothing and removes the target and item.

### 4.6 Similar titles and collection

- Similar titles and, for movies only, collection membership are separate sections with separate
  targets.
- Each is a horizontal carousel of up to its existing preview limit.
- Related-title cards continue to omit ratings or carry the required attribution.
- A loaded empty list renders nothing and removes the target and item.

### 4.7 Provider details

- Final rendered block.
- Keeps popularity, the provider note, and TMDB attribution visible without interaction.
- Not a navigation item and not a stable target.

---

## 5. State contract

| State | Requirement |
|---|---|
| Page loading | Existing skeleton remains; navigation is not rendered; the primary composition and navigation space are reserved to limit layout shift |
| Stale core | Existing labeled stale status remains; sections and navigation remain available |
| Core error | Existing failure state and return action remain; no sticky navigation when no sections render |
| Not found | Existing not-found state and return action remain; no sticky navigation |
| Inline section loading | Section remains rendered and navigable; its labeled loading state remains |
| Inline section error | Section remains rendered and navigable; its inline error and isolated retry remain |
| Inline section empty | Section, heading, target, and navigation item are removed, except the capability-gated Videos state and the availability truthful unsupported-region or no-offer state |

Distinct visual and semantic treatment for stale, core error, not found, and inline section error is
preserved.

---

## 6. Scope exclusions

This contract does not authorize:

- A new route, hash address, or browser-history entry.
- A modal, overlay, drawer, tab interface, or wizard.
- A new backend endpoint, provider, data field, persistence mechanism, or query.
- Share, search, download, or other actions absent from the current detail page.
- Changes to Walfolio, Walday, the shared header, or the shared content width.
- A second player, platform thumbnail, autoplay, or pre-activation third-party contact.
