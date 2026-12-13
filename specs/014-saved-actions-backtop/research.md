# Research: Saved Actions and Back-to-Top

**Feature**: `014-saved-actions-backtop`
**Date**: 2026-12-07

## Decisions

### D1 — Reuse `SaveToListIconControl` instead of a new membership control

**Decision**: Render the existing `SaveToListIconControl` for both membership directions on each Saved entry. Extend it with three optional seams: `onAnnounce`, `controlRef`, and `onBeforeToggle`. Do not create a Saved-specific icon control or a second membership model.

**Rationale**: The component already wraps `useSavedTitleControls`, which owns persistence, pending state, failure/session-only outcomes, and capability gating. It already uses `SAVED_ACTION_KEYS`, which provides the collection-aware add/remove tooltip and accessible-name strings required by FR-003 and FR-004. Reusing it is the smallest change and preserves Feature 007 behavior.

**Alternatives considered**:
- New `SavedEntryMembershipControl`: rejected as duplication of the icon, tooltip, pressed, and busy wiring.
- Inline `CircleIconControl` in `SavedEntryActions`: rejected because it would re-implement the hook wiring and announcement logic.

### D2 — One announcement source per Saved entry group

**Decision**: `SaveToListIconControl` renders its own `LiveRegion` only when no `onAnnounce` callback is supplied. `SavedEntryActions` always supplies an announcement callback to both child controls (the consumer's callback when present, otherwise a local setter) and renders exactly one fallback `LiveRegion` only when the consumer did not supply one.

**Rationale**: FR-007 requires exactly one announcement per interaction and no duplicate announcements when both controls are present. Today `SavedEntryActions` already suppresses its local region when `onAnnounce` is set, but the icon control would add a second region. Making `onAnnounce` authoritative keeps a single owner while preserving the standalone-detail fallback.

**Alternatives considered**:
- Let each control own its region: rejected; two regions per entry, and the list already has a page-level region.
- Move announcement entirely into the list: rejected; the control is also used standalone on the detail page and needs its fallback.

### D3 — Explicit `buttonRef` prop rather than `forwardRef`

**Decision**: Add `buttonRef?: Ref<HTMLButtonElement>` to the `CircleIconControl` button variant and merge it with the existing tooltip anchor callback ref inside the button's `ref`. Keep the link variant unchanged.

**Rationale**: `CircleIconControl` needs to keep `setAnchorRef` for tooltip positioning, so a plain `ref` swap would break tooltips. An explicit prop documents that this is a control-level ref used for focus management, avoids a `forwardRef` rewrite of a discriminated union, and stays strictly typed. `SavedEntryList` already keys its focus map by entry identity and expects the current-collection removal button, so the ref must reach the real `<button>`.

**Alternatives considered**:
- React 19 ref-as-prop on the component: workable but less explicit about merging with the tooltip anchor.
- Focus the wrapping `<span>`: rejected; it is not interactive and has no accessible role.

### D4 — A separate scalar one-viewport threshold hook

**Decision**: Add `shared/lib/useBackToTopVisibility.ts` returning a boolean computed as `window.scrollY >= window.innerHeight`, recomputed on scroll and resize with rAF coalescing and state written only on change. Do not reuse `useSectionNavigation().isStuck`.

**Rationale**: FR-016 and FR-021 require a one-viewport rule for surfaces without a sticky section navigation, and require the pinned-navigation rule to remain for Browse and detail. Reusing `isStuck` would conflate the two rules and break surfaces that render no navigation. `useSectionNavigation.ts` in the same layer is the precedent for a DOM-effect hook in `shared/lib`.

**Alternatives considered**:
- Reuse `isStuck`: rejected; it requires a rendered sticky navigation.
- IntersectionObserver sentinel: viable but adds a DOM sentinel node per page and still needs resize re-evaluation; a scalar scroll comparison is simpler and deterministic at the boundary.
- Per-page duplicated listeners: rejected by reuse and consistency.

### D5 — Page-level mounting with a Search render gate

**Decision**: Mount one `BackToTopButton` per page at the page level. Category and Saved mount it unconditionally and rely on the threshold; Search mounts it only inside the valid-query results branch so the guidance state never renders it, while the hook itself is called unconditionally (rules of hooks).

**Rationale**: FR-015 requires a single page-level instance, not one per result list. FR-017 forbids rendering the control during Search guidance. Keeping the hook unconditional and the element conditional satisfies both without violating hook ordering.

**Alternatives considered**:
- Mount inside the results list: rejected; a list-level mount can duplicate instances and couples the control to paging.
- Gate visibility inside the button with a second boolean: rejected; not rendering in guidance is clearer and testable.

### D6 — Responsive equal-width bulk actions with existing classes

**Decision**: Change the manage-area container to `flex flex-col gap-2 sm:flex-row` and each action button to `w-full sm:w-auto` in all three states.

**Rationale**: Full width below `sm` makes both buttons equal and spanning; the `sm:flex-row` restores the current desktop row without a new breakpoint. It changes layout only, preserving copy, order, confirmation, cancel, announcements, and deletion.

**Alternatives considered**:
- `grid grid-cols-2`: forces equal columns on mobile too, but the requirement is full-width stacked below `sm`, so a column flex is the direct match.
- `flex-1` alone: produces equal widths but not full-width spanning below `sm`.

### D7 — Localization additions and retirement

**Decision**: Add `search.actions.backToTop` and `saved.actions.backToTop` in English and Spanish. Reuse `catalog.actions.backToTop` for category pages. Stop using `saved.actions.remove` and `saved.actions.a11y.remove`, and remove those entries from both locales after confirming no other reference.

**Rationale**: FR-022 requires a localized name per surface and the category reuse; FR-003 and FR-027 forbid the generic removal name and require no raw keys. The collection-aware `SAVED_ACTION_KEYS` already supply the required tooltip and accessible name.

**Alternatives considered**:
- Reuse a single generic "Back to top" key across surfaces: rejected by the spec's per-surface naming requirement for Search and Saved.
- Keep the generic Saved removal keys: rejected as dead resources once the text buttons are removed.

### D8 — Testing boundary

**Decision**: Cover structure, names, pressed/busy, announcement count, ref focus, responsive classes, and threshold visibility in Vitest/RTL. Verify fixed positioning, rendered equal widths, hit-area dimensions, tooltip placement, touch, and zoom manually in a real browser at the four required widths and 200% zoom.

**Rationale**: jsdom does not perform layout or paint, so class assertions are the correct automated signal for width rules, while real geometry needs a browser. This matches the spec's Validation Limits.

**Alternatives considered**:
- Attempt computed-layout assertions in jsdom: rejected; no layout engine.

## Resolved unknowns

The spec records no `NEEDS CLARIFICATION` markers. The clarifications session resolved removal naming, both-direction rendering, guidance/empty-state behavior, the threshold distinction, and the unchanged two-step confirmation. No further research is required.
