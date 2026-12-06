# Feature Specification: Movie and TV Show Detail Pages UX/UI Redesign

**Feature Branch**: `feat/010-detail-page-redesign`

**Created**: 2026-12-06

**Status**: Draft

**Input**: Redesign the movie and TV show detail pages in Walplay to improve information hierarchy, navigation, content organization, and interaction patterns while preserving the existing visual identity, data models, integrations, business logic, accessibility, localization, and privacy behavior. Add sticky in-page section navigation, horizontally scrollable content where it genuinely improves browsing, a featured video player with a video carousel, compact icon-based controls where meaning is clear, and distinct but consistent movie and TV show compositions. This specification covers the detail pages inside Walplay only, not Walfolio or its project pages.

## Clarifications

### Session 2026-12-06

- Q: Should this redesign extend feature 004 or create a new specification? → A: Create a new specification. Feature 004 remains the authoritative contract for detail identity, metadata, trust, omission, seasons, credits, related titles, states, and the provider boundary. This feature redesigns the presentation of those same capabilities and explicitly supersedes only one presentation clause. Feature 008 remains authoritative for video inventory, authorization, privacy, playback mechanics, external destinations, and failure behavior; this feature changes only how that video capability is composed on the page.
- Q: Which sections should become horizontal carousels? → A: Only independent visual collections that benefit from browsing: videos, cast, similar titles, and movie collections. Synopsis, facts, availability, crew, seasons, and episodes keep structured, non-carousel presentations. The season control may become a horizontally scrollable control strip, but it is not a content carousel.
- Q: Are per-video thumbnail images available? → A: No. The current promotional video model does not contain a thumbnail or frame reference, and feature 008 forbids contacting the video platform or using platform-hosted imagery before activation. The redesign therefore uses Walplay-owned, title-authorized artwork treatments for video cards and the featured cover. It MUST NOT construct or load platform thumbnail addresses, and it MUST NOT add a new provider field or API in this feature.
- Q: Does selecting a video thumbnail start playback? → A: Yes. Selecting a specific video is an explicit activation under feature 008 and starts playback in the featured area when embedded playback is available; otherwise feature 008's external-only state applies. Nothing plays on page load, on default selection, on hover, focus, scroll, or language change. The featured area also keeps a play control for the default selection. No modal is introduced.
- Q: Should the sticky section navigation create history entries or change the address? → A: No. Selecting a section scrolls within the single page and does not add a browser history entry or change the detail address. This preserves return navigation and the existing season-address behavior.
- Q: What happens to sections that are empty or fail after the navigation is built? → A: Navigation items are derived from sections that actually exist. A section that resolves empty is removed and its navigation item disappears. A failed section remains navigable because it still renders an inline error with retry. Navigation never creates an item for a section that is not rendered.
- Q: Is the main application header sticky today? → A: No. The shared header scrolls away normally. The secondary navigation sits below the header at rest and sticks to the top of the viewport once the header has scrolled past. This feature does not change the shared header.

### Session 2026-12-06 — Review refinements

- Q: Should the page-height reduction be a fixed percentage? → A: No. A fixed total-page-height percentage can be satisfied by hiding, compressing, or shrinking content. The refinement replaces it with a comparative scroll-distance criterion plus structural and readability guardrails. The baseline fixture, measurement method, and equivalent-content conditions are defined in Success Criteria and Testing Expectations.
- Q: Is the synopsis a separate navigation destination? → A: No. The Overview section is the complete introductory area and contains the hero, core facts, genres, actions, and synopsis. Whenever the sticky navigation is rendered, it has one Overview item that targets the start of that section. No separate Synopsis item or target is introduced.
- Q: How should collapsed episode overviews behave for assistive technology? → A: The disclosure must be consistent for sighted and assistive users. Collapsed content must not be exposed as if it were visible, the control must communicate expanded or collapsed state, and the complete text must become available when expanded. This clarifies how feature 004's "available to assistive technology" requirement is satisfied; it does not remove access to the content.
- Q: What target sizes apply to compact controls? → A: The existing constitution standard applies: at least 24 by 24 CSS pixels for interactive targets, and at least 44 by 44 CSS pixels for primary controls and row actions, matching the shared implementation. New icon-only controls, carousel arrows, navigation items, and season controls are primary or row actions and must provide a 44 by 44 CSS pixel hit area even when the icon artwork is visually smaller.
- Q: Do any feature 008 presentation clauses need to be superseded? → A: No. The video carousel changes the arrangement of the list, but feature 008's bounded six-video initial view, in-place expansion, per-item activation naming, list semantics, viewport obligations, and adjacent disclosure remain in force. Only feature 004 FR-012's fixed section order is superseded. The other reviewed 004 and 008 clauses are preserved or clarified, not replaced.

## Scope Relationship and Supersessions

This is a new specification because the requested change is a page-composition redesign across two existing contracts, not an extension of their data or business rules. Creating a parallel contract inside feature 004 would mix completed detail behavior with a new navigation and browsing model and would make compatibility with feature 008's video rules harder to audit. This specification defines the new presentation layer and records the single clause it supersedes.

### Preserved without change

- Feature 004: identity resolution, route and return behavior, metadata validity and omission, ratings and attribution, overview fallback, seasons and episodes data rules, credits rules, related-title eligibility, loading/error/not-found states, provider boundary, and all accessibility and localization obligations.
- Feature 004 FR-013: on desktop the artwork remains alongside the primary identity and facts; on narrow widths the title and content type precede the artwork in reading order.
- Feature 004 FR-016: the synopsis retains a keyboard-operable expand/collapse disclosure and full-text access through that disclosure.
- Feature 004 FR-061: capability entry points (availability, personal lists, and the trailer entry) retain visible localized labels and states. Icon-only controls are not used for those capability entry points.
- Feature 004 FR-065 and FR-066: the trailer entry's label, activation, in-page section, player, external fallback, and inventory gating remain owned by feature 008.
- Feature 008: inventory source, ranking, eligibility, official-flag rules, privacy baseline, click-to-load activation, privacy-enhanced player, single-player rule, external destinations, unavailability behavior, cache behavior, and consent boundaries.
- Feature 008 FR-020: the initial maximum of six videos and the in-place reveal of additional eligible videos from the same inventory remain in force. Expansion issues no new request and never becomes unbounded.
- Feature 008 FR-024: every listed video remains playable through an accessible control whose name states that it plays that video and includes the video title. Selected and playing states remain in text or accessible state.
- Feature 008 FR-078: the section retains one localized heading at the correct level and list or equivalent semantics for the available videos.
- Feature 008 FR-085: the section works at 360, 768, 1024, and 1440 pixel widths and at 200 percent zoom without horizontal page scrolling, clipped controls, overlapping content, or loss of information.
- Feature 008 FR-106: the third-party disclosure remains visible adjacent to the video list and its play actions, so every explicit activation is preceded by the disclosure.
- Feature 006: availability data, region behavior, attribution, disclaimers, and the prohibition on embedding players inside the availability section.
- Feature 007: saved-title collections, persistence, notices, and state behavior.
- The Walday Dark UI / Calm Tech Dark identity, design tokens, typography, spacing, radii, focus treatment, and reduced-motion requirement.

### Superseded presentation clause

Only the fixed section order is replaced. Every required section, item, state, and capability remains present.

| Source | Clause | Effect of this specification |
|---|---|---|
| 004 | FR-012 fixed section order | The new information hierarchy places the Overview first, follows it with the type-specific sections defined in this specification, and keeps provider attribution last. All content required by feature 004 remains present, in the new order, with no section left empty or omitted except under feature 004's existing omission rules. |

### Clarified, not superseded

The following clauses keep their original intent. This specification explains how the new presentation satisfies them.

- **004 FR-016 and FR-038**: "Available to assistive technology" means the full text is reachable through an operable disclosure control and is present when expanded. It does not mean visually hidden text must be exposed while the control reports a collapsed state. Visual and assistive presentation must match.
- **004 FR-061**: Capability entry points keep visible labels. Icon-only treatment is limited to non-capability controls such as carousel previous/next, expand/collapse, and playback controls that have clear conventional meaning and accessible names.
- **004 FR-065 and FR-066**: Video behavior remains owned by feature 008. This specification changes where the entry and section appear, not their authorization, gating, playback, or external-fallback rules.
- **008 FR-020, FR-024, FR-078, FR-085, and FR-106**: The horizontal carousel is a presentation change inside these rules. The six-video initial view, in-place expansion, per-item activation naming, list semantics, viewport obligations, and adjacent disclosure all remain in force.
- **008 FR-004**: The trailer entry point keeps its reveal-and-focus behavior. Activating it targets the `videos` section and moves focus to it, in addition to the sticky navigation behavior.
- **008 FR-005**: The Videos section remains a distinct labeled region that follows the detail page's information hierarchy. This specification redefines that hierarchy under the single recorded supersession of 004 FR-012; it does not hide, duplicate, or remove the other sections.

Any future conflict between this specification and features 004, 006, 007, or 008 MUST be resolved in favor of the data, privacy, and trust clause unless the single supersession above applies.

## Current Implementation Findings

The findings below were verified in the repository on 2026-12-06. They describe the current implementation and are not requirements.

### Page and shell

