# Data Model: Explore Section Navigation

**Feature**: `013-explore-section-navigation`
**Date**: 2026-12-07

This feature has no persisted data and no new server state. The model below describes presentation-time structures only.

## SectionNavigationItem

A navigation control for one rendered Browse section.

| Field | Type | Rules |
|---|---|---|
| `id` | string (Browse section id: `trending`, `popular`, `top-rated`) | Must match a rendered section container id. |
| `labelKey` | string | Must resolve to a localized catalog section name. |
| `current` | derived boolean | True for exactly one item at a time; exposed as accessible current state. |

## BrowseSectionTarget

The in-page destination for a rendered section.

| Field | Type | Rules |
|---|---|---|
| `id` | `catalog-section-${sectionId}` | Unique per rendered section; stable across loading, ready, empty, and inline-error states. |
| `headingId` | `${id}-heading` | Labels the section through `aria-labelledby`; visible text unchanged. |
| `focusable` | boolean | True; the container is programmatically focusable for activation. |
| `scrollMarginTop` | computed CSS length | Derived from the measured navigation height plus the section spacing token. |

## SectionNavigationState

| Field | Type | Rules |
|---|---|---|
| `activeId` | section id | Always one of the rendered ids when items exist; otherwise the fallback id. |
| `navHeight` | number (px) | Measured from the rendered navigation; 0 when hidden. |
| `pendingId` | section id \| null | Set during activation; cleared on settle or manual scroll input. |
| `isStuck` | boolean | True when `window.scrollY > 0` and the rendered navigation's top is at or above the sticky threshold. |
| `visible` | derived boolean | `capabilities.isSuccess && !allFailed && renderedSections.length >= 2`. |

## BackToTopState

| Field | Type | Rules |
|---|---|---|
| `visible` | derived boolean | `SectionNavigationState.visible && SectionNavigationState.isStuck`. |
| `labelKey` | string | `catalog.actions.backToTop`, localized in English and Spanish. |
| `focusTargetId` | string | The surface's page heading id (`page-heading`); receives focus after activation. |

## Items derivation

```text
supportedSections = capability sections
  .filter(section => section.mediaTypes.includes(activeMediaType))
  .sort((a, b) => a.order - b.order)

navigationItems = supportedSections.map(section => ({
  id: section.id,
  labelKey: SECTION_LABEL_KEYS[section.id],
}))

visible = capabilities.isSuccess
  && !allFailed
  && supportedSections.length >= DETAIL_NAVIGATION_MIN_SECTIONS (2)
```

Every `supportedSections` entry is rendered by the landing while `!allFailed`, including sections whose preview is loading, empty, or in error. Therefore every visible item has a target.

## State transitions

| From | Event | To |
|---|---|---|
| hidden (capabilities pending) | capabilities resolve with >= 2 sections | visible, active = first section |
| hidden (capabilities pending) | capabilities resolve with < 2 sections | hidden |
| hidden (capabilities error) | retry succeeds with >= 2 sections | visible, active = first section |
| visible | scroll settles | active = last section whose top crossed the nav threshold, or last section at document end |
| visible | item activated | active = item id (pending), scroll to target, focus target, settle |
| visible | manual wheel/touch/key scroll during activation | pending cleared, active follows observed scroll |
| visible | media type switches | items update, active = first rendered section for the new type |
| visible | media type switches to < 2 sections | hidden |
| visible | all sections fail | hidden (page-level error replaces sections) |
| visible | a non-current section is removed | active moves to the nearest remaining section |
| navigation pinned | scroll reaches the sticky threshold with `scrollY > 0` | back-to-top visible |
| back-to-top visible | the page returns to the top | back-to-top hidden |
| back-to-top visible | the navigation becomes hidden | back-to-top hidden |

## Invariants

- Exactly one current item whenever the navigation is visible.
- No item exists without a rendered target.
- No target exists without a section container.
- The address and browser history never change from in-page navigation or the return-to-top control.
- The return-to-top control is rendered only where the shared section navigation is rendered (Browse landing and detail pages).
- The return-to-top control is never visible while the navigation is hidden or while the page is at the top.
- The return-to-top control never steals focus when it appears; focus moves only on activation.
- The page never scrolls horizontally; only the navigation list may scroll horizontally.
