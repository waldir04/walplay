# ADR 0009: Detail Disclosure Dialogs and Service Marks

- **Status**: Accepted
- **Date**: 2026-12-06
- **Feature**: `011-detail-page-polish`
- **Context**: `spec.md`, `plan.md`, `contracts/`, constitution v1.4.0

## Context

Feature 011 replaces permanent YouTube and JustWatch disclosure text on the movie and TV detail pages
with compact information controls that open the complete content in a dialog. It also introduces a
TMDB availability destination mark and preserves the existing JustWatch text attribution. These
changes affect legal/attribution visibility, testability, accessibility, and service identity.

The specification records approved supersessions of permanent-visibility clauses in earlier
features. Those supersessions must be durable and explicit so earlier requirements are not silently
treated as still in force. The repository also needs a dialog implementation that works in the
existing jsdom test environment.

## Decision

### 1. Disclosure visibility mechanism

The complete YouTube disclosure and complete JustWatch disclaimer move behind clearly labeled,
keyboard-operable information controls that open one reusable modal dialog. Permanent disclosure and
disclaimer paragraphs are removed from the featured video area, the video list, and the availability
section.

Only the permanent-visibility mechanism is superseded:

- Feature 008 FR-070/FR-106: the complete YouTube disclosure no longer has to be permanently visible
  adjacent to the player/list before activation.
- Feature 010 FR-052/FR-105: the derivative permanent-disclosure clause is superseded to stay
  consistent with Feature 008.
- Feature 006 FR-069: the complete JustWatch disclaimer no longer has to be permanently visible
  without interaction.

The following obligations remain in force:

- The complete YouTube disclosure content and its existing Terms of Service and Privacy Policy URLs.
- The complete JustWatch disclaimer in English and Spanish.
- Privacy-enhanced playback, explicit activation, and no third-party contact before activation.
- The existing localized JustWatch text attribution.
- Accurate attribution, no implied endorsement, and no invented destination.

No disclosure content may be shortened, reworded, or removed.

### 2. Reusable in-repo modal

The dialog is a shared in-repo component built from React and native DOM APIs, not a runtime
dependency and not a native `<dialog>`:

- The repository's installed jsdom 26 does not implement `HTMLDialogElement.showModal`, so the native
  modal contract cannot be exercised in the required automated environment.
- The shared modal uses a portal, `role="dialog"`, `aria-modal`, accessible name/description, focus
  entry, Tab containment, Escape, an explicit close control, focus restoration, body scroll lock, and
  background inertness.
- The same component serves both disclosures with feature-owned content.

### 3. Separate information controls

- The section-level disclosure control opens the complete disclosure dialog.
- The per-video external-action information control is tooltip-only and explains the new tab and
  leaving-Walplay behavior. It does not open the dialog.
- The TMDB availability information control is tooltip-only and separate from the TMDB destination
  mark; it does not open a dialog or navigate.
- The external link's accessible name also carries the required warning; the adjacent information
  control is never the only source.

### 4. Service marks and destinations

- The existing source-supplied availability destination is presented as the existing TMDB logo in a
  circular elevated treatment. The destination URL is used exactly as supplied and is guarded by an
  explicit TMDB-host allowlist. No URL is constructed or substituted.
- The page-level TMDB attribution remains the existing non-linked logo plus required statement.
- The existing JustWatch text attribution remains visible, informational, and non-interactive.
- No JustWatch logo, mark, link, destination, integration, provider call, or data field is introduced.
- The TMDB logo is never substituted for JustWatch, and the two services are never interchanged.

### 5. Selected visual language

Selected video cards, the featured cover, and selected seasons share one accent border and subtle
accent background built from semantic tokens. The visible "Selected" label is removed, while
`aria-current`/`aria-pressed` preserve the semantic state and focus remains visually distinct.

## Consequences

- Legal and attribution content remains complete but no longer occupies permanent page surface.
- Dialog accessibility, focus, background inertness, and scroll behavior become shared, tested
  contracts.
- No runtime dependency is added.
- The TMDB and JustWatch identities are intentionally asymmetric in this feature because no
  authorized JustWatch mark exists; that asymmetry must not be "fixed" by substituting the TMDB mark.
- Future changes to disclosure visibility or service marks require a new specification decision and,
  if durable, an amendment or new ADR.
- Manual browser verification remains required for tooltip clipping, dialog scrolling, touch
  behavior, and 200% zoom because jsdom cannot prove layout.

## References

- `specs/011-detail-page-polish/spec.md` — FR-003, FR-004, FR-006, FR-007, FR-022, the conflict table,
  and Q2/Q3.
- `specs/011-detail-page-polish/plan.md` — recorded supersessions and implementation sequence.
- `specs/011-detail-page-polish/contracts/detail-ui-contract.md` — dialog, control, service-mark, and
  accessibility behavior.
- `specs/011-detail-page-polish/quickstart.md` — manual dialog, service-mark, and privacy checks.
- `docs/product-overview.md` — attribution honesty and no implied endorsement.