- The detail page is implemented at `frontend/src/pages/title-detail/ui/TitleDetailPage.tsx` and composed by `frontend/src/widgets/title-detail/ui/TitleDetailView.tsx`.
- The page is a single vertical stack with one shared section gap. Every section is full width inside the application content column.
- The shared shell (`frontend/src/widgets/app-shell/ui/AppShell.tsx`) caps main content at `max-w-5xl` (64 rem / 1024 px). The main header (`AppHeader.tsx`) is not sticky.
- The hero, facts, overview, actions, videos, availability, seasons, credits, related titles, and provider metadata all render in sequence. The page has no secondary navigation and no active-section tracking.

### Hero, facts, and synopsis

- `DetailHero.tsx` renders the content type, title, optional original title, return action, poster, and an optional backdrop at low opacity. On desktop the poster sits beside the identity; on narrow screens it stacks after the identity.
- `DetailFacts.tsx` renders a separate definition-list block with up to ten facts in a one- or two-column grid, including date, genres, runtime, ratings, status, TV counts, latest air date, and networks.
- `DetailOverview.tsx` renders a section heading, optional tagline, and a 600-code-point preview with a text "Show more / Show less" control.
- The shared `ExpandableText` component visually clamps the full paragraph while leaving the full text in the accessibility tree. A screen reader can therefore read text that sighted users see as collapsed. This is the inconsistency addressed by FR-068 and FR-103.

### Actions

- `DetailActions.tsx` renders an "Actions" section heading, two separate save controls (watchlist and favorites), and a trailer entry that scrolls to the trailer heading.
- Each save control (`SaveToListControls.tsx`) renders its own button and its own storage notice. The two repeated notices plus the section heading add substantial vertical bulk.
- No share or search action exists on the detail page. No icon component library is installed; the project uses inline SVG only (for example the logo and compact menu).

### Videos

- `TrailerSection.tsx` renders a heading, a featured cover or single player, a disclosure block, and `TrailerList.tsx`.
- `TrailerList.tsx` renders up to six videos as vertical text cards with a "Show more" control up to the inventory maximum. Each `TrailerItem.tsx` repeats type, title, platform, official/language/date, playback mode, a play button, and an external link.
- `TrailerCover.tsx` is a text panel: it has no image and no thumbnail grid. `TrailerPlayer.tsx` embeds one iframe only after activation, uses the existing privacy-enhanced embed URL, and has an accessible title.
- The trailer model (`frontend/src/entities/catalog/model/trailer.ts`) contains id, platform, video id, title, type, official flag, optional language, optional publication date, optional embed URL, and optional external URL. It contains no thumbnail, still, frame, duration, or description field.
- The backend mapper (`backend/src/providers/tmdb/tmdb.trailer.mapper.ts`) does not map thumbnails. The configured embed host defaults to `www.youtube-nocookie.com`; the external host defaults to `www.youtube.com`.

### Availability, seasons, credits, related titles, provider data

- `AvailabilitySection.tsx` is a bordered card with region context, selector, grouped providers, freshness, destination link, disclaimer, and attribution.
- `SeasonEpisodesSection.tsx` renders a heading, a wrapping chip list of every season (`SeasonSelector.tsx`), a second heading for episodes, and `EpisodeList.tsx`. The season control wraps into many rows for shows with many seasons. The episode list is a vertical card list with still, number, name, date, duration, rating, and expandable overview; it is intentionally not truncated.
- `CreditsSection.tsx` renders a cast grid (2/3/5 columns, up to 10 people) and a crew grid (1/2/3 columns, up to 6 people). On mobile the cast grid produces five rows of portraits.
- `RelatedSection.tsx` renders similar titles and, for movies only, collection membership as full grids (2/3/4/5 columns, up to 12 items each), producing up to 24 additional posters.
- `ProviderMetadata.tsx` renders a final card with popularity, the provider note, and TMDB attribution.
- `RelatedTitles.tsx` uses `CatalogCard` with ratings omitted, preserving the existing rating-attribution rule.

### Design system, localization, and tests

- Tokens and typography are defined once in `frontend/src/app/styles/index.css`; the palette, Inter typeface, radii, spacing, focus outline, and reduced-motion behavior are centralized.
- The application has no icon library dependency. Inline SVG is the only established icon convention.
- English and Spanish resources are maintained in `frontend/src/shared/i18n/resources/en.json` and `es.json`. Detail copy is already externalized; only a few new labels are likely needed.
- The detail surface has extensive Vitest and Testing Library coverage, including rendering, direct routes, keyboard, responsive class checks, states, season changes, availability, personal lists, related titles, trailer privacy, trailer selection, trailer keyboard, trailer responsive behavior, and axe checks. There is no end-to-end or real-browser visual regression suite in the repository.

## UX Problems and Opportunities

### Problems

1. **The page is a single long stack.** Videos, availability, seasons, cast, similar titles, and collection each add a full-width block. A typical TV show can require very long scrolling before the visitor reaches related titles.
2. **The top of the page does not fully answer the decision question.** Title, poster, core facts, and actions are split across three separate blocks. The primary actions sit below the synopsis and facts.
3. **The action area is unnecessarily tall.** Two save buttons, two repeated storage notices, and a section heading occupy more space than the actions warrant.
4. **Videos are text-heavy and visually repetitive.** Every vertical item repeats metadata and two actions. The featured area is a text panel with no visual browsing affordance, even though the title's authorized artwork is already available.
5. **Visual collections consume vertical space.** Cast and related titles use full grids that stack into many mobile rows and still produce several desktop rows.
6. **There is no way to jump to a section or see where you are.** Long pages have no secondary navigation or active indicator.
7. **Season selection wraps without bound.** A show with many seasons produces a tall chip block before the episode list.
8. **The desktop layout leaves horizontal opportunity unused.** Apart from the hero, the page remains one narrow column for every section.
9. **Actions rely on long text.** The redesign can use the title artwork, simple icons, and clearer grouping without inventing new capabilities.

### Opportunities

- Make the hero the decision surface: artwork, identity, compact core facts, and primary actions together.
- Move extended facts and provider data out of the primary path without hiding them.
- Replace the vertical video list with one featured area and a visual, horizontally browsable inventory.
- Make cast and related titles horizontally browsable while keeping every card fully reachable.
- Add a sticky section navigation that reflects the actual composition and never hides content.
- Give TV seasons a compact, horizontally scrollable control and keep episodes as a structured, exhaustive list.
- Reuse existing components, tokens, translations, hooks, and privacy behavior; introduce no new dependency.

## Proposed Page Composition

The composition below defines hierarchy and presentation patterns, not implementation structure. Sections without usable content are omitted exactly as feature 004 requires.

### Hierarchy

- **Primary**: artwork, content type, title, original title when different, release/first-air date or year, runtime or episode length, TMDB rating with vote count, genres, and the existing primary actions. This block must be understandable without scrolling past it.
- **Secondary**: synopsis (within the Overview section), videos, availability, seasons and episodes for TV shows, cast and crew, similar titles, and movie collection. These remain easy to discover through the page and the sticky navigation.
- **Supplementary**: extended status, TV counts and networks, original-language/provider details, popularity, attribution, stale/cache notes, and retry states. These may be compact or progressively revealed but must remain available.

### Movie composition

1. **Overview** — one introductory section containing the backdrop atmosphere, poster, content type, title, optional original title, compact core facts, genre pills, the existing actions (watchlist, favorites, trailer entry when available), the synopsis with its accessible expand/collapse and optional tagline, and the subordinate extended-facts block. The return action remains available. The synopsis is not a separate navigation destination.
2. **Videos** — when the video capability is enabled: featured player area plus video carousel.
3. **Where to watch** — when the availability capability is enabled: the existing structured availability card.
4. **Cast and crew** — cast carousel plus a compact crew block.
5. **Similar titles** — horizontal carousel.
6. **Collection** — horizontal carousel when the movie has usable collection items.
7. **Provider details** — compact supplementary card with popularity and attribution; not part of the sticky navigation.

### TV show composition

1. **Overview** — same identity, action, and synopsis model, with TV-specific core facts such as first-air date, episode length, rating, and genres, plus TV extended facts such as supplied season and episode counts, latest air date, and networks in the subordinate extended-facts block.
2. **Videos**.
3. **Where to watch**.
4. **Seasons and episodes** — horizontally scrollable season control, selected-season summary, and the complete structured episode list for the selected season. All usable episodes remain present.
5. **Cast and crew**.
6. **Similar titles**.
7. **Provider details**.

### Section navigation items

| Item label | Stable target identifier | Movie | TV show | Target start |
|---|---|---|---|---|
| Overview | `overview` | Yes | Yes | Start of the Overview section, including the hero, core facts, actions, synopsis, and subordinate extended facts |
| Videos | `videos` | When rendered | When rendered | Videos section heading |
| Where to watch | `where-to-watch` | When rendered | When rendered | Availability section heading |
| Seasons | `seasons` | No | When rendered | Seasons and episodes section heading |
| Cast | `cast` | When rendered | When rendered | Cast and crew section heading |
| Similar | `similar` | When rendered | When rendered | Similar titles section heading |
| Collection | `collection` | When rendered | No | Movie collection section heading |

- The Overview target always covers the hero and synopsis together. There is no separate Synopsis target or navigation item.
- Items are omitted when the corresponding section is not rendered. Labels may be shortened for the sticky bar but must remain unambiguous and localized.
- Provider details is supplementary and is not a navigation item by default.
- Navigation is hidden when fewer than two navigable sections exist.

### Presentation patterns

