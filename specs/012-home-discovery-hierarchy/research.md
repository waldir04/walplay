# Phase 0 Research: Home Discovery Hierarchy

**Feature**: `012-home-discovery-hierarchy` | **Date**: 2026-12-06

This feature has no unresolved `NEEDS CLARIFICATION` items. Research below records the decisions,
the evidence from the current codebase, and the alternatives rejected. All decisions preserve the
recommendation capability, its data, requests, storage, and truthfulness rules.

---

## 1. Composition ownership: page composes, widget renders

- **Decision**: `HomePage` reads the validated `recommendationsEnabled` flag from
  `shared/config/env` once and renders either `<RecommendationArea />` immediately after the page
  header or the existing full "Start browsing" section. `RecommendationArea` becomes the enabled
  region composition and no longer performs its own flag check.
- **Rationale**: The specification requires the "Start browsing" card to disappear only while the
  capability is enabled and to remain when it is disabled. That is a page-level composition
  decision. Keeping the branch in one place avoids two independent flag evaluations and keeps the
  widget free of the disabled-path responsibility. `pages` may import `widgets` and `shared`
  (FSD), and `TitleDetailPage` already reads `getAppConfig()` in the same way.
- **Alternatives considered**:
  - Keep the guard inside `RecommendationArea` and also branch in `HomePage`: rejected because the
    flag would be evaluated twice and the disabled composition would be split across two files.
  - Move the "Start browsing" entry into the widget: rejected because the widget would then own
    unrelated Home content.
  - Add a context/provider for the flag: rejected as a speculative abstraction for one boolean.

## 2. Modal mechanism: reuse the shared `Dialog` primitive

- **Decision**: Render the complete explanation through the existing `shared/ui/Dialog` primitive,
  via a small widget-local `RecommendationExplanationDialog` wrapper, triggered by a
  `CircleIconControl` with the `InfoIcon`. The dialog title, description, close label, and body
  paragraphs come from the existing explanation translation keys plus three new localized labels.
- **Rationale**: `Dialog` already implements the required behavior: `role="dialog"`,
  `aria-modal`, `aria-labelledby`, `aria-describedby`, focus entry to the close control, Tab and
  Shift+Tab containment, Escape, background scroll lock, `#root` inertness, and focus restoration to
  the invoking element. It is the approved disclosure/dialog pattern recorded in ADR-0009. Reusing it
  satisfies FR-019 without adding a second mechanism.
- **Alternatives considered**:
  - Promote `widgets/title-detail/ui/DisclosureDialog` to `shared/ui` and import it from both
    widgets: rejected because it touches Feature 010/011 surfaces and tests for no behavioral gain;
    the shared `Dialog` is already the reusable primitive.
  - Import `DisclosureDialog` directly from `widgets/title-detail`: rejected because a widget may not
    import another widget's internals or a same-layer slice (FSD).
  - Native `<dialog>`/`showModal()`: rejected because the repository's jsdom environment does not
    support it and the project already standardized on the in-repo modal (ADR-0009).
  - Keep the native `<details>` disclosure: rejected by the specification (FR-012 through FR-019).

## 3. Heading structure and accessible name

- **Decision**: The region is one `<section aria-labelledby={headingId}>`. Its only section-level
  heading is an `h2` whose visible text is "Popular now" and whose accessible name is
  "Popular now, {{mediaType}}". Implement the visible text in an `aria-hidden` span and the full
  accessible name in a visually hidden span, matching the existing pattern used by the current `h3`.
  Remove the separate area `h2`, the "Discover" copy, and the nested `h3`.
- **Rationale**: The specification requires exactly one content `h2`, visible "Popular now", and an
  accessible name that includes the active media type. The `aria-hidden` + `sr-only` pair keeps the
  visible text literal while giving assistive technology the scoped name. The dialog title is an
  `h2` only while the modal is open and is portal-rendered outside the page content; hierarchy
  assertions are made with the modal closed or scoped to the main content.
- **Alternatives considered**:
  - `aria-label` on the `h2`: rejected because it replaces the element's text content for assistive
    technology and would hide the visible heading semantics from name computation in a less
    transparent way.
  - Keep the `h2` + nested `h3`: rejected by FR-006 and FR-007.
  - Rename the heading to include the media type visually: rejected because FR-006 requires the
    visible text to be exactly "Popular now".

## 4. Catalog entries: reuse existing routes and helpers

- **Decision**: Use `categoryPath(mediaScope, 'popular')` from `entities/catalog` for the header
  "See all" link, and the existing `/browse` destination for the lower "Browse the
  catalog" link. Render the header link only in ready and stale states; render the lower link in
  ready, stale, and loading states. Do not render a lower link in empty or error states, whose panels
  already contain Browse/Search/Retry actions.
- **Rationale**: `categoryPath` already produces `/browse/movies/popular` and
  `/browse/tv-shows/popular`, the stable type-specific addresses validated by Feature 002. `/browse`
  is an existing redirect to `/browse/movies`. No route, filter, or destination is added.
