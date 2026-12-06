import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

import type { CatalogPoster } from '../../model/catalogItem'
import { buildPersonProfileUrl } from '../../model/personProfile'
import { CircleIconControl, ExternalLinkIcon, ImageWithFallback } from '@/shared/ui'

export interface PersonProfileLinkProps {
  readonly name: string
  readonly profile?: CatalogPoster | undefined
  readonly personId?: number | undefined
  readonly variant: 'cast' | 'crew'
  readonly sublabel?: ReactNode
}

/**
 * Shared person treatment: the portrait, the displayed name, and a small
 * external-link icon all use the identifier-derived TMDB profile destination.
 * Without a valid identifier everything stays informational.
 */
export const PersonProfileLink = ({
  name,
  profile,
  personId,
  variant,
  sublabel,
}: PersonProfileLinkProps) => {
  const { t } = useTranslation()
  const url = buildPersonProfileUrl(personId)
  const tooltip = t('detail.credits.viewProfile')
  const iconLabel = `${tooltip}. ${t('detail.credits.newTab')}`

  const portrait =
    variant === 'cast' ? (
      <ImageWithFallback
        src={profile?.url}
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
        className="aspect-[2/3] w-full rounded-control border border-border object-cover"
        fallback={
          <div className="flex aspect-[2/3] w-full items-end rounded-control border border-border bg-surface-raised p-2">
            <span className="line-clamp-2 text-caption text-text-muted">
              {t('detail.credits.profileFallback', { name })}
            </span>
          </div>
        }
      />
    ) : (
      <ImageWithFallback
        src={profile?.url}
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
        className="aspect-[2/3] w-12 shrink-0 rounded-control border border-border object-cover"
        fallback={
          <span
            aria-hidden="true"
            className="aspect-[2/3] w-12 shrink-0 rounded-control bg-surface-raised"
          />
        }
      />
    )

  const portraitNode =
    url === undefined || profile === undefined ? (
      portrait
    ) : (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${name}. ${tooltip}. ${t('detail.credits.newTab')}`}
        className="block rounded-control focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
      >
        {portrait}
      </a>
    )

  const nameNode =
    url === undefined ? (
      <span className="break-words text-caption font-semibold text-text">{name}</span>
    ) : (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="break-words rounded-control text-caption font-semibold text-text underline-offset-4 hover:text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
      >
        {name}
      </a>
    )

  const iconNode =
    url === undefined ? null : (
      <CircleIconControl
        as="link"
        label={iconLabel}
        tooltip={tooltip}
        icon={<ExternalLinkIcon className="h-4 w-4" />}
        href={url}
        external
      />
    )

  if (variant === 'crew') {
    return (
      <div className="flex min-w-0 items-center gap-3">
        {portraitNode}
        <div className="flex min-w-0 flex-1 flex-col">
          {nameNode}
          {sublabel}
        </div>
        {iconNode}
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-2">
      {portraitNode}
      <div className="flex items-start gap-2">
        <div className="flex min-w-0 flex-1 flex-col">
          {nameNode}
          {sublabel}
        </div>
        {iconNode}
      </div>
    </div>
  )
}