| Section | Pattern | Rationale |
|---|---|---|
| Overview (hero, core facts, synopsis) | Structured two-column desktop block with the synopsis in the same section; compact stack on mobile | Fast decision-making, clear hierarchy, and one coherent introductory destination |
| Videos | Featured area plus horizontal card carousel | Visual comparison without a modal or multiple players |
| Where to watch | Structured grouped blocks | Information-heavy, region-specific, not suited to a carousel |
| Seasons | Horizontally scrollable control strip | Compact selection without a dropdown |
| Episodes | Structured list with expandable synopsis | Chronological reading and exhaustive access |
| Cast | Horizontal portrait carousel | Visual browsing with bounded preview |
| Crew | Compact grouped list | Textual roles do not benefit from a carousel |
| Similar titles and collection | Horizontal poster carousel | Visual browsing and reduced vertical growth |
| Provider details | Compact supplementary card | Attribution and secondary data at the end |

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Understand a title immediately (Priority: P1)

A visitor opens a movie or TV show and immediately sees the artwork, content type, title, core facts, genres, available actions, and synopsis in one coherent Overview section. They do not need to scroll past secondary sections to understand what the title is or to save it.

**Why this priority**: This is the core decision surface. Navigation and browsing improvements cannot compensate for a weak overview.

**Independent Test**: Open a movie and a TV show at desktop and mobile widths and verify that the primary identity, core facts, actions, and synopsis are present in the Overview section, in a logical reading order, with no fabricated or duplicated information and no separate Synopsis navigation target.

**Acceptance Scenarios**:

1. **Given** a movie with complete metadata, **When** the visitor opens it on desktop, **Then** the poster, content type, title, date, runtime, rating, genres, and existing actions are visible together in the overview area without scrolling past secondary sections.
2. **Given** the same movie on a narrow viewport, **When** the page renders, **Then** the identity and actions appear before the artwork in reading order and the hero remains compact without clipping.
3. **Given** a TV show, **When** the overview renders, **Then** TV-appropriate facts are shown and movie-only facts are absent.
4. **Given** a title with sparse metadata, **When** the overview renders, **Then** missing facts are omitted and the remaining hierarchy stays intact, with no empty labels or placeholders.
5. **Given** a saved title, **When** the visitor uses the watchlist or favorites control, **Then** the existing pending, success, failure, and selected states remain available and the required device-storage notice remains visible in text.
6. **Given** a title with a long synopsis, **When** the visitor reads the Overview section, **Then** the synopsis appears inside that same section with its existing accessible disclosure, and the sticky navigation exposes only the Overview target for that introductory area.

---

### User Story 2 - Navigate a long detail page (Priority: P1)

A visitor can jump to the main sections of a long detail page and always knows which section they are reading. The page remains one continuous document; navigation never hides sections or behaves like tabs.

**Why this priority**: Sticky navigation is the primary remedy for excessive scrolling and lost orientation on long pages.

**Independent Test**: Open a long TV show page on desktop and mobile, use every navigation item, scroll through the page, and verify correct targets, active tracking, focus, offsets, reduced motion, and absence of hidden or duplicated content.

**Acceptance Scenarios**:

1. **Given** a loaded detail page with at least two navigable sections on desktop, **When** the visitor scrolls, **Then** the section navigation remains visible below the main header at rest and sticks to the top of the viewport after the header scrolls away.
2. **Given** the sticky navigation on mobile, **When** the visitor swipes it horizontally, **Then** all items remain reachable without a dropdown and each target is touch operable.
3. **Given** a navigation item, **When** the visitor activates it, **Then** the page scrolls to the correct section, the section heading is not obscured by the sticky bar, and focus moves to the section in a way that keeps the next keyboard action predictable.
4. **Given** the sticky navigation is rendered and the Overview item is present, **When** the visitor activates it, **Then** the page scrolls to the start of the Overview section and both the hero and synopsis are part of that single target; no separate Synopsis item exists.
5. **Given** the visitor scrolls through the page, **When** a new main section becomes current, **Then** exactly one navigation item is indicated as current in visible and assistive text, without announcing on every scroll frame.
6. **Given** a section with no usable content, **When** the page resolves, **Then** no navigation item exists for it and no empty target remains.
7. **Given** a section that failed to load, **When** the inline error is shown, **Then** its navigation item remains available and reaches the retry state.
8. **Given** a reduced-motion preference, **When** the visitor activates a navigation item, **Then** the scroll is instant or non-animated and the same target and focus behavior applies.
9. **Given** the browser back action after section navigation, **When** the visitor returns, **Then** they are not stepped through section history entries and the originating catalog or search context behavior is unchanged.

---

### User Story 3 - Browse and play videos in one place (Priority: P1)

A visitor can see which promotional videos exist, compare them visually, and play any of them in a featured area inside the Videos section without opening a modal, creating multiple players, or triggering third-party contact before an explicit choice.

**Why this priority**: Videos are already a supported capability and the current vertical list is one of the largest sources of page length and repetition.

**Independent Test**: Open titles with zero, one, and several videos; verify the featured area, carousel, initial six-video view and in-place expansion, selection, single-player rule, privacy gate, visible disclosure, accessible names, and failure states.

**Acceptance Scenarios**:

1. **Given** a title with eligible videos, **When** the Videos section renders, **Then** a featured area shows the highest-ranked video as selected but not playing, and a horizontal carousel lists up to the initial six videos with their type, supplied title, and available metadata.
2. **Given** more than six eligible videos, **When** the visitor uses the in-place reveal control, **Then** the additional videos appear in the same carousel without a new inventory request, and the section never renders an unbounded inventory.
3. **Given** a fresh page load with videos, **When** the section renders and the visitor scrolls, hovers, or focuses without activating a specific video, **Then** no player iframe and no third-party request to the video platform exist.
4. **Given** a video card, **When** the visitor inspects its accessible name, **Then** the name states that it plays that video and includes the provider-supplied title.
5. **Given** a video card, **When** the visitor activates it, **Then** the featured area replaces the previous selection with that video, at most one player exists, playback starts only from that activation, and the change is announced once.
6. **Given** a player is already loaded, **When** the visitor selects another video, **Then** the previous player is unloaded before the new one is created and no background audio continues.
7. **Given** a title with no eligible video, **When** the section renders, **Then** the labeled no-video state appears with no player frame, dead control, or promise of future content.
8. **Given** an unavailable, blocked, or too-narrow playback situation, **When** the visitor attempts playback, **Then** the existing localized explanation and authorized external option remain available and other videos remain usable.
9. **Given** the default selected video, **When** the visitor uses the featured area's play control, **Then** that video starts and no modal is opened.
10. **Given** any video card or play control, **When** the visitor inspects the surrounding content before activation, **Then** the platform disclosure, terms and privacy links, and playback-mode statement are visible adjacent to the carousel and its play actions.

---

### User Story 4 - Browse visual collections efficiently (Priority: P2)

A visitor can browse cast members, similar titles, and a movie collection horizontally without losing keyboard access, touch scrolling, or card readability.

**Why this priority**: Carousels materially reduce vertical growth, but only if they remain accessible and do not hide content.

**Independent Test**: Use carousels with mouse, keyboard, and touch at mobile and desktop widths; verify controls, snap behavior, focus, card content, single-row layout, and page-level overflow.

**Acceptance Scenarios**:

1. **Given** a cast carousel on desktop, **When** the visitor uses the previous and next controls, **Then** the carousel advances by a visible group, the controls have accessible names, and they disable or become inert at the ends.
2. **Given** a carousel on mobile, **When** the visitor swipes horizontally, **Then** the cards scroll naturally with optional snapping and no page-level horizontal scrolling.
3. **Given** keyboard-only use, **When** the visitor tabs into a carousel, **Then** every card is reachable in order, focus is visible, off-screen focused cards scroll into view, and focus is not trapped.
4. **Given** a related-title card, **When** the visitor activates it, **Then** the matching detail page opens exactly as it does today.
5. **Given** an empty or failed collection, **When** the page resolves, **Then** the corresponding section and its navigation item are omitted or replaced by the existing contained error state.
6. **Given** a visual collection at desktop width, **When** it renders, **Then** it occupies one horizontal row with overflow contained inside the carousel rather than expanding into multiple stacked grid rows.

---

### User Story 5 - Explore a TV show's structure (Priority: P2)

A visitor can choose a season and read the complete episode list without a tall, unbounded season chip block or an ambiguous layout.

**Why this priority**: TV structure is the main content difference between the two page types and a major scroll contributor.

**Independent Test**: Open shows with one season, many seasons, specials, and an empty season; verify the season strip, selected state, address behavior, complete episode list, and announcements.

**Acceptance Scenarios**:

1. **Given** a TV show with many seasons, **When** the page renders, **Then** the season control is a horizontally scrollable strip that does not wrap into many rows, while every season remains reachable by touch, keyboard, and pointer.
2. **Given** a season selection, **When** the visitor changes it, **Then** the existing address behavior, selected state, announcements, and episode refresh occur without losing the rest of the page.
3. **Given** a selected season, **When** the episode list renders, **Then** every usable episode is present in provider order with number, name, date, duration, rating, still, and expandable overview as available.
4. **Given** an episode with a long overview, **When** the visitor inspects the collapsed state, **Then** the same preview is presented visually and to assistive technology, the control exposes its collapsed state, and expanding reveals the complete text to both; collapsing hides it consistently again.
5. **Given** a movie, **When** the page renders, **Then** no season or episode section or navigation item appears.

