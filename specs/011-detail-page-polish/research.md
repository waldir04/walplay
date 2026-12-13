# Phase 0 Research: Movie and TV Detail Pages UI Polish

**Feature**: `011-detail-page-polish` | **Date**: 2026-12-06

This research resolves every technical unknown in the plan. The decisions preserve the Feature 010
architecture and the ownership boundaries of Features 004, 006, 007, and 008.

---

## D1. Scope and architecture boundary

**Decision**: Implement the feature primarily in `frontend/` and make exactly one backend change:
carry the already-supplied TMDB person `id` into the existing internal credits model as
`personId`. No new endpoint, request, provider, repository, persistence, cache, route, or runtime
dependency is introduced.

**Rationale**: The specification declares Feature 010's detail structure, section identifiers,
sticky navigation, capability gating, and data ownership as the baseline. Feature 008 owns video
inventory, activation, privacy, and authorized destinations; Feature 006 owns availability,
attribution, and destination policy; Feature 004 owns metadata, credits, and omission rules. Feature
011 changes presentation and interaction plus the one approved identifier field. Keeping the data
boundary intact avoids duplicating business logic and preserves independent deployment.

**Alternatives considered**:

- Rebuild the detail page around a new data model: rejected; far beyond the approved polish scope and
  would break Feature 010.
- Fetch TMDB profiles from the frontend to fill missing identifiers: rejected; adds a provider call,
  exposes a key or proxy requirement, and violates the explicit no-new-request rule.
- Construct profile URLs from person names: rejected; unreliable, locale-dependent, and explicitly
  forbidden by FR-008.

---

## D2. Sticky navigation synchronization

**Decision**: Keep the existing `SectionNav`, `scrollToTarget`, CSS scroll margin, and measured
navigation-height variable. Rewrite `useSectionNavigation` so activation creates an explicit
pending-target lock:

1. Activation sets the clicked section as current immediately and records the pending target.
2. While the lock is active, scroll observations do not overwrite the pending target.
3. The lock clears when the activation scroll settles (`scrollend` when available, otherwise a
   bounded no-scroll timer backed by requestAnimationFrame observations) and the observed position is
   used from then on.
4. `wheel`, `touchstart`, and scroll-key input cancel the lock immediately so manual interruption is
   reflected without a stale highlight.
5. A removed pending section cancels the lock and moves current state to a remaining section.
6. State writes remain coalesced in one requestAnimationFrame and occur only when the id changes.
7. Reduced motion uses the existing immediate `scrollToTarget` behavior and the same final-state
   calculation.

The active-section formula remains "the last rendered section whose top crossed the measured
navigation bottom", with the document-end override to the final rendered section.

**Rationale**: The current defect is caused by intermediate scroll observations overwriting the
clicked destination during a smooth scroll. A pending lock is the smallest deterministic fix: it
separates "the user's chosen destination" from "the observed position" until the movement ends. The
lock also handles short sections, document end, and reduced motion without adding history or URL
fragments.

**Alternatives considered**:

- `IntersectionObserver` only: rejected; threshold-based observations still fire for intermediate
  sections and can jitter around boundaries, and it does not solve the click-travel window by itself.
- URL fragments or route state: rejected; FR-001 forbids fragments, history entries, and route state.
- Click-only state with no scroll observation: rejected; manual scrolling would leave a stale active
  item.
- Disabling all scroll updates while any smooth scroll runs: insufficient without determining when
  the scroll ends or when a manual gesture interrupts it.

---

## D3. Disclosure modal implementation

**Decision**: Add a shared `Dialog` component under `shared/ui`, built from React state, a portal to
`document.body`, and native DOM focus handling. It provides:

