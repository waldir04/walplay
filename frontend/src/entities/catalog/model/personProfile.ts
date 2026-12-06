import { z } from 'zod'

import { TMDB_PERSON_PATH, TMDB_WEB_BASE_URL } from '@/shared/config/tmdb'

/**
 * Optional credits identifier. A present but invalid value is normalized to
 * `undefined` for that entry so a bad identifier never fails the credits
 * payload; the credit simply stays informational.
 */
export const personIdSchema = z.number().int().positive().safe().optional().catch(undefined)

/**
 * Derives the TMDB person profile destination from a validated identifier only.
 * Names, characters, roles, and portrait URLs are never accepted as input.
 */
export const buildPersonProfileUrl = (personId: number | undefined): string | undefined => {
  if (personId === undefined || !Number.isSafeInteger(personId) || personId <= 0) {
    return undefined
  }
  return `${TMDB_WEB_BASE_URL}${TMDB_PERSON_PATH}/${personId}`
}