---

### User Story 6 - Use compact controls with clear meaning (Priority: P2)

A visitor can recognize and operate compact icon-based controls for existing actions without guessing, and every control exposes its state to assistive technology.

**Why this priority**: Compact controls support the denser composition, but only with clear meaning and accessible behavior.

**Independent Test**: Inspect every new or changed icon control with pointer, keyboard, screen reader, and high zoom; verify labels, tooltips where used, states, target sizes, spacing, and disabled behavior.

**Acceptance Scenarios**:

1. **Given** a carousel control, **When** the visitor inspects it, **Then** it has an accessible name that states its direction and carousel, a visible focus state, a disabled state at the end, and a hit area of at least 44 by 44 CSS pixels.
2. **Given** a save or favorite action, **When** the visitor inspects it, **Then** its meaning is not conveyed by icon shape or color alone and its accessible name includes the title and collection.
3. **Given** an icon-only control with a tooltip on desktop, **When** the visitor hovers or focuses it, **Then** the tooltip appears and does not replace the control's accessible name.
4. **Given** any interactive target, **When** it is measured at mobile width, **Then** it meets the existing minimum of 24 by 24 CSS pixels and any primary or row action meets 44 by 44 CSS pixels, while the icon artwork may remain visually smaller.
5. **Given** adjacent controls, **When** the visitor uses touch, **Then** their hit areas do not overlap and accidental activation is avoided.
6. **Given** no share or search capability exists on the detail page, **When** the redesign renders, **Then** no share or search control is invented.

---

### User Story 7 - Use the redesigned page on any device or with assistive technology (Priority: P3)

A visitor on a phone, at 200 percent zoom, with a keyboard, with a screen reader, or in English or Spanish can use the page without overflow, clipping, keyboard traps, unlabeled controls, or untranslated text.

**Why this priority**: Accessibility and localization are constitutional requirements and determine whether the denser composition is usable at all.

**Independent Test**: Complete the full detail journey at 360, 768, 1024, and 1440 widths, at 200 percent zoom, with keyboard only, with a screen reader, and in both interface languages.

**Acceptance Scenarios**:

1. **Given** the supported viewports, **When** the redesigned page renders, **Then** there is no page-level horizontal scrolling and the only horizontal scrolling is inside deliberate carousel and season-strip regions.
2. **Given** 200 percent zoom or increased text spacing, **When** the page renders, **Then** the sticky bar, hero, cards, and controls remain readable and operable without clipping or overlap.
3. **Given** a screen reader, **When** the page loads and the visitor navigates, **Then** there is one primary heading, logical section headings, labeled landmarks, labeled carousels, and announced video and season changes without duplicate announcements.
4. **Given** the Spanish interface, **When** the redesigned page renders, **Then** all Walplay-owned navigation, labels, states, tooltips, and announcements are in Spanish and provider-supplied titles remain as supplied.
5. **Given** a reduced-motion preference, **When** the visitor scrolls or changes carousel content, **Then** non-essential motion is suppressed.

### Edge Cases

- A title has only the hero and synopsis: they form the single Overview section, the sticky navigation is hidden because fewer than two sections exist, and no empty target or placeholder is rendered.
- A title has no synopsis: the Overview section still exists, its navigation item still targets the hero, and no empty Synopsis heading or target is rendered.
- A non-Videos secondary section is still loading when the navigation appears: its item targets the section's labeled loading region, and the target remains stable when the section resolves. If the section then resolves empty, the item is removed without leaving a broken target. The Videos section is governed by its own capability rule and remains rendered when the capability is enabled.
- A non-Videos secondary section resolves empty after a navigation item has appeared: the item is removed and the active state moves to a remaining section without a broken target. The Videos section does not follow this rule while its capability is enabled.
- A secondary section fails while another succeeds: the failed section keeps its inline error and retry, and the other sections and navigation remain usable.
- The Videos capability is enabled but the inventory is loading, stale, empty, or fails: the labeled Videos section and its navigation item remain, with the applicable loading, no-video, stale, or inline error state.
- The Videos capability is disabled: no Videos section, navigation item, entry, or placeholder appears.
- A movie has no collection or no similar titles: the corresponding section and navigation item are absent.
- The availability capability is enabled but the active region has no offers or is unsupported: the Where to watch section remains rendered with its truthful localized state and its navigation item, and no offer is fabricated. When the availability capability is disabled, no Where to watch section or navigation item appears.
- A TV show has no seasons, only specials, or a season with no episodes: the existing truthful states apply, and the navigation reflects only rendered sections.
- A show has many seasons or long localized labels: the season strip scrolls horizontally without clipping, and the sticky bar does not truncate meanings.
- The selected season changes while the visitor is at the Seasons section: the page does not jump to another section, and the sticky active item stays on Seasons.
- A video is selected while another is loading: only the newest selection survives, the previous player is unloaded, and at most one iframe exists.
- A video player is unavailable, blocked, or narrower than the supported minimum: the existing external-only or unavailable state appears; the carousel remains usable.
- A video has no language, publication date, official flag, or external URL: the corresponding metadata or action is omitted, never invented.
- More than six eligible videos exist: the initial view remains bounded and the in-place reveal adds the remaining eligible videos to the same carousel without another request.
- A video card is activated while the disclosure is below the featured area: the disclosure remains adjacent to the carousel and its play actions so the activation is still preceded by the third-party notice.
- The Overview trailer entry is activated: the Videos section is reached and receives focus, consistent with feature 008 FR-004, and no history entry or address change is created.
- An episode overview is collapsed: the control reports the collapsed state, the visual preview and assistive presentation match, and the full text is revealed only when the visitor expands it.
- An episode overview is expanded: the full text is available to sighted and assistive users, and collapsing hides it consistently again.
- An image fails to load: reserved dimensions and the existing fallback prevent layout shift, and no broken image appears.
- The visitor changes language while a video is playing: Walplay-owned text updates without restarting or interrupting playback; the video inventory is not re-fetched.
- The visitor changes language while at a section: the sticky active item and scroll position remain valid.
- The browser back action follows a section navigation: no section history entry exists, so the previous page context is restored.
- A direct detail address is opened: the sticky navigation still derives from the resolved sections and does not depend on prior navigation.
- The page is in a stale, error, or not-found state: no sticky section navigation is shown when there are no navigable sections, and the existing recovery behavior is preserved.
- A carousel is focused at a narrow width where arrow controls are hidden: tabbing to an off-screen card scrolls it into view without trapping focus.
- A card title is very long, non-Latin, or localized into longer Spanish text: the card remains readable through wrapping or a non-truncating reveal, and controls remain reachable.
- The available width cannot fit a compliant player: the existing width rule applies and no undersized player is rendered.

## Requirements *(mandatory)*

### Information hierarchy and composition

- **FR-001**: The detail page MUST keep one continuous document with exactly one primary heading, the existing route identity, and the existing return behavior.
- **FR-002**: The Overview section MUST be one introductory section containing the primary area (artwork, content type, title, optional original title, core facts, genres, and existing actions), the synopsis, and the subordinate extended-facts block. It MUST precede secondary sections. Whenever the sticky section navigation is rendered, it MUST be the target of the single Overview navigation item.
- **FR-003**: Core facts MUST include the available date or year, runtime or episode length, TMDB rating with vote count, and genres. Missing values MUST be omitted under feature 004, with no empty labels or placeholders.
- **FR-004**: Extended facts, including status, TV season and episode counts, latest air date, networks, popularity, provider notes, and attribution, MUST remain available but MUST be visually subordinate to the primary area.
- **FR-005**: The hero MUST use the existing title-authorized poster and backdrop, with the existing fallbacks and reserved dimensions. It MUST NOT fetch new artwork.
- **FR-006**: On wide viewports, the primary area MUST use a balanced two-column composition with artwork beside the identity and actions. On narrow viewports, the same content MUST stack in reading order with identity before artwork.
- **FR-007**: The synopsis MUST remain inside the Overview section after the primary area, retain the existing provider-language fallback and omission rules, and retain an accessible expand/collapse control when the text exceeds the calibrated preview. The Overview navigation item MUST target the section as a whole; no separate Synopsis target or navigation item is permitted. The synopsis disclosure MUST expose consistent visual and assistive states under FR-103.
- **FR-008**: Section order MUST start with the complete Overview section, follow with the type-specific sections in the proposed composition, and end with supplementary provider details. Sections that have no usable content MUST be omitted under feature 004, except for capability-gated surfaces whose rendered state is itself the required information: (a) when the existing video capability is enabled, the Videos section MUST remain rendered with its applicable loading, no-video, stale, or error state even when no eligible video is available, and its navigation item MUST follow the rendered section; when the video capability is disabled, the Videos section, navigation item, entry point, and placeholder MUST be absent; and (b) when the availability capability is enabled, the Where to watch section MUST remain rendered with its own truthful availability state, including an unsupported region or a region with no offers, which is usable content rather than an empty section; when the availability capability is disabled, the section and its navigation item MUST be absent. All other sections continue to follow feature 004's omission rules, and provider details MUST remain last.
- **FR-009**: The redesign MUST NOT remove, merge away, or duplicate any information currently required by feature 004. Relocation and progressive disclosure are permitted.
- **FR-010**: The redesign MUST NOT introduce a new data field, business rule, recommendation, or capability. It presents existing data only.
- **FR-011**: The page MUST reserve space for the primary composition and navigation so that loading and the loaded state do not produce avoidable layout shift.
- **FR-012**: The existing stale, cached, core error, not-found, and inline section error states MUST remain visually and semantically distinct in the new composition.
- **FR-013**: The existing return action MUST remain available in every detail state, including loading, error, and not-found.
- **FR-014**: The existing rating source attribution MUST remain visible with every displayed rating. Related-title cards MUST continue to omit ratings or carry the required attribution.
- **FR-015**: The existing TMDB attribution and provider note MUST remain visible without interaction, in the supplementary provider area.
- **FR-016**: The page MUST NOT claim ownership, completeness, or permanent accuracy of provider data, and MUST NOT present popularity as a rating or recommendation.
- **FR-017**: All new section labels, navigation labels, control names, and accessibility text MUST come from the existing localization resources.
- **FR-018**: The redesign MUST reuse existing shared components and tokens where they satisfy the requirement, and MUST NOT introduce a parallel design language.

