# Contract: Home Discovery i18n Resources

**Feature**: `012-home-discovery-hierarchy` | **Type**: Translation resource contract

All user-facing strings are externalized under the `recommendations` namespace (with `home` and
`app` already in use for the header). English and Spanish MUST define identical keys with no empty
values, no raw keys, and no English fallback text in Spanish. The existing
`frontend/src/shared/i18n/recommendationResources.test.ts` parity and truthfulness checks remain
authoritative and are extended, not weakened.

## Added keys

| Key | English (`en`) | Spanish (`es`) | Usage |
|---|---|---|---|
| `recommendations.section.popular.seeAll` | See all | Ver todos | Header link in ready and stale states |
| `recommendations.explanation.triggerLabel` | How recommendations work | Cómo funcionan las recomendaciones | Information control accessible name |
| `recommendations.explanation.dialogDescription` | How these titles are chosen and what data Walplay uses. | Cómo se eligen estos títulos y qué datos usa Walplay. | Dialog accessible description (visually hidden) |
| `recommendations.explanation.close` | Close the explanation | Cerrar la explicación | Dialog close control |

## Retained keys

The complete explanation body is retained unchanged:

| Key | Usage |
|---|---|
| `recommendations.explanation.summary` | Dialog title and information-control tooltip ("How recommendations work") |
| `recommendations.explanation.basis` | Provider-popularity basis |
| `recommendations.explanation.savedTitles` | Saved titles are not used to choose suggestions |
| `recommendations.explanation.noAi` | No AI or machine learning; no separate visitor profile |
| `recommendations.explanation.scope` | Guest scope; personalization unavailable |
| `recommendations.explanation.retention` | Local-storage retention and loss |
| `recommendations.explanation.controls` | Available controls |

Also retained and reused:

- `recommendations.section.popular.heading` — visible `h2` text "Popular now".
- `recommendations.section.accessibleName` — accessible `h2` name including `{{mediaType}}`.
- `recommendations.section.popular.basis` — provider-popularity sub-label.
- `recommendations.section.mediaScope.*` — scope group label and option labels.
- `recommendations.section.listLabel` — semantic list label.
- `recommendations.states.*` — loading, empty, error, and stale copy.
- `recommendations.actions.browse` — lower "Browse the catalog" link.
- `recommendations.actions.search`, `retry`, `retrying` — existing state actions.
- `recommendations.announcements.*` — existing live-region messages.
- `home.title`, `app.tagline`, `home.browse.*` — existing header and disabled-state card.
- `catalog.attribution.*` — provider attribution.

## Removed keys

| Key | Reason |
|---|---|
| `recommendations.area.heading` | The "Discover" wrapper heading is removed by FR-005 and FR-006. |
| `recommendations.area.description` | The "Discover" wrapper description is removed by FR-005. |

## Rules

- The new link text MUST NOT use a personalized phrase, match score, quality claim, availability
  claim, or provider destination.
- `recommendations.section.accessibleName` MUST keep the `{{mediaType}}` interpolation.
- The dialog description MUST be a complete sentence in both locales and MUST NOT replace the full
  explanation body.
- No component may hardcode any of these strings.
