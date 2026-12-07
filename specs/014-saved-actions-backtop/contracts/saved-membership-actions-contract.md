# Contract: Saved Membership Actions

**Feature**: `014-saved-actions-backtop`
**Applies to**: Saved Watchlist and Favorites entries (`/saved/watchlist`, `/saved/favorites`)

## Control composition

Each readable or degraded entry renders two `SaveToListIconControl` instances:

| Entry state | Current-collection control | Other-collection control |
|---|---|---|
| Readable | Present | Present |
| Degraded (details temporarily unavailable) | Present | Present |
| Loading/refreshing snapshot | Present | Present |
| Unreadable | Present | Absent |

The current-collection control removes the title from the displayed collection. The other-collection control adds or removes the title in the opposite collection without leaving the page.

## Presentation matrix

| Displayed collection | Current control | Other control |
|---|---|---|
| Watchlist | Bookmark, filled and pressed while saved; tooltip "Remove from watchlist"; name "Remove {title} from watchlist" | Heart; tooltip/name from favorites add/remove keys |
| Favorites | Heart, filled and pressed while saved; tooltip "Remove from favorites"; name "Remove {title} from favorites" | Bookmark; tooltip/name from watchlist add/remove keys |

Rules:

- The icon is `BookmarkIcon` for Watchlist and `HeartIcon` for Favorites.
- `fill="currentColor"` when the title belongs to that collection; outline otherwise.
- `aria-pressed` reflects membership; `aria-busy` and disabled reflect pending.
- The generic `saved.actions.remove` / `saved.actions.a11y.remove` text and name are not used by these controls.

## Pending and duplicate prevention

| State | Required behavior |
|---|---|
| Idle | Control is operable. |
| Pending | `aria-busy=true`, disabled, visually non-operable; re-entry is ignored. |
| Synchronous local write | Busy is still set and cleared around the write; re-entry is blocked for its duration. |
| Settled | Control returns to operable; `isSaved` reflects the result. |

## Announcements

- Exactly one success or failure announcement per interaction.
- Both controls in an entry group share one announcement callback.
- `SaveToListIconControl` renders no local live region when `onAnnounce` is supplied.
- `SavedEntryActions` renders exactly one fallback live region only when the consumer supplied no `onAnnounce`.
- Adding a title that is already present, removing one that is absent, storage failure, and session-only fallback each produce their existing single message.
- No announcement is produced for an interaction that did not occur.

## Focus after removal

| Condition | Focus destination |
|---|---|
| Entry removed, another entry remains | Next entry's current-collection control |
| Entry removed, collection becomes empty | Page heading (`page-heading`) |
| Entry removed, another entry's other-collection control is busy | The removed entry's pending mutation must not announce after unmount or steal focus |

The removal ref is attached to the current-collection icon button so `SavedEntryList`'s identity-keyed focus map continues to work. Focus movement is announced once.

## Preserved behavior

The contract reuses Feature 007 membership behavior without change: persistence, capability gating, duplicate/already-present handling, failure messages, session-only fallback, recovery, counts, batch size, query keys, ranking, and provider behavior. No second membership model or storage logic is introduced. The title link, collection navigation links, storage notice, and all unchanged copyremain as they are.
