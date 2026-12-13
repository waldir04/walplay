import { AnimatePresence, m } from 'motion/react'
import { useTranslation } from 'react-i18next'

import { useReducedMotionPreference } from '@/shared/lib/motion/useReducedMotionPreference'
import { prefersReducedMotion } from '@/shared/lib/useSectionNavigation'
import { readMotionEasingCurve, readMotionTimeSeconds } from '@/shared/lib/motion/motionTokens'

import { ArrowUpIcon } from './icons/ArrowUpIcon'

export interface BackToTopButtonProps {
  readonly visible: boolean
  /** Localized accessible name for the control. */
  readonly labelKey: string
  /** Element that receives focus after the page returns to the top. */
  readonly focusTargetId?: string
}

export const BackToTopButton = ({ visible, labelKey, focusTargetId }: BackToTopButtonProps) => {
  const { t } = useTranslation()
  const reducedMotion = useReducedMotionPreference()
  const duration = reducedMotion ? 0 : readMotionTimeSeconds('--motion-fast')
  const easing = readMotionEasingCurve()

  const handleClick = (): void => {
    const behavior: ScrollBehavior = prefersReducedMotion() ? 'auto' : 'smooth'
    window.scrollTo({ top: 0, behavior })

    if (focusTargetId !== undefined) {
      document.getElementById(focusTargetId)?.focus({ preventScroll: true })
    }
  }

  const ButtonElement = reducedMotion ? 'button' : m.button
  const IconElement = reducedMotion ? 'span' : m.span

  return (
    <AnimatePresence>
      {visible ? (
        <ButtonElement
          type="button"
          aria-label={t(labelKey)}
          onClick={handleClick}
          {...(reducedMotion
            ? {}
            : {
                initial: { opacity: 0 },
                animate: { opacity: 1 },
                exit: { opacity: 0 },
                transition: { duration, ease: easing },
              })}
          className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-30 inline-flex h-11 w-11 items-center justify-center rounded-full border border-border-strong bg-surface-raised text-text shadow-md transition-colors duration-[var(--motion-fast)] ease-[var(--motion-ease-standard)] hover:bg-surface active:[transform:scale(var(--motion-press-scale))] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus motion-reduce:transform-none motion-reduce:transition-none"
        >
          <IconElement
            {...(reducedMotion
              ? {}
              : {
                  initial: { scale: 0.96 },
                  animate: { scale: 1 },
                  exit: { scale: 0.96 },
                  transition: { duration, ease: easing },
                })}
            className="inline-flex"
          >
            <ArrowUpIcon />
          </IconElement>
        </ButtonElement>
      ) : null}
    </AnimatePresence>
  )
}
