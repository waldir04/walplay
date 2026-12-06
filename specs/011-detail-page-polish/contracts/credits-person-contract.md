# API Contract: Credits Person Identifier

**Feature**: `011-detail-page-polish` | **Date**: 2026-12-06

This contract defines the only data-contract change authorized by Feature 011: carrying the existing
TMDB person identifier through the existing server boundary, internal credits model, API response,
frontend schema, fixtures, and tests. It does not authorize a new endpoint, request, provider call,
metadata source, or any other field.

---

## 1. Provider boundary

The existing TMDB credits responses already contain a numeric person `id`:

```ts
// Existing provider DTO fields relevant to this contract
interface TmdbCastCreditDto {
  readonly id: number
  readonly name: string | null
  readonly character: string | null
  readonly profile_path: string | null
  // ...existing fields
}

interface TmdbCrewCreditDto {
  readonly id: number
  readonly name: string | null
  readonly job: string | null
  readonly profile_path: string | null
  // ...existing fields
}
```

The provider request and provider DTO validation are unchanged.

---

## 2. Internal domain model

```ts
export interface Person {
  readonly name: string
  readonly profile?: CatalogPoster
  readonly personId?: number
}

export interface CastCredit extends Person {
  readonly character?: string
}

export interface CrewCredit extends Person {
  readonly role: CrewRole
}
```

**Mapping rules**

- `personId` is mapped from the provider credit `id`.
- It is included only when the value is a positive safe integer.
- `0`, negative numbers, non-integers, `NaN`, infinities, and unsafe integers are treated as
  unavailable and omitted.
- Missing or malformed provider ids do not produce a credit field or a constructed destination.
- No name-derived identifier is used.
- Existing omission, de-duplication, preview limits, ordering, and role/character mapping are
  unchanged.

**Mapper pseudocode**

```ts
const toPersonId = (id: number | null | undefined): number | undefined =>
  typeof id === 'number' && Number.isSafeInteger(id) && id > 0 ? id : undefined

const buildPerson = (
  id: number | null | undefined,
  name: string | null | undefined,
  profilePath: string | null | undefined,
  profile: ((path: string | null | undefined) => CatalogPoster | undefined) | undefined
): Person | null => {
  const normalizedName = normalizeDescriptiveText(name)
  if (normalizedName === undefined) {
    return null
  }
  const personId = toPersonId(id)
  const resolvedProfile = profile?.(profilePath)
  return {
    name: normalizedName,
    ...(resolvedProfile === undefined ? {} : { profile: resolvedProfile }),
    ...(personId === undefined ? {} : { personId }),
  }
}
```

---

## 3. API response

The existing credits endpoint and envelope are unchanged. The only response change is the optional
field inside cast and crew entries.

**Endpoint**: existing credits route used by the detail page (no new route).

**Success response shape**:

```json
{
  "data": {
    "cast": [
      {
        "name": "Edward Norton",
        "character": "The Narrator",
        "profile": {
          "url": "https://image.tmdb.org/t/p/w342/example.jpg",
          "urlLarge": "https://image.tmdb.org/t/p/w780/example.jpg"
        },
        "personId": 819
      }
    ],
    "crew": [
      {
        "name": "David Fincher",
        "role": "director",
        "profile": {
          "url": "https://image.tmdb.org/t/p/w342/example.jpg"
        },
        "personId": 7467
      }
    ]
  },
  "meta": {
    "lastUpdatedAt": "2026-12-06T00:00:00.000Z",
    "stale": false,
    "source": "provider"
  }
}
```

**Omission examples**:

```json
{
  "name": "Informational credit",
  "character": "Role",
  "profile": { "url": "https://image.tmdb.org/t/p/w342/example.jpg" }
}
```

No `personId` key is emitted when the identifier is unavailable. The entry remains informational.

**Compatibility**

- `personId` is optional; existing consumers remain valid.
- No existing field is renamed, removed, or re-typed.
- No error envelope, status code, cache header, or localization behavior changes.
- No raw provider payload is exposed.

---

## 4. Frontend schema

```ts
const personIdSchema = z.number().int().positive().safe().optional().catch(undefined)

const castCreditSchema = z.object({
  name: z.string().trim().min(1),
  character: z.string().trim().min(1).optional(),
  profile: catalogPosterSchema.optional(),
  personId: personIdSchema,
})

const crewCreditSchema = z.object({
  name: z.string().trim().min(1),
  role: crewRoleSchema,
  profile: catalogPosterSchema.optional(),
  personId: personIdSchema,
})
```

