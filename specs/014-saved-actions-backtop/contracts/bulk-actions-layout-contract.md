# Contract: Bulk Destructive Actions Layout

**Feature**: `014-saved-actions-backtop`
**Applies to**: The manage area on Saved Watchlist and Favorites

## Content

The bulk actions remain text buttons with unchanged copy:

- Delete watchlist / Delete favorites
- Delete all saved titles
- Confirm delete watchlist / Confirm delete favorites / Confirm delete all saved titles
- Cancel

No action becomes icon-only. Copy, order, two-step confirmation, cancel, announcements, and deletion result are unchanged.

## Layout matrix

| Viewport | Initial pair | Collection-confirm pair | All-confirm pair |
|---|---|---|---|
| Below `sm` | Stacked vertically; both buttons equal width, each spanning the content width | Confirm and Cancel stacked, equal width, spanning | Confirm and Cancel stacked, equal width, spanning |
| At/above `sm` | Row (current behavior) | Row (current behavior) | Row (current behavior) |

## Implementation classes

```text
container: flex flex-col gap-2 sm:flex-row
button:    w-full sm:w-auto
```

- The rule is symmetric for Watchlist and Favorites.
- No new breakpoint token is introduced; the existing `sm` breakpoint applies.
- Spanish labels, which are longer, must wrap without clipping and without causing horizontal overflow.
- Buttons keep the existing 44 px minimum target height.

## Non-goals

- Converting bulk actions to icons.
- Sharing a single confirmation state between the collection and all branches.
- Changing confirmation wording, order, or the deletion operation.
