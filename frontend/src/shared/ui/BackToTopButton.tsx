import { useTranslation } from 'react-i18next'

import { prefersReducedMotion } from '@/shared/lib/useSectionNavigation'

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

  if (!visible) {
    return null
  }

  const handleClick = (): void => {
    const behavior: ScrollBehavior = prefersReducedMotion() ? 'auto' : 'smooth'
    window.scrollTo({ top: 0, behavior })

    if (focusTargetId !== undefined) {
      document.getElementById(focusTargetId)?.focus({ preventScroll: true })
    }
  }

  return (
    <button
      type="button"
      aria-label={t(labelKey)}
      onClick={handleClick}
      className="fixed bottom-4 right-4 z-30 inline-flex h-11 w-11 items-center justify-center rounded-full border border-border-strong bg-surface-raised text-text shadow-md transition-colors duration-150 ease-out hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus motion-reduce:transition-none"
    >
      <ArrowUpIcon />
    </button>
  )
}
