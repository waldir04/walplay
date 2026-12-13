export const MOTION_TOKEN_NAMES = [
  '--motion-fast',
  '--motion-enter',
  '--motion-reveal',
  '--motion-stagger-step',
  '--motion-ease-standard',
  '--motion-hover-lift',
  '--motion-overlay-offset',
  '--motion-reveal-offset',
  '--motion-reveal-scale',
  '--motion-image-zoom',
  '--motion-press-scale',
  '--motion-icon-pop',
  '--motion-stagger-max-items',
  '--motion-stagger-spread',
] as const

export type MotionTokenName = (typeof MOTION_TOKEN_NAMES)[number]

export interface MotionLimits {
  readonly maxStaggerItems: number
  readonly maxStaggerSpreadMs: number
}

export const MAX_STAGGER_ITEMS = 6
export const MAX_STAGGER_SPREAD_MS = 180

const FALLBACK_VALUES: Record<MotionTokenName, string> = {
  '--motion-fast': '150ms',
  '--motion-enter': '160ms',
  '--motion-reveal': '360ms',
  '--motion-stagger-step': '30ms',
  '--motion-ease-standard': 'cubic-bezier(0.2, 0, 0, 1)',
  '--motion-hover-lift': '2px',
  '--motion-overlay-offset': '8px',
  '--motion-reveal-offset': '16px',
  '--motion-reveal-scale': '0.99',
  '--motion-image-zoom': '1.03',
  '--motion-press-scale': '0.98',
  '--motion-icon-pop': '1.08',
  '--motion-stagger-max-items': '6',
  '--motion-stagger-spread': '150ms',
}

let cachedValues: Record<MotionTokenName, string> | null = null

const readComputedTokens = (): Record<MotionTokenName, string> => {
  if (cachedValues !== null) {
    return cachedValues
  }

  if (typeof document === 'undefined' || typeof getComputedStyle !== 'function') {
    cachedValues = { ...FALLBACK_VALUES }
    return cachedValues
  }

  const computed = getComputedStyle(document.documentElement)
  const values = {} as Record<MotionTokenName, string>
  for (const name of MOTION_TOKEN_NAMES) {
    const value = computed.getPropertyValue(name).trim()
    values[name] = value.length > 0 ? value : FALLBACK_VALUES[name]
  }
  cachedValues = values
  return values
}

const parseNumber = (name: MotionTokenName): number => {
  const raw = readComputedTokens()[name]
  const parsed = Number.parseFloat(raw)
  return Number.isFinite(parsed) ? parsed : Number.parseFloat(FALLBACK_VALUES[name])
}

/** Parses an `Nms` or `Ns` token into seconds for Motion-driven transitions. */
export const readMotionTimeSeconds = (name: MotionTokenName): number => {
  if (name === '--motion-ease-standard' || !name.includes('motion-')) {
    return 0
  }
  const raw = readComputedTokens()[name]
  const value = Number.parseFloat(raw)
  if (!Number.isFinite(value)) {
    return 0
  }
  return raw.trim().endsWith('ms') ? value / 1000 : value
}

/** Parses a length, scale, or count token to a finite number. */
export const readMotionNumber = (name: MotionTokenName): number => parseNumber(name)

/** Returns the canonical easing string accepted by Motion. */
export const readMotionEasing = (): string => readComputedTokens()['--motion-ease-standard']

/** Parses the canonical cubic-bezier into the tuple Motion accepts. */
export const readMotionEasingCurve = (): [number, number, number, number] => {
  const values = readMotionEasing()
    .match(/-?\d*\.?\d+/g)
    ?.map(Number)
  if (values === undefined || values.length !== 4) {
    return [0.2, 0, 0, 1]
  }
  return [values[0]!, values[1]!, values[2]!, values[3]!]
}

/** Centralized stagger limits; the spread token is clamped by the hard cap. */
export const getMotionLimits = (): MotionLimits => ({
  maxStaggerItems: MAX_STAGGER_ITEMS,
  maxStaggerSpreadMs: MAX_STAGGER_SPREAD_MS,
})

/** Test-only escape hatch for isolated modules; production keeps one read. */
export const resetMotionTokenCache = (): void => {
  cachedValues = null
}
