import { useTranslation } from 'react-i18next'

import type { AvailabilityProvider } from '@/entities/catalog'
import { cn } from '@/shared/lib/cn'
import { ImageWithFallback, Tooltip, useTooltip } from '@/shared/ui'

export interface ProviderBadgeProps {
  readonly name: string
  readonly logo?: AvailabilityProvider['logo'] | undefined
  readonly className?: string
}

const initialsFor = (name: string): string => {
  const words = name.trim().split(/\s+/).filter(Boolean)
  const letters = words.slice(0, 2).map((word) => word.charAt(0))
  return letters.join('').toUpperCase() || '?'
}

/**
 * Circular, elevated, informational provider mark. The supplied provider name is
 * the accessible name and tooltip; the badge has no link or button role and no
 * click action.
 */
export const ProviderBadge = ({ name, logo, className }: ProviderBadgeProps) => {
  const { t } = useTranslation()
  const { open, id, text, triggerProps, setAnchorRef, anchorElement } = useTooltip({
    text: t('detail.availability.providerBadge.fallback', { name }),
  })

  return (
    <span className="relative inline-flex">
      <span
        ref={setAnchorRef}
        role="img"
        aria-label={t('detail.availability.providerBadge.tooltip', { name })}
        className={cn(
          'inline-flex h-12 w-12 shrink-0 cursor-default items-center justify-center overflow-hidden rounded-full border border-border-strong bg-surface-raised shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
          className
        )}
        {...triggerProps}
      >
        <ImageWithFallback
          src={logo?.url}
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          className="h-8 w-8 object-contain"
          fallback={
            <span aria-hidden="true" className="text-caption font-semibold text-text-muted">
              {initialsFor(name)}
            </span>
          }
        />
      </span>
      <Tooltip id={id} text={text} open={open} anchor={anchorElement} />
    </span>
  )
}
