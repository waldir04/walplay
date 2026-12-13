export interface ScrollToTargetOptions {
  /**
   * Move keyboard focus to the target after scrolling. Defaults to `true`.
   */
  readonly focus?: boolean
}

const prefersReducedMotion = (): boolean => {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/**
 * Scrolls the document to an in-page target using the token-based scroll offset
 * declared by the target's `scroll-margin-top`, then optionally moves focus to it.
 *
 * The helper never mutates the address or browser history and tolerates a missing
 * target so a stale navigation item cannot throw.
 */
export const scrollToTarget = (
  target: HTMLElement | null | undefined,
  options: ScrollToTargetOptions = {}
): void => {
  if (target === null || target === undefined) {
    return
  }

  const behavior: ScrollBehavior = prefersReducedMotion() ? 'auto' : 'smooth'
  target.scrollIntoView?.({ block: 'start', behavior })

  if (options.focus !== false) {
    target.focus({ preventScroll: true })
  }
}