### Sticky section navigation

- **FR-019**: A secondary in-page navigation MUST be present for loaded detail pages with at least two navigable sections.
- **FR-020**: The navigation MUST include only sections that are actually rendered. It MUST omit sections that resolve empty under feature 004, except that the capability-gated Videos and Where to watch sections remain rendered with their navigation items whenever their capabilities are enabled, including the Videos loading, no-video, stale, and error states and the availability truthful unsupported-region or no-offer state. It MUST include sections that show an inline loading, stale, or error state.
- **FR-021**: The navigation MUST be a labeled navigation landmark and MUST NOT be presented as a tab interface that replaces or hides content.
- **FR-022**: On wide viewports, the navigation MUST sit below the main application header at rest and remain visible while the page scrolls.
- **FR-023**: On narrow viewports, the navigation MUST remain sticky and MUST be horizontally scrollable. It MUST NOT become a dropdown, menu, or modal.
- **FR-024**: Every navigation item MUST have a compact, unambiguous localized label with an accessible name and an interactive hit area of at least 44 by 44 CSS pixels, even if the visible content is smaller.
- **FR-025**: Activating an item MUST scroll to the corresponding stable section target and its heading, MUST NOT add a browser history entry or change the detail address, and MUST NOT toggle section visibility. The Overview target MUST include the hero and synopsis.
- **FR-026**: The section heading or target MUST NOT be obscured by the sticky navigation. The scroll offset MUST account for the actual rendered navigation height at the current viewport and zoom for every stable section target.
- **FR-027**: After activation, focus MUST move to the section target or its heading in a way that preserves a logical next keyboard position and does not scroll the page away from the target.
- **FR-028**: The navigation MUST indicate exactly one current section while scrolling. The indicator MUST be conveyed in text or accessible state, not by color or position alone.
- **FR-029**: Active-section tracking MUST update without a visible jitter, without announcing every scroll frame, and without leaving a stale active item when the page reaches the end.
- **FR-030**: Navigation MUST respect `prefers-reduced-motion`; smooth scrolling MUST fall back to an immediate or non-animated change.
- **FR-031**: The navigation MUST remain hidden for titles with fewer than two navigable sections and for detail states with no rendered sections.
- **FR-032**: The navigation MUST not interfere with the existing skip link, main landmark, primary navigation, season address behavior, or browser back and forward behavior.
- **FR-033**: The navigation MUST remain usable at 200 percent zoom, with long Spanish labels, and when the sticky bar's height changes because labels wrap or text is enlarged.
- **FR-034**: A navigation item for a failed section MUST reach that section's inline error and retry without retrying unrelated sections.

### Horizontal carousels

- **FR-035**: Horizontal carousels MUST be limited to videos, cast, similar titles, and movie collection. Synopsis, facts, availability, crew, seasons, and episodes MUST NOT become carousels.
- **FR-036**: Each carousel MUST be a labeled region containing a semantic list of cards. The label MUST identify the content and the horizontal browsing behavior.
- **FR-037**: On wide viewports, each carousel MUST show multiple cards appropriate to the available width, MUST occupy one horizontal row, and MUST provide previous and next controls when more items exist than are visible. A visual collection MUST NOT expand into multiple stacked grid rows.
- **FR-038**: On narrow viewports, carousels MUST support natural touch scrolling and MUST NOT require arrow controls. Scroll snapping MAY be used when it improves browsing.
- **FR-039**: Carousel arrow controls MUST use simple icons with accessible names that identify the carousel and direction, visible focus states, disabled or inert states at the ends, and an interactive hit area of at least 44 by 44 CSS pixels. The icon artwork may remain visually smaller than the hit area.
- **FR-040**: Carousel cards MUST remain fully readable and operable. Important metadata and actions MUST NOT be hidden behind hover, truncation, or animation.
- **FR-041**: Every card MUST be keyboard reachable in logical order, off-screen focused cards MUST scroll into view, and focus MUST NOT be trapped inside the carousel.
- **FR-042**: Carousel scrolling MUST be contained inside the carousel. The page itself MUST NOT gain horizontal scrolling at supported widths.
- **FR-043**: Carousel layout MUST reserve card dimensions to prevent layout shift and MUST avoid oversized cards or excessive whitespace.
- **FR-044**: Carousel state and controls MUST remain usable when a card image fails, when a title is very long, and when the interface language is Spanish.
- **FR-045**: The season control MAY use the same contained horizontal scrolling treatment but MUST remain a selection control, not a content carousel. Every season control MUST meet the target-size standard in FR-104, and adjacent controls MUST NOT overlap or create accidental activation.

### Videos and featured player

- **FR-046**: The Videos section MUST appear only when the existing video capability is enabled, and its presence and states MUST follow feature 008. When the capability is enabled, the section MUST remain rendered for its loading, no-video, stale, or error state even when no eligible video is available, and its navigation item MUST follow the rendered section. When the capability is disabled, no Videos section, navigation item, entry point, or placeholder may appear.
- **FR-047**: The Videos section MUST contain a featured video area that shows a pre-activation cover and becomes the single player only after explicit activation, plus a horizontal carousel of eligible videos. It MUST NOT render a player frame or open a modal before activation.
- **FR-048**: The featured area MUST default to the highest-ranked eligible video selected but not playing, using the existing ranking and selection rules.
- **FR-049**: Selecting a specific video card MUST be treated as an explicit activation, MUST update the featured area, and MUST start playback when embedded playback is available under feature 008; otherwise the existing external-only state applies. Playback MUST NOT start from page load, default selection, hover, focus, scroll, or an interface-language change.
- **FR-050**: At most one player iframe MUST exist at a time. Replacing or leaving a video MUST unload the previous player before another is created.
- **FR-051**: No player iframe, platform request, platform image, cookie, or platform storage write MAY occur before an explicit activation of a specific video.
- **FR-052**: The existing third-party disclosure, terms and privacy links, and playback-mode statement MUST remain visible adjacent to the video carousel and its play actions, so every explicit activation is preceded by the disclosure. The featured area MUST also keep the disclosure and authorized external option visible before activation. A single shared disclosure satisfies both placements when it is positioned adjacent to both the featured area and the carousel; otherwise the disclosure MUST appear with each activation area.
- **FR-053**: The player MUST remain responsive, use the existing privacy-enhanced embed host and referrer policy, expose an accessible title containing the video title and platform, and preserve platform controls without overlays.
- **FR-054**: Video cards MUST use static, Walplay-owned treatments based on the title's authorized artwork or the existing title-and-type fallback when artwork is unavailable. They MUST NOT load platform-hosted thumbnails and MUST NOT animate or autoplay previews.
- **FR-055**: Video cards MUST display the localized type and the provider-supplied title. Each card's accessible name MUST state that it plays that video and include the video title, satisfying feature 008 FR-024. Cards MUST display official status, language, publication date, platform, and playback mode only when those values are available and permitted by feature 008.
- **FR-056**: Video cards MUST expose selected and playing states in text or accessible state, not by color alone.
- **FR-057**: The carousel MUST present a bounded initial view of at most six eligible videos and MUST provide an in-place control that reveals additional eligible videos already returned by the same inventory, preserving feature 008 FR-020. Expansion MUST NOT issue a new request and MUST NOT render an unbounded inventory. The carousel MUST preserve the existing deterministic order and MUST announce inventory load, expansion, selection, playback start, failure, and no-video states once.
- **FR-058**: Rapid video changes MUST keep only the newest selection and MUST NOT let a late response or late load restore an older video.
- **FR-059**: The no-video, inventory-error, stale, unavailable, and width-too-small states MUST remain distinct and usable inside the new composition.
- **FR-060**: The video entry action MUST target the stable `videos` section, MUST retain a visible localized label under feature 004 FR-061, and MUST appear only when feature 008 reports at least one eligible video. Activating the entry MUST reach the Videos section and move focus to it, preserving feature 008 FR-004. The Videos navigation item follows section presence, not entry visibility.
- **FR-061**: Changing the interface language MUST NOT interrupt active playback or discard the inventory, and MUST localize only Walplay-owned labels.
- **FR-062**: No new video provider, API, field, thumbnail source, autoplay parameter, overlay, or modal MAY be introduced.

### Movies and TV shows

