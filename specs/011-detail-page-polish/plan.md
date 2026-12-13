# Implementation Plan: Movie and TV Detail Pages UI Polish

**Branch**: `feat/011-detail-page-polish` | **Date**: 2026-12-06 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/011-detail-page-polish/spec.md`

## Summary

Refine the movie and TV detail pages delivered by Feature 010 without changing the page information
architecture, route behavior, data sources, business rules, privacy posture, or localization model.
The work replaces text-heavy controls and disclosures with compact accessible icon controls, fixes
sticky-navigation active tracking, clarifies selected states, adds shared image fallbacks, removes
the Videos list's progressive expansion, and carries the already-supplied TMDB person identifier
through the existing credits boundary.

Technical approach, in short:

- Add a deterministic pending-target lock to `useSectionNavigation`. Activation selects the target
  immediately and suppresses scroll-derived updates until the smooth scroll settles; manual input
  cancels the lock. State writes remain rAF-coalesced and change-only.
- Add shared, dependency-free primitives under `shared/ui`: a circular icon control with a
  discriminated button/link API, a tooltip hook/surface with `aria-describedby` and Escape dismissal,
  a portal-based modal with focus entry/restoration, focus containment, scroll lock, and background
  inertness, an image-with-fallback primitive, and inline SVG action icons.
- Move the complete YouTube and JustWatch disclosures into one reusable dialog. Permanent disclosure
  paragraphs are removed; concise section-level information controls open the dialog. Per-video
  external-action information controls remain separate tooltip-only controls.
- Render every delivered video in the shared `Carousel`; remove the six-video slice, the
  show-more/show-fewer controls, and expansion announcements. The backend 24-video inventory cap is
  untouched.
- Present provider logos in 48–52 px circular containers with accessible names, tooltips, and a named
  fallback. Present the existing source-supplied TMDB availability destination as the existing TMDB
  logo in the same circular language, guarded by an explicit TMDB-host allowlist. Keep the JustWatch
  attribution as localized text; no JustWatch logo or destination is introduced.
- Add the optional positive-integer `personId` to the existing credits contract and derive the TMDB
  person profile URL from that identifier only.
- Use one shared selected-surface treatment for selected video cards, the featured cover, and selected
  seasons, while preserving `aria-current`/`aria-pressed` and distinguishing focus from selection.
- Replace per-component image failure behavior with a shared fallback primitive that preserves each
  container's aspect ratio, dimensions, `object-fit`, `srcSet`, `sizes`, lazy loading, and decoding.
- Add no runtime dependency, endpoint, provider request, metadata source, URL fragment, history entry,
  or new persistence.

## Technical Context

**Language/Version**: TypeScript 5.9 strict in both applications, including `strict`,
`noUncheckedIndexedAccess`, `noImplicitOverride`, `noFallthroughCasesInSwitch`, `noUnusedLocals`,
`noUnusedParameters`, and `verbatimModuleSyntax`.

**Primary Dependencies**: Existing only — React 19, React Router 7, TanStack Query 5, Zod 4,
i18next/react-i18next, Tailwind CSS 4 via `@tailwindcss/vite`, Vite 7, Vitest 3, Testing Library,
jest-dom, user-event, vitest-axe, jsdom, Express 5, and the existing TMDB provider adapters. No icon,
tooltip, dialog, image, or UI dependency is added.

**Storage**: N/A. No server or local persistence is added. Personal lists keep their existing guest
storage behavior and are not modified.

**Testing**: Frontend Vitest with React Testing Library, jest-dom, user-event, and vitest-axe in
jsdom; backend Vitest for domain, mapper, service, and route tests. jsdom 26 does not implement
`HTMLDialogElement.showModal`, so the dialog is a shared in-repo modal rather than a native
`<dialog>`. Automated tests prove structure, names, classes, focus, history, validation, and
interactions; real-browser checks prove sticky offsets, hit areas, touch scrolling, clipping, and
200% zoom because the repository has no browser-test harness.

**Target Platform**: Evergreen desktop and mobile browsers for the React single-page application;
Node.js LTS for the Express API. Affected routes remain
`/browse/movies/title/:itemId` and `/browse/tv-shows/title/:itemId`.

**Project Type**: Web application with independently deployable `frontend/` and `backend/`
applications. This feature is primarily frontend presentation/interaction work plus the single
authorized backend credits mapping change.

**Performance Goals**: No new runtime dependency, network request, provider call, image source, or
third-party request before explicit video activation. One passive scroll listener and one
`ResizeObserver` per rendered detail page, removed on unmount; no scroll-frame state writes when the
active id is unchanged. Images remain lazy where they are lazy today. The complete video list renders
all delivered cards but starts no player, iframe, media load, or third-party playback request.

**Constraints**: Preserve FSD layers, strict typing, Zod boundaries, semantic tokens, focus tokens,
reduced-motion behavior, English/Spanish parity, loading/empty/stale/error/retry states, the single
`h1`, section order and identifiers, capability gating, return navigation, and the existing TMDB
attribution. The only API field change is the optional credits `personId`. The only service marks are
the existing TMDB asset, the source-supplied provider logos, and no JustWatch mark. The feature adds
no URL fragment, history entry, route parameter, or provider destination. Supported widths are 360,
768, 1024, and 1440 px plus 200% zoom without page-level horizontal scrolling.

**Scale/Scope**: One detail-page family, seven stable section targets, one reusable disclosure
dialog serving both the YouTube and JustWatch disclosures, three overview action controls, one video-card action group, one
full video inventory, one provider badge treatment, one TMDB availability mark, one person-link
treatment, one selected-surface language, and image fallbacks across every rendered image category.
No new endpoint, entity, provider, or persistence mechanism.

**Unknowns**: None. Native `<dialog>` support in jsdom was verified as unavailable; the custom-modal
fallback mandated by the specification is therefore the selected path. Real-browser layout behavior
is a documented manual acceptance gate, not a technical unknown.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-checked after Phase 1 design.*

| Principle | Gate | Status |
|---|---|---|
| I. Clean Code, SOLID, Simplicity | Focused responsibilities; shared behavior used by real call sites; no speculative abstraction | PASS — the new shared primitives have multiple concrete callers; navigation state stays in one hook; disclosure content stays with the feature that owns it; no page framework or speculative abstraction |
| II. Strict TypeScript | Strict flags, no `any`, validated boundaries, literal unions | PASS — new control APIs use discriminated unions; the credits schema adds one validated optional integer; URL validation narrows safely; no unjustified assertions |
| III. Feature-Sliced Design | Downward imports, public slice APIs, no cross-slice internals | PASS — generic controls, modal, tooltip, image fallback, icons, and config live in `shared`; person presentation stays in `entities/catalog`; detail composition stays in `widgets/title-detail`; the page remains the data orchestrator |
| IV. Arrow Function Syntax | Arrow functions in frontend application code | PASS — all new and changed frontend code uses arrows; ESLint remains authoritative |
| V. Backend Architecture | Routes → controllers → services → provider adapters; Zod at boundaries | PASS — no new route or service; the TMDB detail mapper adds the already-validated provider `id` to the internal person model; the provider DTO remains the boundary |
| VI. React Component Design | Small typed components, logic in hooks, discriminated variants | PASS — `CircleIconControl`, `Dialog`, `ImageWithFallback`, and tooltip rendering are small; navigation and tooltip behavior live in hooks; variant props use discriminated unions |
| VII. Styling & Tokens | Tailwind 4 only, `@theme` tokens, async states, reduced motion | PASS — all styling uses existing semantic tokens and scale; circular borders use `border-strong`; selected treatments use `primary`/`primary`-derived opacity; motion is existing 150 ms transitions plus reduced-motion fallback; no raw hex or framework palette colors in components |
| VIII. Testing & Zero Warnings | Vitest/RTL/axe, observable behavior, all async states, coverage, zero unexpected warnings | PASS — navigation, dialogs, controls, video inventory, privacy, selection, providers, marks, person links, image failures, localization, keyboard, responsive, and axe checks are planned; existing suites are updated, not weakened; no new warning source |
| IX. Performance | No unnecessary rendering, requests, or media | PASS — scroll work stays passive and rAF-throttled; full inventory rendering adds no player or request; icons are inline; the modal is portal-rendered only when open; images stay lazy where already lazy |
| X. Resilience | Fault isolation, truthful states, progressive degradation | PASS — every existing loading, stale, error, retry, empty, and unsupported state remains; failed images and provider logos degrade locally; a failed dialog or image does not break the page; sections keep their capability isolation |
| XI. API Contracts | Zod source of truth, single error envelope, correct statuses | PASS — the only contract change is an optional validated `personId` in the existing credits response; no endpoint, error envelope, status, or version change |
| XII. Constants & Configuration | Named constants, typed config, no magic values | PASS — TMDB web base/host allowlist, provider badge size, dialog focus selectors, and contact thresholds are named; the TMDB web base and allowlist are declared once in `shared/config/tmdb.ts` and consumed by the profile builder and availability mark; no environment-specific URL is introduced |
| XIII. Security | No secrets, validate untrusted input, no XSS or raw provider errors | PASS — the person identifier is validated as a positive safe integer; destination URLs are re-checked against an explicit TMDB host allowlist; external links keep `noopener noreferrer`; no raw provider payload or error reaches the UI; no new storage or HTML injection path |
| XIV. Accessibility | WCAG 2.2 AA, keyboard, focus, live regions, targets, reduced motion | PASS — icon controls have accessible names and tooltips on focus/hover; tooltips use `aria-describedby` and Escape; dialogs have names, descriptions, focus entry/restoration, containment, Escape, and background inertness; selected state is semantic; 44×44 hit areas; focus is distinct from selection; provider names are not icon-only |
| XV. Internationalization | i18next only, externalized copy, English/Spanish parity | PASS — every new name, tooltip, dialog title/description, close label, fallback label, service warning, and person-link label is added to both resources; provider and person names remain untranslated; obsolete expansion and selected-label copy is removed |
| XVI. Documentation | English docs, durable decisions, contracts current | PASS — this plan, `research.md`, `data-model.md`, two contracts, `quickstart.md`, and ADR-0009 record the custom-modal choice and the explicit Feature 008/006/010 visibility supersessions |
| XVII. Quality Gates | Same `lint`/`typecheck`/`test`/`build` contract; hooks and CI unchanged | PASS — no script, hook, or CI change; both applications keep their existing gates; this plan creates no commit |
| XVIII. Server State | TanStack Query exclusive, key factory, deliberate cache behavior | PASS — no query key, query, mutation, cache, or fetch behavior changes; navigation, dialog, tooltip, and selection state are local UI state |
| XIX. Prisma Persistence | Prisma/PostgreSQL official persistence | N/A — no persistence or schema change |
| XX. External Providers | Isolated adapters, validated input, no new provider without validation | PASS — TMDB remains the only metadata/availability source and YouTube the only authorized video destination; the mapper only exposes an existing provider field; no request, endpoint, asset, or provider is added |
| XXI. Stack Governance | Approved stack only, dependencies justified, lockfiles committed | PASS — zero dependency changes; existing React, Tailwind, Zod, i18next, native DOM, and inline SVG cover every requirement |
| Visual Identity / Design System | Walday Dark UI tokens, type scale, radii, spacing, focus, responsive, reduced motion | PASS — existing `canvas`, `surface`, `surface-raised`, `border`, `border-strong`, `text`, `text-muted`, `primary`, and `focus` tokens; existing type, radius, and spacing scales; no new hue, pure black, decorative motion, or hover-only action |

**Post-design re-evaluation**: PASS. Phase 1 adds no technology, dependency, endpoint, provider field
beyond `personId`, persistence, or shared-shell change. The modal is an in-repo composition of React
and DOM primitives, not a new library. The disclosure supersessions are recorded in the plan and
ADR-0009. The only contract change is the optional credits `personId`; no other API behavior changes.

## Recorded Specification Supersessions and Refinements

The specification's conflict table is approved. Planning records every row here so earlier
specifications are not silently treated as still in force:

| Source | Clause | Planning record |
|---|---|---|
| 008 | FR-070, FR-106 | FR-004 supersedes only the permanent-visibility mechanism of the complete YouTube disclosure. Content, Terms/Privacy links, privacy protections, explicit activation, and no pre-activation contact remain in force. |
| 010 | FR-052, FR-105 | The derivative permanent-disclosure clause is superseded to stay consistent with 008; all other video obligations remain. |
| 006 | FR-069 | FR-004 supersedes permanent full-text JustWatch disclaimer visibility only. The JustWatch text attribution remains visible and the complete disclaimer remains in the dialog. |
| 004 | FR-061 | FR-002 refines the no-icon-only rule for detail-page overview capability actions. |
| 010 | FR-073 | FR-002 refines the icon-only restriction for the overview and video actions. |
| 008 | FR-048 | FR-003 refines visible external-destination labeling; the external control's accessible name and tooltip carry the warning, and destination behavior is unchanged. |
| 006 | FR-058, FR-061 | FR-007 refines the visible availability-destination text into the TMDB mark; the source URL, host authorization, new tab, safe `rel`, and accessible warning are preserved. |
| 006 | FR-070 | Confirmed deferral (Q2 Option A): the existing JustWatch text attribution remains; no logo or destination is introduced. |
| 006 | FR-028, FR-030 | FR-006 refines adjacent provider-name text into the accessible name and tooltip, with the fallback naming the provider. |
| 004 | FR-064 | FR-002 refines visible personal-list state text into icon selected state plus accessible name/tooltip. |
| 008 | FR-020 | FR-021 supersedes the six-video initial view and in-place expansion for the Videos section only; privacy, activation, and inventory-source rules remain. |
| 010 | FR-057, FR-105 | FR-021 supersedes the six-video/expansion clause only; the rest of the video contract remains. |

The disclosure-visibility, service-mark, and custom-modal decisions are also captured in
`docs/adr/0009-detail-disclosure-dialogs-and-service-marks.md`. The icon-only capability-action
refinements and the FR-021 video-inventory supersession are recorded in this plan and in the
specification's conflict table; they are not architectural decisions in ADR-0009.

## Project Structure

### Documentation (this feature)

```text
specs/011-detail-page-polish/
├── plan.md              # This file
├── research.md          # Phase 0 decisions and rejected alternatives
├── data-model.md        # Phase 1 UI and contract entity model
├── quickstart.md        # Phase 1 validation guide
├── contracts/
│   ├── detail-ui-contract.md
│   └── credits-person-contract.md
└── tasks.md             # Phase 2 output (/speckit.tasks — not created here)
```

The durable decision record is
`docs/adr/0009-detail-disclosure-dialogs-and-service-marks.md`.

### Source Code (repository root)

```text
frontend/
├── src/
│   ├── app/
│   │   └── styles/index.css                         # Dialog scroll-lock utility if needed
│   ├── shared/
│   │   ├── config/
│   │   │   ├── tmdb.ts                              # TMDB web base, person path, availability hosts
│   │   │   └── trailerPlatform.ts                   # Remove the frontend display limit only
│   │   ├── lib/
│   │   │   └── selectionStyles.ts                   # Shared selected-surface class language
│   │   └── ui/
│   │       ├── CircleIconControl.tsx                # Circular icon button/link discriminated union
│   │       ├── Tooltip.tsx / useTooltip.ts          # Focus/hover tooltip, aria-describedby, Escape
│   │       ├── Dialog.tsx                           # Portal modal, focus trap, restore, scroll lock
│   │       ├── ImageWithFallback.tsx                # Failure state + fallback node + src reset
│   │       ├── icons/                               # Bookmark, heart, play, YouTube, info, link, arrow
│   │       └── index.ts
│   ├── entities/catalog/
│   │   ├── model/
│   │   │   ├── titleDetail.ts                       # Add optional personId to cast/crew schema
│   │   │   └── personProfile.ts                     # Validate id and build TMDB person URL
│   │   ├── ui/
│   │   │   ├── PosterFallback.tsx                   # Reused as a fallback node
│   │   │   ├── CatalogCard.tsx                      # Use shared image fallback
│   │   │   └── detail/
│   │   │       ├── DetailHero.tsx                   # Use shared image fallback
│   │   │       ├── EpisodeList.tsx                  # Still fallback
│   │   │       ├── CastList.tsx                     # Person links + portrait fallback
│   │   │       ├── CrewList.tsx                     # Person links + portrait fallback
│   │   │       └── PersonProfileLink.tsx            # Shared portrait/name/icon link treatment
│   │   └── index.ts                                 # Public exports
│   ├── features/
│   │   ├── toggle-saved-title/ui/
│   │   │   └── SaveToListIconControl.tsx            # Icon presentation over existing hook
│   │   └── select-season/ui/
│   │       └── SeasonSelector.tsx                   # Shared selected treatment, no label
│   ├── widgets/title-detail/
│   │   ├── model/useSectionNavigation.ts            # Pending-target navigation lock
│   │   ├── ui/
│   │   │   ├── DetailActions.tsx                    # Circular icon actions, text back link
│   │   │   ├── TrailerSection.tsx                   # Disclosure trigger + dialog owner
│   │   │   ├── TrailerList.tsx                      # Complete inventory, no expansion
│   │   │   ├── TrailerItem.tsx                      # Play/YouTube/info icon controls
│   │   │   ├── TrailerCover.tsx                     # Icon actions, selected treatment, no disclosure
│   │   │   ├── AvailabilitySection.tsx              # Provider badges, TMDB mark, JustWatch dialog
│   │   │   └── TitleDetailView.tsx                  # Compose unchanged section registry
│   │   └── index.ts
│   ├── pages/title-detail/ui/TitleDetailPage.tsx    # Return link arrow; no data changes
│   └── shared/i18n/resources/{en,es}.json           # New names/tooltips/dialog copy; remove obsolete
└── src/test/                                        # Updated fixtures and render helpers