- `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, and `aria-describedby`.
- Focus entry to the close control (or first focusable element) on open.
- Tab/Shift+Tab containment inside the dialog.
- Escape and explicit close-control dismissal.
- Focus restoration to the element that opened the dialog.
- A fixed overlay that intercepts pointer interaction, body scroll lock, and `inert` on the
  application root when it exists.
- A scrollable body with a viewport-bounded height.

The dialog content is rendered only while open. The same component serves the YouTube disclosure and
the JustWatch disclaimer, with feature-owned title, description, body, and optional links.

**Rationale**: The specification requires verifying native `<dialog>` first. In the repository's
installed jsdom 26, `HTMLDialogElement.prototype.showModal` is absent (`el.showModal is not a
function`), so native modal behavior cannot be tested in the required automated environment. A shared
in-repo modal is the specification's documented fallback and avoids a runtime dependency. React 19
and native DOM provide everything required.

**Alternatives considered**:

- Native `<dialog>` + `showModal()`: rejected for this repository because the existing test
  environment cannot exercise its modal/focus contract; adding a polyfill would be an unapproved
  dependency and would not prove production behavior.
- A dialog/tooltip library: rejected; FR-020 forbids a runtime UI/dialog library and the existing
  stack covers the need.
- Rendering the dialog inline without a portal: rejected; stacking, background inertness, and focus
  containment become harder and can be clipped by the page layout.

---

## D4. Tooltip mechanism

**Decision**: Add a shared `useTooltip` hook and a presentational `Tooltip` surface. The hook manages
open state from pointer hover and keyboard focus, exposes an `aria-describedby` id only while open,
closes on Escape, blur, and pointer leave, and listens for a dialog-open dismissal event. The tooltip
renders plain text only, uses no interactive content, and sits below the modal layer. Controls always
provide their accessible name through `aria-label`; the tooltip is supplementary.

`CircleIconControl` consumes the hook for buttons and links. Provider badges consume the hook on a
focusable, non-interactive `role="img"` element.

**Rationale**: Native `title` attributes do not appear reliably on keyboard focus, cannot be
dismissed with Escape, and cannot be associated through `aria-describedby`. CSS-only hover/focus
tooltips cannot guarantee Escape dismissal or dialog-dismissal coordination. A small shared hook
satisfies A11Y-002 without a dependency and keeps behavior consistent.

**Alternatives considered**:

- Native `title`: rejected; focus, dismissal, and association requirements fail.
- CSS-only tooltip: rejected; no reliable Escape/dismissal and limited coordination with dialogs.
- Tooltip library: rejected by FR-020 and dependency discipline.

---

## D5. Circular icon controls and icons

**Decision**: Add one `CircleIconControl` primitive with a discriminated union:

```ts
type CircleIconControlProps =
  | {
      readonly as: 'button'
      readonly label: string
      readonly tooltip: string
      readonly icon: ReactNode
      readonly onClick: () => void
      readonly pressed?: boolean
      readonly busy?: boolean
      readonly disabled?: boolean
    }
  | {
      readonly as: 'link'
      readonly label: string
      readonly tooltip: string
      readonly icon: ReactNode
      readonly href: string
      readonly external?: boolean
    }