- **FR-063**: Movies MUST present movie-relevant facts and composition: release date, runtime, genres, rating, videos, availability, cast and crew, similar titles, and collection when available.
- **FR-064**: TV shows MUST present show-relevant facts and composition: first-air date, episode length, genres, rating, provided season and episode counts, videos, availability, seasons and episodes, cast and crew, and similar titles.
- **FR-065**: TV shows MUST include a horizontally scrollable season control and a complete structured episode list for the selected season.
- **FR-066**: Movies MUST NOT show seasons or episodes. TV shows MUST NOT show movie-only collection membership unless a future product decision adds it.
- **FR-067**: The TV season control MUST preserve the existing single-select behavior, specials labeling, address reflection, history replacement, selected state, and announcements.
- **FR-068**: Episodes MUST remain a chronological, structured list where every usable episode is present. An episode overview longer than the calibrated preview MAY be collapsed behind an accessible disclosure. The collapsed state MUST report its state accurately, MUST expose the same preview visually and to assistive technology, and MUST NOT expose the visually hidden remainder as if it were visible. The disclosure MUST have a localized accessible name, a visible focus state, keyboard operation, and a state change announced once. When expanded, the complete overview MUST be available to sighted and assistive users. Collapsing MUST hide the remainder consistently again. Every episode overview MUST remain reachable without pointer interaction, satisfying feature 004 FR-038 as clarified by FR-103.
- **FR-069**: The TV composition MUST keep the selected season, episodes, and sticky navigation state stable when the season changes.
- **FR-070**: Shared components MUST be reused across both types where the content is the same, while composition differences required by the content MUST be allowed.

### Icons and interaction design

- **FR-071**: The redesign MUST use the project's existing inline SVG convention and design tokens. It MUST NOT add an icon dependency.
- **FR-072**: Icons MUST use a consistent family, size, stroke weight, and `currentColor`, and MUST be hidden from assistive technology when the adjacent control already has an accessible name.
- **FR-073**: Icon-only controls MUST be limited to non-capability controls with clear, conventional meaning, such as carousel previous and next, expand and collapse, and player play controls. Capability entry points, including availability, personal lists, and the trailer entry, MUST retain visible localized labels under feature 004 FR-061. Ambiguous save or favorite actions MUST retain visible text or another unambiguous visible label.
- **FR-074**: Every icon-only control MUST have a localized accessible name, a visible focus state, hover, active, selected, and disabled states as applicable, and an interactive hit area that meets FR-104. The icon artwork MAY remain visually compact; the hit area MUST NOT be reduced to the artwork size.
- **FR-075**: Desktop tooltips MAY be used when they improve clarity, but a tooltip MUST NOT be the only accessible name, MUST appear on focus as well as hover when implemented, and MUST NOT obscure adjacent content.
- **FR-076**: Icons MUST NOT be the sole carrier of state, category, availability, or validation meaning.
- **FR-077**: The redesign MUST NOT introduce share, search, download, or other actions that do not already exist on the detail page.
- **FR-078**: Existing actions MUST preserve their current labels, accessible names, pending and failure feedback, and saved-state behavior, except for the compact visual treatment permitted here.

### Responsive design

- **FR-079**: The page MUST use the existing breakpoints and tokens; it MUST NOT introduce a parallel responsive scale or arbitrary pixel values for layout.
- **FR-080**: On wide viewports, the page MUST use the available content width for a balanced hero, multiple visible carousel cards, and clearly separated navigation and controls.
- **FR-081**: On narrow viewports, the hero MUST remain compact, the navigation MUST scroll horizontally, carousels MUST support touch, and controls MUST remain reachable without hover.
- **FR-082**: The page MUST NOT introduce page-level horizontal overflow, clipped text, overlapping controls, or unintended scroll traps at 360, 768, 1024, and 1440 CSS pixels.
- **FR-083**: The page MUST remain usable at 200 percent browser zoom and with increased text spacing.
- **FR-084**: Long localized labels, long provider titles, and non-Latin scripts MUST remain readable through wrapping or a non-truncating reveal, with full text available to assistive technology.
- **FR-085**: Images and players MUST reserve their dimensions to avoid layout shift and MUST use the existing failure fallbacks.

### Accessibility and localization

- **FR-086**: The page MUST retain one primary heading, a logical heading hierarchy, semantic landmarks, and list semantics for navigation, carousels, cast, crew, seasons, episodes, and related titles.
- **FR-087**: Every interactive control MUST be keyboard operable in a logical order, with a visible focus indicator and no keyboard trap.
- **FR-088**: The sticky navigation MUST expose its current section through `aria-current` or an equivalent accessible state and MUST announce only meaningful navigation or state changes.
- **FR-089**: Carousel regions and controls MUST have localized accessible names, cards MUST have meaningful accessible names, and selection state MUST be exposed without relying on color.
- **FR-090**: Video selection, playback readiness, unavailability, season changes, retries, and loaded sections MUST be announced once through the existing live-region patterns, without duplicate or stale announcements.
- **FR-091**: Essential text, controls, and focus indicators MUST meet WCAG 2.2 AA contrast requirements and the target-size standard in FR-104 in both the Overview section and the denser sections.
- **FR-092**: All Walplay-owned copy, navigation labels, carousel controls, tooltips, states, and announcements MUST be available in English and Spanish, with English fallback and no raw translation keys.
- **FR-093**: Dates, durations, counts, ratings, and popularity MUST continue to use locale-aware formatting and tabular numerals where alignment matters.
- **FR-094**: The design MUST respect `prefers-reduced-motion` for smooth scrolling, carousel movement, and any state transition.

### Existing behavior and integrations

- **FR-095**: Direct detail addresses, reloads, catalog and search return behavior, and season addresses MUST continue to work exactly as today.
- **FR-096**: Watchlist, favorites, availability, videos, seasons and episodes, related titles, provider metadata, stale data, errors, not-found states, and retries MUST continue to work after the composition change.
- **FR-097**: Data models, backend endpoints, provider adapters, caching, streaming-availability logic, recommendation logic, and persistence MUST NOT change.
- **FR-098**: No new business feature, authentication, account capability, external provider, data source, or unrelated page change MAY be introduced.
- **FR-099**: Walfolio, Walday, and the Walfolio project detail page MUST NOT be changed by this feature.
- **FR-100**: A genuine limitation that prevents a requirement MUST be documented and reviewed rather than worked around by changing scope silently.

### Cross-cutting consistency and preserved contracts

- **FR-101**: The Overview section MUST have exactly one stable target identifier and one navigation item covering the hero, core facts, actions, and synopsis. A separate Synopsis section, target, heading, or navigation item MUST NOT be introduced.
- **FR-102**: The stable section target identifiers MUST be `overview`, `videos`, `where-to-watch`, `seasons`, `cast`, `similar`, and `collection`. Each rendered section, its navigation item, and its scroll target MUST use the same corresponding identifier. Targets for sections that are not rendered MUST NOT exist.
- **FR-103**: All expandable text disclosures, including the synopsis and episode overviews, MUST use a consistent accessible disclosure pattern: the control exposes its expanded or collapsed state, operates by keyboard, has a localized accessible name and visible focus, and announces state changes once. The visual and assistive presentations MUST match in both states. The full text MUST be available to sighted and assistive users when expanded. This clarifies feature 004 FR-016 and FR-038 without removing access to the full text.
- **FR-104**: Interactive targets MUST meet the existing constitution standard and the WCAG 2.2 AA target-size requirements: at least 24 by 24 CSS pixels for every interactive target, and at least 44 by 44 CSS pixels for primary controls and row actions. Carousel arrows, sticky-navigation items, season controls, save and favorite controls, and video play controls are primary or row actions and MUST provide a 44 by 44 CSS pixel hit area. Icon artwork MAY remain visually smaller than the hit area. Adjacent targets MUST NOT overlap hit areas and MUST be spaced to avoid accidental activation. Enlarging the hit area MUST NOT remove, clip, or obscure the visible focus indicator. The WCAG 2.2 inline-text-link exception MUST NOT be used to reduce a standalone control below these sizes.
- **FR-105**: Feature 008 FR-020, FR-024, FR-078, FR-085, and FR-106 MUST remain in force. The video carousel MUST preserve the initial maximum of six videos and in-place expansion without a new request, the per-video accessible activation name and states, the section heading and list semantics, the supported viewport and zoom behavior, and the third-party disclosure adjacent to the list and play actions.
- **FR-106**: Feature 004 FR-013, FR-016, FR-061, FR-065, and FR-066 MUST remain in force. Artwork placement and reading order, synopsis disclosure, visible capability-entry labels, and the ownership of trailer entry, playback, and external fallback by feature 008 MUST NOT be weakened.

### Key Entities

