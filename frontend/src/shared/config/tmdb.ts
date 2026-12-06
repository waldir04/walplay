/**
 * Approved TMDB web destinations. Declared once so the person-profile builder and
 * the availability mark cannot drift apart. No environment-specific URL or
 * credential belongs here.
 */
export const TMDB_WEB_BASE_URL = 'https://www.themoviedb.org'

export const TMDB_PERSON_PATH = '/person'

/**
 * Hosts allowed to receive the source-supplied availability destination. The
 * hostname is checked after parsing; the destination itself is never rebuilt.
 */
export const TMDB_AVAILABILITY_HOST_ALLOWLIST = Object.freeze([
  'www.themoviedb.org',
  'themoviedb.org',
] as const)

export const isAuthorizedTmdbAvailabilityUrl = (value: string): boolean => {
  let url: URL
  try {
    url = new URL(value)
  } catch {
    return false
  }
  if (url.protocol !== 'https:') {
    return false
  }
  if (url.username.length > 0 || url.password.length > 0) {
    return false
  }
  if (url.port.length > 0) {
    return false
  }
  return (TMDB_AVAILABILITY_HOST_ALLOWLIST as readonly string[]).includes(
    url.hostname.toLowerCase()
  )
}
