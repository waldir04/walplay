/**
 * Module-scoped, page-load reveal memory. A key is consumed on reveal or skip
 * and is only cleared by a full page reload (a new module instance).
 */
const consumedKeys = new Set<string>()

export const isRevealKeyConsumed = (key: string): boolean => consumedKeys.has(key)

export const consumeRevealKey = (key: string): void => {
  consumedKeys.add(key)
}

/** Test-only helper; production relies on a full reload to reset the module. */
export const resetRevealRegistry = (): void => {
  consumedKeys.clear()
}