- **Detail Composition**: The ordered set of sections actually rendered for one title and content type, including presence, absence, loading, stale, and error state, and each section's stable target identifier. It drives the section navigation and the page hierarchy.
- **Section Navigation State**: The current section, available items, stable target identifiers, sticky visibility, focus target, and offset needed to keep headings clear of the sticky bar. It holds no persistent user preference.
- **Carousel**: A labeled horizontal browsing region for one independent visual collection, occupying one row, with visible card count, controls, scroll bounds, and keyboard behavior.
- **Video Card**: The visual representation of one eligible promotional video using title-authorized artwork, with type, title, available metadata, an accessible activation name, selection and playing state, and explicit activation. It carries no thumbnail URL from the video platform.
- **Featured Video Area**: The single in-page area that shows the selected video, the disclosure adjacent to the carousel and play actions, its player or external-only state, and its authorized external option.
- **Primary Overview**: The complete introductory Overview section containing the hero composition of artwork, identity, core facts, genres, existing actions, and synopsis.
- **Expandable Text Disclosure**: A keyboard-operable control for synopsis or episode overview text whose expanded or collapsed state is exposed accurately and whose visible and assistive presentation match in both states.
- **Icon Control**: A compact control using an inline SVG icon, with an accessible name, visible states, a hit area meeting FR-104, and an optional tooltip.
- **Responsive Composition**: The desktop, narrow, and zoomed arrangements of the same content, including which controls are visible and which regions scroll horizontally.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: In 100 percent of sampled movies and TV shows at 1440 and 1024 pixel widths, the title, content type, available core facts, genres, and primary actions are visible in the overview area without scrolling past a secondary section.
- **SC-002**: The redesigned page MUST reduce the vertical distance from the top of the page to the Similar section heading compared with the current implementation baseline. The target is a reduction of at least one viewport height (900 CSS pixels), provided all readability, accessibility, content-preservation, and design-system guardrails are satisfied. If the target cannot be reached without violating a guardrail, the largest compliant reduction MUST be recorded and reviewed. A positive reduction with all guardrails satisfied is sufficient for acceptance.
- **SC-003**: In 100 percent of tested pages with at least two navigable sections, the sticky navigation is visible at rest and after scrolling, and exactly one item is current at every tested scroll position.
- **SC-004**: In 100 percent of navigation activations, the correct section is reached, its heading is not obscured, focus is usable, and no browser history entry or address change is created.
- **SC-005**: In 100 percent of tested carousels, mouse, keyboard, and touch interaction work, all cards are reachable, controls have accessible names, each visual collection occupies one horizontal row, and only the carousel region scrolls horizontally.
- **SC-006**: In 100 percent of tested video pages, zero player iframes, zero video-platform requests, and zero platform-hosted images exist before explicit activation; exactly one iframe exists after activation; and the third-party disclosure is visible adjacent to the carousel and its play actions before any activation.
- **SC-007**: In 100 percent of tested video selections, the featured area updates without a modal, the previous player is unloaded, and no autoplay occurs from page load, scrolling, hover, focus, default selection, or language change.
- **SC-008**: In 100 percent of sampled titles, the movie and TV compositions show their respective facts and sections, and neither type shows content that belongs only to the other.
- **SC-009**: Every new or changed icon-only control has a localized accessible name, a visible focus state, the required interaction states, and an interactive hit area of at least 44 by 44 CSS pixels where it is a primary or row action, with zero critical or serious automated accessibility violations on the detail journey.
- **SC-010**: At 360, 768, 1024, and 1440 pixels and at 200 percent zoom, the page has no horizontal overflow outside deliberate carousel and season-strip regions, and no essential text or control is clipped or overlapped.
- **SC-011**: English and Spanish checks find complete Walplay-owned copy for every new label, state, tooltip, and announcement, with zero raw translation keys and provider titles unchanged.
- **SC-012**: The existing detail test suite, type checking, linting, and axe checks pass after the redesign, and no existing required behavior regresses.
- **SC-013**: A scope audit finds no new dependency, endpoint, provider, data field, persistence mechanism, business capability, or unrelated page change.
- **SC-014**: A scope audit finds no platform thumbnail request, multiple simultaneous players, overlay on the player, autoplay, or modal playback.
- **SC-015**: In 100 percent of empty-section tests, no section, heading, navigation item, or empty target is rendered for content that does not exist; failed sections remain reachable and recoverable. This criterion does not override the explicit capability-gated exceptions: when the video capability is enabled, the Videos section and its navigation item remain rendered with their loading, no-video, stale, or error state even when no eligible video exists; when the video capability is disabled, no Videos section, navigation item, entry point, or placeholder is rendered. Likewise, when the availability capability is enabled, its truthful unsupported-region or no-offer state is usable content and remains rendered with its navigation item; when the availability capability is disabled, the Where to watch section and item are absent.
- **SC-016**: Reduced-motion checks confirm that smooth scrolling, carousel movement, and decorative transitions are suppressed without losing information or state.
- **SC-017**: In 100 percent of successfully resolved movie and TV detail pages, the Overview section contains both the hero and the synopsis, and exactly one Overview target exists. Whenever the sticky navigation is rendered, it contains exactly one Overview item and no separate Synopsis item or target. Activating Overview reaches the start of the combined section without obscuring its heading.
- **SC-018**: In 100 percent of tested collapsed and expanded episode overviews and synopses, the visible and assistive presentations match, the disclosure state is reported accurately, the full text is available when expanded, the collapse is consistent, and the control is keyboard operable.
- **SC-019**: A feature 008 compatibility audit finds the six-video initial view and in-place expansion, per-video accessible activation naming and state, list semantics, viewport and zoom behavior, adjacent disclosure, `youtube-nocookie.com` embed behavior, explicit activation, one-player-at-a-time behavior, and no pre-activation third-party contact all intact, with no new video metadata field or thumbnail endpoint.

## Assumptions

- Feature 004 remains the source of truth for metadata, identity, omission, ratings, seasons, credits, related titles, states, and the provider boundary. This feature changes presentation only and supersedes only FR-012's fixed section order.
- Feature 008 remains the source of truth for video inventory, ranking, privacy, activation, playback, external destinations, and failure behavior. This feature changes video arrangement only and supersedes none of its clauses.
- The requested redesign is a new specification and the single supersession above was approved by reviewers on 2026-12-06, with all other reviewed clauses preserved or clarified.
- The Overview section is the complete introductory area. It contains the hero, core facts, genres, actions, and synopsis. Whenever the sticky navigation is rendered, it has one Overview item; no separate Synopsis item is introduced.
- The page-height comparison for SC-002 uses the standardized TV fixture, viewport, zoom, locale, and measurement method defined in Testing Expectations. Content, capability flags, and data must be equivalent between baseline and redesign; typography, spacing, contrast, and card readability must remain at design-system values.
- The sticky navigation sits below the shared header at rest; the shared header is not made sticky. The navigation sticks to the viewport top after the header scrolls away.
- Per-video thumbnails are not available and are not added. Video cards use title-authorized artwork and Walplay-owned treatments. A future decision may add per-video artwork through the provider boundary without changing this feature's privacy rules.
- The Videos section is capability-gated. A disabled video capability removes the section, navigation item, entry point, and placeholder. An enabled video capability keeps the section and its navigation item rendered with the applicable loading, no-video, stale, or error state, even when no eligible video exists. The entry point still appears only when at least one eligible video is reported.
- The existing shared shell content width is retained. A wider detail container would affect shared layout and is not assumed.
- The existing inline SVG convention is sufficient and no icon library is added. Tooltips, if used, are implemented with existing primitives or a small shared component, not a new dependency.
- The existing breakpoints, tokens, focus treatment, motion rules, and translation system are used. No arbitrary pixel values are prescribed for layout.
- The existing target-size standard is used: 24 by 24 CSS pixels minimum for interactive targets, and 44 by 44 CSS pixels for primary controls and row actions. The 24/44 values are accessibility requirements, not layout styling values.
- The season control may scroll horizontally, but it remains a selection control and not a content carousel.
- The current test stack (Vitest, Testing Library, vitest-axe, jsdom) is the automated baseline. Layout overflow and real touch behavior require manual or future browser-based verification; no new test dependency is assumed in this feature.
- The detail page is a single continuous page. Section navigation is in-page navigation, not tabs, routes, or a wizard.
- Existing data can be sparse. Empty sections, failed sections, stale data, and missing imagery remain normal supported states.
- Standard web performance expectations apply: avoid layout shift, unnecessary requests, multiple players, and unnecessary JavaScript. No numeric latency target is introduced.
- All provider and platform legal, attribution, privacy, and authorization decisions from features 004 and 008 remain in force and gate release.

## Dependencies, Limitations, Discrepancies, and Open Questions

### Dependencies

- Feature 004 detail identity, metadata, omission, ratings, seasons, credits, related titles, states, and provider boundary.
- Feature 008 video inventory, ranking, privacy, click-to-load, privacy-enhanced player, external destinations, and failure states.
- Feature 006 availability data, region selection, attribution, and disclaimers.
- Feature 007 saved-list collections, controls, notices, and persistence.
- The shared design tokens, typography, spacing, focus treatment, reduced-motion rule, and English and Spanish resources.
- The existing inline SVG convention and shared UI primitives.
- The existing Vitest, Testing Library, and vitest-axe setup.

### Limitations recorded, not worked around

1. **No per-video images.** The data model has no thumbnail or frame field, and pre-activation platform imagery is forbidden. The redesign uses title artwork and Walplay-owned treatments. True per-video thumbnails require a provider-boundary change and a privacy decision, which are out of scope.
2. **The main header is not sticky.** The secondary navigation can stick to the viewport top after the header scrolls away. It sits below the header at rest. Changing the shared header is not part of this feature.
3. **The shared content width is capped.** The application shell caps content at 64 rem. The redesign uses that width effectively but does not widen it. Widening would affect other pages and is a separate decision.
4. **No icon library.** The project uses inline SVG only. The redesign follows that convention and does not add a dependency.
5. **No share or search actions exist on the detail page.** They are not added.
6. **No real-browser visual test suite.** jsdom cannot prove overflow, sticky offsets, or touch behavior. These require manual checks now and possibly a future browser-test decision.
7. **Horizontal contained scrolling is an explicit exception.** The constitution prohibits page-level horizontal scrolling except inside a deliberately contained region recorded as an explicit exception. Carousels and the season strip are that contained exception; the page itself must never scroll horizontally. The exception is recorded in `docs/adr/0008-contained-horizontal-scrolling-detail-carousels.md`, including its scope and remediation intent.
8. **Only one clause is superseded.** Feature 004 FR-012's fixed section order is replaced. Feature 004 FR-013, FR-016, FR-061, FR-065, and FR-066 and feature 008 FR-020, FR-024, FR-078, FR-085, and FR-106 remain in force. The carousel is a presentation change inside feature 008's rules, not a replacement of them.
9. **The SC-002 baseline is not precomputed.** The representative fixture, current baseline measurement, and redesigned measurement must be produced with equivalent content before the criterion can be evaluated. The specification defines the protocol but does not ship a fixture or measurement artifact.
10. **The target-size standard is inherited.** The 24 by 24 and 44 by 44 requirements come from the constitution. No new design token or dependency is introduced for them.