**Rules**

- The frontend treats the field as untrusted external data and validates it with Zod.
- A missing field is valid and yields no profile link.
- A present field must be a positive safe integer; a present but invalid value is normalized to
  `undefined` for that entry so the credit stays informational and the credits payload does not fail.
- Existing fixtures are updated to include valid identifiers where profile links are expected and to
  omit them where the entry must remain informational.
- The frontend never derives a profile URL from a name, character, role, or portrait.

---

## 5. Derived profile destination

```ts
// TMDB_WEB_BASE_URL and TMDB_PERSON_PATH ('/person') are declared once in
// frontend/src/shared/config/tmdb.ts (Constitution XII).
import { TMDB_PERSON_PATH, TMDB_WEB_BASE_URL } from '@/shared/config/tmdb'

export const buildPersonProfileUrl = (personId: number | undefined): string | undefined => {
  if (personId === undefined || !Number.isSafeInteger(personId) || personId <= 0) {
    return undefined
  }
  return `${TMDB_WEB_BASE_URL}${TMDB_PERSON_PATH}/${personId}`
}
```

**Destination contract**

| Property | Value |
|---|---|
| Base | Approved TMDB web base from shared config |
| Path | Configured `TMDB_PERSON_PATH` (`/person`) plus `{personId}` |
| Source | Validated `personId` only |
| Name-derived | Never |
| Opening | New tab with `target="_blank"` and `rel="noopener noreferrer"` |
| Invalid id | `undefined`; no link, no icon |

---

## 6. Presentation contract

When a valid profile destination exists:

- The portrait and displayed name are links to the same destination.
- A small circular external-link icon accompanies the entry, uses the same destination, and has a
  localized "View profile on TMDB" tooltip and accessible name that communicates the new tab.
- Portrait, name, and icon are keyboard accessible with visible focus.
- The icon and the name/portrait links share one destination and do not create competing actions.
- The character, job title, or crew role remains informational text and is never a separate link or
  button.
- If the portrait is missing, the name and icon still link; the portrait fallback is not clickable.
- If the identifier is invalid or missing, the portrait and name are not links, no icon renders, and
  the existing portrait fallback remains.

The behavior is identical for cast and crew, and the existing card layout, responsive behavior,
preview limits, and content hierarchy are preserved.

---

## 7. Validation matrix

| Input | Internal model | API response | Frontend | UI |
|---|---|---|---|---|
| `id = 819` | `personId: 819` | `personId: 819` | Accepted | Profile links + icon |
| `id = 0` | omitted | omitted | Valid without field | Informational |
| `id = -1` | omitted | omitted | Valid without field | Informational |
| `id = 1.5` | omitted | omitted | Valid without field | Informational |
| `id = NaN` | omitted | omitted | Valid without field | Informational |
| `id = Infinity` | omitted | omitted | Valid without field | Informational |
| `id` missing/malformed | provider validation rejects or mapper omits | no credit or omitted field | Valid without field | Informational |
| `personId = 0` in frontend fixture | n/a | invalid | Normalized to `undefined` | No link |
| `personId = 1.5` in frontend fixture | n/a | invalid | Normalized to `undefined` | No link |

---

## 8. Test contract

**Backend**

- Mapper tests assert the provider numeric `id` becomes `personId`.
- Invalid ids are omitted or treated as unavailable.
- No provider request is added.
- No unrelated field appears.
- Existing omission, de-duplication, preview-limit, ordering, and role mapping tests continue to
  pass.
- Route integration tests assert the optional field in the existing response shape.

**Frontend**

- Schema tests accept a valid optional identifier and reject/ignore invalid values consistently.
- Fixtures are updated for linked and informational credits.
- Cast and crew component tests assert the shared destination for portrait, name, and icon, the
  new-tab semantics, tooltip/focus, and the no-link informational path.
- Tests assert that names are never used to construct a URL.
- Localization tests run the person-link labels in English and Spanish.
- Keyboard and axe tests cover the person links.

---

## 9. Scope exclusions

- No new endpoint, query key, request, provider call, cache, or persistence.
- No profile URL field in the API.
- No name-derived or character-derived URL.
- No Wikipedia or other profile source.
- No season artwork, video thumbnail, or unrelated metadata field.
- No change to credits preview limits, omission rules, or ordering.
- No exposure of raw provider DTOs.