- **Alternatives considered**:
  - Build the path with string concatenation: rejected; the existing helper is the single source of
    truth and is type-safe.
  - Add a second catalog link in empty/error states: rejected by FR-022 and FR-023.
  - Put the lower link after every state uniformly: rejected because empty/error already have
    distinct actions and duplication is prohibited.

## 5. State model and behavior stay unchanged

- **Decision**: Keep `deriveRecommendationAreaView`, `recommendationState`, the query key, the
  fallback section, the saved-title exclusion, the 12-card cap, the skeleton, the announcements,
  the retry behavior, and the stale label/time exactly as they are. The refactor changes only where
  those pieces are placed in the DOM and which catalog links surround them.
- **Rationale**: The specification preserves every state, truthfulness rule, provider behavior, and
  accessibility guarantee. Re-deriving the state would add risk with no product change. The current
  model already exposes `kind`, `mediaScope`, `stale`, `lastUpdatedAt`, `items`, and causes.
- **Alternatives considered**:
  - Replace the derived view with a new hook: rejected as unnecessary churn.
  - Let the section component decide link visibility: rejected; visibility is a property of the
    region composition and must be testable in one place.

## 6. Compact header without changing shared spacing

- **Decision**: Keep the existing `h1` (`home.title`) and tagline (`app.tagline`) and the
  `text-display` heading. Reduce only the Home header's internal stack gap and rely on the removal of
  the standalone card for the larger vertical reduction. Do not change the shared page container,
  the canonical spacing scale, or the typography scale.
- **Rationale**: FR-001 and FR-002 require the same text and a more compact header. The removed
  card is the dominant source of above-the-fold height. Changing only the header's internal gap
  keeps the shared layout contract intact and avoids redefining page-level spacing.
- **Alternatives considered**:
  - Reduce the global page padding: rejected; page-level padding must not be redefined.
  - Introduce a new display size: rejected; the canonical type scale is fixed.
  - Remove the tagline: rejected by FR-001.

## 7. i18n delta

- **Decision**: Add these keys to both locales:
  - `recommendations.section.popular.seeAll` — "See all" / "Ver todos".
  - `recommendations.explanation.triggerLabel` — "How recommendations work" / "Cómo funcionan las
    recomendaciones".
  - `recommendations.explanation.dialogDescription` — a short accessible dialog description.
  - `recommendations.explanation.close` — "Close the explanation" / "Cerrar la explicación".

  Retain `recommendations.explanation.summary` as the dialog title and tooltip. Retain all six
  explanation body keys. Remove the now-unused `recommendations.area.heading` and
  `recommendations.area.description`. Reuse `recommendations.actions.browse` for the lower catalog
  link.
- **Rationale**: All user-facing text must be externalized and both locales must stay in parity
  (Principle XV; the existing `recommendationResources.test.ts` enforces parity and truthfulness).
  Reusing existing copy keeps the complete explanation identical and avoids drifting from the
  preserved truthfulness obligations.
- **Alternatives considered**:
  - Reuse `catalog.actions.seeAll` with `{{section}}`: rejected; it renders "See all Popular" rather
    than the specified "See all".
  - Keep the area heading/description keys: rejected as dead, contradictory copy.
  - Hardcode any label: rejected by the constitution.

## 8. Testing strategy

- **Decision**: Update the existing Home and recommendation-area suites to the new hierarchy and add
  focused tests for: enabled composition (header → region, no "Start browsing"), disabled
  composition (region absent, card present), single `h2` and accessible name, scope control in the
  header, information control in every state, dialog open/close/Escape/focus containment/restoration,
  header-link visibility in ready/stale versus loading, lower-link visibility in ready/stale/loading,
  no duplicate lower link in empty/error, media-type-targeted popular route, provider attribution,
  stale label/time, 12-card cap, saved-title exclusion, English/Spanish parity, and axe checks.
- **Rationale**: Principle VIII requires observable behavior across all async states, with no
  unexpected warnings. jsdom can prove DOM structure, names, focus, and interaction; real-browser
  checks document the parts jsdom cannot prove.
- **Alternatives considered**:
  - Snapshot tests of the new composition: rejected; snapshots are not evidence of correctness.
  - Test the widget in isolation only: rejected; the disabled/enabled composition is a Home-page
    behavior and must be proven through the page.

## 9. Manual verification boundaries

- **Decision**: Document manual browser checks for background inertness, scroll containment with a
  long dialog and a short viewport, actual 44×44 hit areas, no horizontal scrolling at 360, 768,
  1024, and 1440 CSS px and at 200% zoom, and focus restoration after a real user close.
- **Rationale**: The project has no browser-test harness; jsdom does not compute layout or enforce
  inertness. These are acceptance gates from the specification (SC-001, SC-004, SC-008).
- **Alternatives considered**:
  - Add a browser-test dependency: rejected; the constitution requires justification for new
    dependencies and the existing manual gate is sufficient for a presentation change.