### Review decisions (approved 2026-12-06)

All previously open review questions were approved on 2026-12-06. No implementation was started when this approval was recorded.

- **Approved — single supersession.** Feature 004 FR-012's fixed section order is superseded; all other reviewed 004 and 008 clauses are preserved or clarified as recorded above.
- **Approved — disclosure clarification.** Feature 004 FR-016 and FR-038 are clarified: the full text is reachable through the operable disclosure, is present when expanded, and is not exposed as if visible while the control reports a collapsed state.
- **Approved — contained horizontal scrolling.** Carousels and the season strip are the recorded constitutional exception, documented in `docs/adr/0008-contained-horizontal-scrolling-detail-carousels.md`.
- **Approved — SC-002 protocol.** The standardized TV fixture and real-browser scroll-distance measurement protocol in Testing Expectations are accepted; a positive compliant reduction is sufficient for acceptance.
- **Approved — title-artwork video cards.** Video cards use the title's authorized artwork and Walplay-owned treatments; per-video thumbnails remain out of scope.
- **Approved — provider details placement.** Provider details remain supplementary at the end and are not a navigation item.
- **Approved — content width.** The shared `max-w-5xl` content cap is retained for this feature; widening the shared container is out of scope.
- **Approved — non-sticky shared header.** The shared header remains non-sticky; the section navigation sits below it at rest and sticks after the header scrolls away.
- **Approved — section labels.** The combined cast-and-crew destination keeps the `Cast` label with a `Crew` `h3` grouping, as defined in the composition contract.

Any future change to these decisions requires an explicit specification revision or a new ADR.

## Testing Expectations

This section identifies expected coverage. No tests are modified during Specify.

### Existing automated coverage to preserve and extend

- `frontend/src/pages/title-detail/ui/TitleDetailPage.a11y.test.tsx` and `TitleDetailPage.surfaces.a11y.test.tsx`: axe and semantic checks for movie, TV, and section states.
- `frontend/src/pages/title-detail/ui/TitleDetailPage.keyboard.test.tsx`: single heading, tab order, overview expand/collapse state consistency, season focus and announcements, return focus, busy states, and isolated retry.
- `frontend/src/pages/title-detail/ui/TitleDetailPage.responsive.test.tsx`: identity-before-artwork reading order and narrow/desktop layout contracts.
- `frontend/src/pages/title-detail/ui/TitleDetailPage.direct.test.tsx`, `fromCard.test.tsx`, and `fromSearch.test.tsx`: direct resolution and return behavior.
- `frontend/src/pages/title-detail/ui/TitleDetailPage.states.test.tsx`: stale, error, and not-found distinction and navigation preservation.
- `frontend/src/pages/title-detail/ui/TitleDetailPage.season.test.tsx`: season selection, address, fallback, and announcements.
- `frontend/src/pages/title-detail/ui/TitleDetailPage.related.test.tsx` and `TitleDetailPage.personalLists.test.tsx`: related titles and saved-list behavior.
- `frontend/src/pages/title-detail/ui/TitleDetailPage.trailer.test.tsx`: video section presence, entry anchor, capability gating, failure containment, and order.
- `frontend/src/widgets/title-detail/ui/TrailerSection.*.test.tsx`: privacy, activation, selection, keyboard, motion, responsive behavior, states, and unavailability.
- `frontend/src/entities/catalog/ui/detail/*.test.tsx`: hero, facts, overview, cast, crew, episodes, related titles, skeleton, and omission rules.
- `frontend/src/features/toggle-saved-title/ui/SaveToListControls.*.test.tsx`: saved-state, accessibility, locale, and favorites behavior.

### Expected new coverage for planning

- Composition tests: Overview contains hero, core facts, actions, and synopsis; there is one Overview target and no Synopsis target; when the sticky navigation is rendered, it contains exactly one Overview item; movie versus TV sections; no duplicate content; supplementary provider details at the end.
- Navigation tests: item derivation from rendered sections; stable target identifiers; hiding below two sections; empty-section removal for non-Videos sections; Videos item retention while the capability is enabled; failed-section reachability; active tracking; activation target; no history entry; focus behavior; sticky offset; reduced motion; Spanish labels.
- Carousel tests: semantic list and region labels; single-row layout; visible card counts; arrow enablement, disabled states, and 44 by 44 hit areas; keyboard reachability and focus scroll; touch scrolling; contained overflow; card readability; image failure.
- Video tests: featured default cover; carousel ordering; six-video initial view and in-place expansion without a new request; explicit activation; single iframe; no pre-activation platform request or platform image; adjacent disclosure; no modal; rapid selection; language-change stability; unavailable and width-too-small states; accessible activation names; announcement uniqueness.
- Video capability tests: disabled capability omits the Videos section, navigation item, entry point, and placeholder; enabled capability keeps the Videos section and navigation item rendered with loading, no-video, stale, or error state even when no eligible video exists; the entry point appears only when at least one eligible video is reported.
- TV tests: horizontal season strip; many seasons; specials; selected-season stability; complete episode list; empty season; collapsed and expanded overview state consistency.
- Accordion and disclosure tests: synopsis and episode overviews expose accurate expanded state, keyboard operation, visible focus, matching visual and assistive presentation, full text when expanded, and consistent collapse.
- Icon and target tests: accessible names; no tooltip-only naming; focus, hover, pressed, selected, and disabled states; 24 by 24 minimum and 44 by 44 primary or row hit areas; adjacent target separation; no invented share or search actions.
- Compatibility tests: feature 008 six-video bound and expansion, per-item activation naming, list semantics, viewport behavior, adjacent disclosure, `youtube-nocookie.com` embed, explicit activation, one-player rule, and no pre-activation third-party contact; feature 004 artwork placement, synopsis disclosure, capability-entry labels, and trailer ownership.
- Localization tests: English and Spanish key parity for all new labels and announcements; long-label behavior.
- Responsive and accessibility validation: existing viewport and zoom checks, keyboard journey, axe checks, and manual real-browser verification of sticky offsets and contained scrolling.

### SC-002 baseline and measurement protocol

- **Fixture**: one TV show with complete metadata, a long synopsis, three regular seasons, ten episodes in the selected season, ten cast members, six crew members, twelve similar titles, videos, and availability enabled. At least eight eligible videos are present so the six-video initial view and in-place expansion are exercised.
- **Equivalence**: the baseline and redesigned pages use the same fixture data, capability flags, interface language (`en`), browser, viewport (1440 by 900 CSS pixels), and 100 percent zoom. No content may be removed, hidden, clipped, or shortened to improve the measurement.
- **Measurement**: in a real browser, measure the vertical distance from the top of the page to the top of the Similar section heading, and separately record total document scroll height. Use the same method for baseline and redesign. Record the measurement method, browser version, and fixture definition with the results.
- **Guardrails**: body and caption typography, spacing, radii, contrast, and card readability remain at design-system values; no text is rendered below the design-system body or caption size; no line-height, letter-spacing, or padding is compressed below the design-system values to improve the measurement; all sections and controls remain present and operable; no page-level horizontal scrolling exists; each visual collection occupies one row; the sticky navigation and section targets work.
- **Result**: acceptance is met when the redesigned distance is smaller than the baseline and all guardrails are satisfied. The target is a reduction of at least one viewport height; if the target cannot be reached without a guardrail violation, record the largest compliant reduction and the reason for the shortfall for review. A fixed percentage is not required.

### Validation limits

- jsdom and Testing Library can verify structure, classes, names, and interactions, but cannot prove visual overflow, sticky positioning, real touch physics, actual hit-area dimensions, or adjacent-target spacing.
- The feature must be manually verified in a real browser at 360, 768, 1024, and 1440 pixel widths and at 200 percent zoom before acceptance.
- Screenshots or recordings should be captured for desktop and mobile overview, sticky navigation, a carousel, the featured video area, and the TV seasons and episodes area.

## Scope Boundaries

This specification is a UX/UI redesign of the existing movie and TV show detail pages. It MUST NOT introduce new business features, authentication or account functionality, backend endpoints, external providers or APIs, data sources, streaming-availability logic, recommendation algorithms, persistence mechanisms, or changes to unrelated Walplay pages. It MUST NOT change Walday or Walfolio, including the Walfolio project detail page for Walplay. It preserves existing data models, integrations, business rules, and application architecture except for the presentation changes explicitly recorded here.

## Confirmation

No application source code, configuration, dependencies, tests, feature 004, feature 008, or unrelated specifications were modified during this refinement. Only this specification and its directly related quality checklist were updated. The existing feature branch and document structure were preserved.