```

Buttons and links share the same 44×44 CSS-pixel circular surface, `border-strong` boundary, subtle
restrained shadow, `focus-visible` outline, and selected treatment. The visible SVG is
`aria-hidden="true"` and `focusable="false"`; the accessible name is localized and, for external
links, includes the leaving/new-tab warning.

Add individual inline SVG icon components under `shared/ui/icons/` following the existing
`ChevronIcon` convention: bookmark, heart, play, YouTube, information, external link, and left arrow.
No icon library is added.

**Rationale**: One primitive prevents five or more hand-built circular controls from drifting in
size, focus, tooltip, and accessible-name behavior. A discriminated union keeps button-only and
link-only props precise under strict TypeScript. Inline SVG matches the established icon convention.

**Alternatives considered**:

- An icon library or UI kit: rejected by FR-020 and the constitution's dependency discipline.
- Separate button and link components with duplicated classes: rejected; unnecessary duplication of
  the same visual and tooltip contract.
- Text buttons with icons: rejected for the specified overview and video actions; the compact icon
  treatment is the approved change.

---

## D6. Disclosure content relocation and separate information controls

**Decision**: Remove the permanent YouTube disclosure from the featured cover and video list and the
permanent JustWatch disclaimer from the availability section. The Videos section owns one
section-level information control that opens the complete YouTube disclosure dialog. The Where to
watch section owns one section-level information control that opens the complete JustWatch
disclaimer dialog.

Each video card and the featured cover keep a separate, nearby information control for the external
YouTube action. That control is tooltip-only and explains the new tab/leaving-Walplay behavior; it
does not open the disclosure dialog. The external link's accessible name also carries the warning. If
a video has no authorized external destination, neither the external link nor its adjacent
information control renders.

The dialog preserves the complete existing content, Terms/Privacy URLs, and both languages. Obsolete
permanent paragraphs and expansion copy are removed from the page surface.

**Rationale**: The specification distinguishes the disclosure control from the external-action
information control and forbids either from substituting for the other. A section-level disclosure
trigger avoids duplicating the same dialog per card and ensures no permanent copy remains. Keeping the
per-card warning makes the external action understandable exactly where it is used.

**Alternatives considered**:

- Keep the permanent disclosure text: rejected; FR-004 and the approved supersession remove it.
- Put the complete disclosure in the tooltip: rejected; A11Y-003 forbids tooltips from carrying the
  complete disclosure.
- Put a disclosure dialog on every video card: rejected; duplicates dialogs and creates unnecessary
  triggers; the section-level control serves the section.
- Use one information control for both warning and disclosure: rejected; FR-004 requires distinct
  controls and purposes.

**Traceability**: This decision records the approved supersession of 008 FR-070/FR-106, 006 FR-069,
and the derivative visibility clause in 010 FR-052/FR-105. It is also recorded in ADR-0009 and the
plan. The disclosure content, links, privacy protections, explicit activation, and attribution
obligations remain in force.

---

## D7. Complete video inventory without progressive expansion

**Decision**: Render `videos.map(...)` directly inside the existing shared `Carousel`. Delete the
`expanded` state, the six-video slice, `TRAILER_MAX_VISIBLE` usage, the show-more/show-fewer `Button`,
the expansion announcement, and the frontend display-limit constants. Keep the backend
`TRAILER_MAX_INVENTORY = 24` data-boundary cap unchanged and keep the shared `Carousel`'s
desktop-only controls, boundary disabling, hidden-when-not-scrollable behavior, native touch
scrolling, focus-driven scroll-into-view, and keyboard reachability.

**Rationale**: The specification defines "all available videos" as every video the section's existing
inventory delivers. The six-video slice and expansion are presentation behavior, not a data cap.
Removing them restores the intended horizontal carousel and prevents available videos from being
hidden. Reusing the shared carousel avoids reimplementing scroll, snap, and focus behavior.

**Alternatives considered**:

- Pagination or a replacement expansion control: rejected; explicitly out of scope.
- Raise or remove the backend inventory cap: rejected; that is an API/backend change and out of
  scope.
- Reimplement scrolling in `TrailerList`: rejected; FR-021 requires the shared `Carousel` behavior.
- Keep a mobile-only control: rejected; the approved mobile model is native horizontal touch
  scrolling.

---

## D8. Streaming provider badges

**Decision**: Replace the provider row's logo-plus-name layout with one circular elevated badge per
provider:

- 48 px diameter (`size-12` or token-equivalent), fully rounded, `surface-raised`, `border-strong`
  boundary, restrained shadow, `object-contain` logo.
- No adjacent provider-name text.
- The supplied provider name is the badge's accessible name and tooltip.
- The badge is non-interactive: `role="img"`, no click action, no link/button role, no pointer cursor.
- The badge is focusable only to make the tooltip available on keyboard focus; it performs no action.
- If the logo is absent, unauthorized, or fails, the same container shows a consistent fallback with
  short initials and the full provider name in the accessible name/tooltip.
- Provider grouping, ordering, freshness, and the backend logo-authorization gate are preserved.

**Rationale**: The specification requires compact circular logos while keeping providers identifiable
and non-interactive. A focusable `role="img"` with a tooltip preserves the name visually and to
assistive technology without creating a false action. The fallback keeps the container and name even
when the image fails.

**Alternatives considered**:

- Keep adjacent names: rejected by FR-006.
- Make provider entries links: rejected by Features 006 and 011 and the product's no-per-provider-link
  policy.
- Remove a failed logo entirely, as today: rejected; it loses the provider identity and the circular
  rhythm.
- Use a generic placeholder icon only: rejected; the provider must remain identifiable by name.

---

## D9. TMDB availability mark and JustWatch attribution

**Decision**:

- Replace the visible "View availability details" text link with the existing TMDB logo mark inside
  the circular elevated treatment.
- The mark renders only when the availability result supplies `destination.url` and the URL passes an
  explicit frontend TMDB-host check (HTTPS, no credentials, hostname in the approved TMDB web-host
  allowlist). The backend already validates the source destination; the frontend check is defense in
  depth and prevents rendering for malformed or unauthorized data.
- Use `destination.url` exactly as supplied; do not construct, template, or substitute a URL.
- Keep `target="_blank"` and `rel="noopener noreferrer"`.
- The mark's accessible name identifies the action, names TMDB, and communicates the new tab.
- A separate adjacent information control explains that the mark opens TMDB in a new tab and leaves
  Walplay.
- Remove the permanent "View availability details" and "Opens {host} in a new tab" text.
- If the TMDB asset fails, show an accessible "TMDB" fallback inside the same circular container.
- Keep `ProviderAttribution` unchanged as the non-linked page-level TMDB logo plus required
  non-endorsement statement.
- Keep `AvailabilityAttribution` as localized JustWatch text. Do not add a JustWatch logo, mark, link,
  or destination.
- Move the complete JustWatch disclaimer into the reusable dialog.

**Rationale**: The specification preserves the existing source-supplied destination and service
identities while removing permanent text clutter. The TMDB logo is the only authorized service mark
for this action; no JustWatch asset exists, and Q2 Option A explicitly defers a JustWatch mark. The
host check prevents a wrong-service or constructed URL from becoming a link.

**Alternatives considered**:

- Use the JustWatch logo: rejected; no authorized asset exists and the TMDB mark must not substitute.
- Reuse the page-level TMDB attribution as the availability link: rejected; it is a separate,
  non-linked attribution area.
- Construct a TMDB URL from the title id and region: rejected; the existing source-supplied URL is the
  only authorized destination.
- Keep the text link and add the logo: rejected; FR-007 removes the permanent label/explanation text.

---

## D10. Cast and crew person identifier and profile links

**Decision**: Add `personId?: number` to the internal `Person` model. In the existing TMDB detail
mapper, map the already-validated provider credit `id` into `personId` only when it is a positive safe
integer. Do not change the provider request or add another field. Add the optional positive-integer
field to the frontend credits Zod schema and fixtures.

Add a small `personProfile` model helper that returns a TMDB person profile URL only for a valid
positive-integer id:

```text
https://www.themoviedb.org/person/{personId}
```

Use the shared `PersonProfileLink` treatment in cast and crew:

- When `personId` is valid, the portrait and displayed name link to the same profile URL and open in a
  new tab with `noopener noreferrer`.
- A small circular external-link icon with a localized "View profile on TMDB" tooltip/label
  accompanies the entry and uses the same destination.
- The character, job title, or crew role remains informational text.
- When the identifier is missing, zero, negative, non-integer, or malformed, no link and no icon
  render; the existing portrait fallback remains.
- The existing layouts, preview limits, responsive behavior, and omission rules are unchanged.

**Rationale**: The provider credits DTO already contains the numeric id, but the current mapper drops
it, so a reliable profile destination is impossible today. Carrying the single identifier is the
minimal authorized contract change. Deriving the URL from the id is stable and avoids name-derived
guessing. The shared treatment prevents cast and crew from diverging.

**Alternatives considered**:

- Derive profile URLs from names: rejected; unreliable and explicitly forbidden.
- Add a backend profile-URL field: rejected; the approved contract change is the identifier only, and
  a URL field would be more than the specified exception.
- Add Wikipedia or another profile source: rejected; out of scope.
- Make the portrait clickable without an identifier: rejected; the entry must stay informational.

---

## D11. Selected video and season treatment

**Decision**: Remove the visible "Selected" text from video cards, the featured cover, and the season
selector. Apply one shared selected-surface language: an accent `primary` border and a subtle
`primary`-derived background. Preserve `aria-current` on the selected video card and `aria-pressed` on
the season control exactly once. Keep the selected treatment distinct from the `focus-visible` outline.

**Rationale**: FR-005 and FR-009 require the same visual language in both places and forbid color as
the only state carrier. The existing semantic state remains, and the shared class constant prevents
video and season styling from drifting.

**Alternatives considered**:

- Keep a visible label: rejected by the specification.
- Use color alone: rejected; assistive and non-color users need the existing semantic state.
- Different treatments for video and season: rejected; FR-009 requires the same language.

---

## D12. Shared image fallbacks

**Decision**: Add `ImageWithFallback` under `shared/ui`. It renders an `<img>` when a source exists and
has not failed, otherwise a caller-provided fallback node. It resets its failure state when `src`
changes and preserves `srcSet`, `sizes`, `alt`/`aria-hidden`, `loading`, `decoding`, and `className`.
The call site keeps the aspect-ratio/dimension container so failure causes no layout shift.

Apply it to:

- Detail hero poster and backdrop.
- Catalog/related/collection posters.
- Video card and featured cover artwork.
- Episode stills.
- Cast and crew portraits.
- Provider logos (through the provider badge treatment, with its own named fallback).
- TMDB availability mark (with its own "TMDB" fallback).

Fallbacks are decorative where adjacent text already names the content; the cast fallback text is
hidden from assistive technology because the name is also rendered below it. Existing skeleton/loading
states remain distinguishable and unchanged.

**Rationale**: Image failure behavior is currently inconsistent and sometimes leaves no fallback.
A single primitive centralizes failure state without imposing a container layout that could break
aspect ratios. It preserves the existing successful-image behavior and adds no image service, proxy,
or dependency.

**Alternatives considered**:

- Per-component `onError` state: rejected; duplicates the same logic and invites drift.
- A generic wrapper that owns the container: rejected; each image category has different aspect
  ratios and layout responsibilities, and a wrapper would risk layout regressions.
- Use CSS background fallbacks: rejected; inaccessible for images that carry meaning and harder to
  coordinate with `srcSet`.

---

## D13. Localization, accessibility, and validation

**Decision**:

- Add every new Walplay-owned string to both `en.json` and `es.json`: action names, tooltips, dialog
  titles/descriptions, close labels, service warnings, provider fallback naming, person-link labels,
  and image/fallback text where applicable.
- Remove obsolete expansion copy and visible selected-label copy. Keep provider and person names
  untranslated.
- Use the existing `Intl` formatting helpers for dates and numbers; do not add locale formatting.
- Test keyboard order, focus entry/restoration, Escape, tooltips, dialogs, provider names, selected
  states, person links, and axe for the affected surfaces.
- Treat real-browser touch, sticky offset, hit-area, clipping, and 200% zoom checks as manual
  acceptance evidence; jsdom can assert structure and class contracts but not layout truth.

**Rationale**: The specification requires English/Spanish parity, WCAG 2.2 AA, keyboard access, and
zero unexpected warnings. The repository already has the correct test stack; no new framework is
needed. Manual checks cover what jsdom cannot prove.

**Alternatives considered**:

- Add a browser-test or visual-regression framework: rejected; explicitly out of scope.
- Rely on axe alone: rejected; the constitution requires keyboard and manual checks for critical
  journeys.
- Leave obsolete translation keys: rejected; L10N-009 requires removed expansion copy not to render;
  removing the keys prevents accidental reuse.

---

## D14. Dependency and test environment verification

**Decision**: Add no runtime or development dependency. Use React 19, native DOM APIs, Tailwind 4,
Zod, i18next, Vitest, RTL, user-event, jest-dom, and vitest-axe already present. Use the existing
`scrollend` event only with a feature check and a bounded fallback, so unsupported browsers still
settle correctly.

**Rationale**: Every requirement is satisfiable with the approved stack. The constitution requires
written justification for any new dependency; none is needed.

**Alternatives considered**:

- Add a headless browser test tool: rejected; out of scope and the repository has no harness.
- Add a dialog/tooltip polyfill: rejected; the in-repo modal meets the contract without one.
- Add a date or icon library: rejected; `Intl` and inline SVG already cover the need.