backend/
├── src/
│   ├── domain/detail.ts                             # Person.personId?: number
│   ├── providers/tmdb/tmdb.detail.mapper.ts         # Carry validated provider id
│   ├── providers/tmdb/tmdb.detail.mapper.credits.test.ts
│   └── test/fixtures/tmdb/detail.ts                 # Updated credit fixtures
└── src/routes/detail.routes.integration.test.ts     # Contract regression

docs/
└── adr/0009-detail-disclosure-dialogs-and-service-marks.md
```

**Structure Decision**: The repository remains a two-application web project. The feature is
frontend-first and extends the existing `shared` primitives, `entities/catalog` presentation,
`features` interaction logic, and `widgets/title-detail` composition. The page remains the data
orchestrator. The backend change is confined to the existing TMDB detail mapper and internal person
model, with no new route, service, repository, or persistence.

## Phase 0: Research Outcomes

The full decisions, rationale, and rejected alternatives are in [research.md](./research.md).
Summary:

1. Frontend presentation/interaction scope plus the single authorized backend `personId` mapping.
2. Navigation uses an explicit pending-target lock that suppresses intermediate observations until
   the activation scroll settles; manual input and section removal cancel it.
3. Native `<dialog>` is not usable in jsdom 26; a shared portal modal provides focus entry,
   containment, restoration, Escape, scroll lock, and background inertness.
4. Tooltips are a shared hook/surface using `aria-describedby`, focus/hover, Escape dismissal, and a
   global dialog-open dismissal event; no tooltip library.
5. One circular icon-control primitive serves buttons and links through a discriminated union;
   icons are inline SVG and decorative.
6. One reusable dialog serves both disclosures; section-level disclosure triggers are distinct from
   the per-video external YouTube action.
7. The Videos list renders every delivered video through the existing shared `Carousel`; only the
   frontend display slice and expansion are removed, not the backend inventory cap.
8. Provider badges are circular, named, tooltip-bearing, non-interactive, and have a named fallback.
9. The TMDB availability mark preserves the exact source URL, adds an explicit TMDB host check, and
   keeps a separate information control; JustWatch remains text.
10. The TMDB person identifier is carried through the existing credits boundary and the profile URL
    is derived only from a validated positive integer.
11. One selected-surface treatment is shared by video cards, the featured cover, and seasons.
12. One image-with-fallback primitive covers every rendered image category while preserving container
    aspect ratios and existing image-loading behavior.

## Phase 1: Design Outcomes

- [data-model.md](./data-model.md) defines the transient UI models and the single contract addition:
  section navigation state, icon controls, disclosure dialog state, provider badge, service mark,
  person credit, image asset state, selected surface, and video inventory.
- [contracts/detail-ui-contract.md](./contracts/detail-ui-contract.md) defines navigation, controls,
  tooltips, dialogs, video list, selection, provider badges, service marks, person links, image
  fallbacks, localization, accessibility, and responsive invariants.
- [contracts/credits-person-contract.md](./contracts/credits-person-contract.md) defines the optional
  `personId` contract, mapping rules, validation matrix, derived profile URL, and compatibility
  guarantees.
- [quickstart.md](./quickstart.md) defines the commands, automated scenarios, privacy/network checks,
  and manual browser validation checklist.

## Implementation Sequence

0. **Documentation gate**: author
   `docs/adr/0009-detail-disclosure-dialogs-and-service-marks.md` recording the custom-modal choice,
   the disclosure supersessions, and the TMDB/JustWatch service-mark decisions before changing the
   affected surfaces.
1. **Shared primitives**: add `CircleIconControl`, `useTooltip`/`Tooltip`, `Dialog`,
   `ImageWithFallback`, inline SVG icons, TMDB config, person-profile URL builder, and the shared
   selected-surface classes with focused tests.
2. **Credits contract**: add `personId` to the backend person model and TMDB mapper, extend the
   frontend credits schema, update fixtures, and add mapper/schema contract tests.
3. **Navigation**: rewrite `useSectionNavigation` with the pending-target lock, settle detection,
   manual-interruption cancellation, section-removal recovery, and reduced-motion behavior; extend
   the navigation tests.
4. **Overview actions and return link**: add icon watchlist/favorites/trailer controls over the
   existing saved-title hook, preserve pending/failure announcements and the storage notice, and keep
   the return action as a text link with a left-arrow icon.
5. **Videos**: replace text actions with play/YouTube/info controls, remove selected labels, render
   the full inventory, delete expansion state/controls/announcement, add the section disclosure
   dialog, and preserve playback/privacy behavior.
6. **Availability**: add circular provider badges with fallbacks, replace the availability text link
   with the guarded TMDB mark plus separate information control, keep JustWatch text, and add the
   JustWatch disclosure dialog.
7. **Credits presentation**: add the shared person-link treatment to cast and crew, preserving the
   existing layouts, preview limits, and portrait fallbacks; no link without a valid identifier.
8. **Seasons**: remove the visible selected label and apply the shared selected treatment while
   preserving `aria-pressed`, selection, address, and episode loading.
9. **Image fallbacks**: apply the shared image primitive to posters, backdrops, video artwork,
   episode stills, portraits, related posters, and collection artwork without changing loading or
   responsive behavior.
10. **Localization and tests**: add English/Spanish names, tooltips, dialog copy, warnings, and
    fallback labels; remove obsolete expansion/selected-label copy; update and extend all affected
    suites; run the quality gates.
11. **Manual validation**: execute the quickstart at 360, 768, 1024, and 1440 px, at 200% zoom, with
    keyboard, reduced motion, both locales, and a network panel confirming zero pre-activation
    third-party requests.

## Risks and Mitigations

| Risk | Mitigation |
|---|---|
| Pending-target lock hides a legitimate manual scroll or leaves a stale highlight | Cancel the lock on `wheel`, `touchstart`, and scroll-key input; settle on `scrollend` when available and otherwise on a bounded no-scroll timer; fall back to observed position; test click, interruption, document end, reduced motion, and section removal |
| Custom modal fails focus entry, containment, restoration, or background inertness | Use a portal, save the trigger, focus the close control/first focusable element, cycle Tab and Shift+Tab, close on Escape, lock body scroll, set `inert` on the app root when present, and restore both focus and attributes on close; test with keyboard and axe |
| Tooltips clip, remain open over a dialog, or become the only accessible name | Use `aria-label` on controls, `aria-describedby` only while the tooltip is open, Escape dismissal, a dialog-open dismissal event, `z-index` below the modal, and manual viewport-edge checks |
| Provider logos lose identity when adjacent text is removed | Expose the supplied name as the badge's accessible name and tooltip; show initials and keep the full name accessible on failure; keep the entry non-interactive and test for no link/button role |
| TMDB and JustWatch service identities are confused | Use distinct components, assets, destinations, accessible names, tooltips, and tests; the TMDB mark is the only availability destination link, and JustWatch remains non-interactive text with no logo |
| TMDB availability information control is wired to navigate or open a disclosure dialog | Keep it a tooltip-only, accessible-name-only control that performs no action; test that activating it neither navigates nor opens a dialog, and keep it distinct from the two disclosure dialogs |
| Selected state is announced twice or conflicts (card `aria-current` plus play `aria-pressed`) | Treat `aria-current` as the card-level current state and `aria-pressed` as the play control's consistent pressed state; test that both agree and that no third state or duplicate announcement is introduced |
| Person links are fabricated from names or render without a valid identifier | Validate `personId` as a positive safe integer at the mapper and frontend schema; derive the profile URL only from that id; render no link or icon otherwise; cover missing, zero, negative, non-integer, and malformed cases |
| Removing expansion hides videos or breaks boundary controls | Render every delivered video; retain the shared `Carousel`; test inventories of 1, 6, 7, and 24; assert no expansion control, boundary disabled states, keyboard reachability, touch scrolling, and no pre-activation player |
| Image failures cause layout shift or duplicate announcements | Keep the container and aspect ratio outside the image primitive; pass a decorative or named fallback deliberately; reset failure state when `src` changes; test every category with a forced error |
| Backend credits change leaks unrelated provider data | Add only `personId`; do not expose raw provider payloads, requests, endpoints, or other fields; test the exact response shape and existing omission/preview behavior |
| jsdom cannot prove sticky offsets, touch, hit areas, or zoom | Treat real-browser checks as mandatory quickstart evidence; do not claim automated proof for layout behavior |

## Complexity Tracking

No constitutional violations or justified deviations. The feature adds no fourth project, new layer,
repository, endpoint, provider, persistence mechanism, or dependency. The shared primitives have
multiple concrete call sites; the credits change is one optional validated field. The custom modal is
a documented consequence of the verified jsdom limitation, not a new architectural layer.
