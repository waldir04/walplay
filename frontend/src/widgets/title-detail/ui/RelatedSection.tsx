import { useTranslation } from 'react-i18next'

import { RelatedTitles } from '@/entities/catalog'
import type { CatalogItem } from '@/entities/catalog'
import { Button, Skeleton } from '@/shared/ui'

export type RelatedSurfaceStatus = 'loading' | 'loaded' | 'error' | 'stale'

export type RelatedSectionId = 'similar' | 'collection'

export interface RelatedSectionState {
  readonly status: RelatedSurfaceStatus
  readonly items?: readonly CatalogItem[]
  readonly onRetry: () => void
  readonly lastUpdatedLabel?: string
}

export interface RelatedSectionProps {
  readonly sectionId: RelatedSectionId
  readonly label: string
  readonly related: RelatedSectionState
}

export const RelatedSection = ({ sectionId, label, related }: RelatedSectionProps) => {
  const { t } = useTranslation()
  const headingId = `${sectionId}-heading`

  if (related.status === 'error') {
    return (
      <section
        id={sectionId}
        tabIndex={-1}
        role="alert"
        aria-label={label}
        className="detail-section-target rounded-card border border-border bg-surface p-4"
      >
        <h2 className="text-title text-text">{label}</h2>
        <p className="mt-stack font-semibold text-text">{t('detail.states.sectionError.title')}</p>
        <p className="mt-stack max-w-prose text-text-muted">
          {t('detail.states.sectionError.description')}
        </p>
        <Button type="button" className="mt-3" onClick={related.onRetry}>
          {t('detail.states.retry')}
        </Button>
      </section>
    )
  }

  if (related.status === 'loading' || related.items === undefined) {
    return (
      <section
        id={sectionId}
        tabIndex={-1}
        aria-busy="true"
        aria-labelledby={headingId}
        className="detail-section-target flex flex-col gap-3"
      >
        <h2 id={headingId} className="text-title text-text">
          {label}
        </h2>
        <div className="flex gap-3">
          <Skeleton className="aspect-[2/3] w-36 shrink-0" />
          <Skeleton className="aspect-[2/3] w-36 shrink-0" />
          <Skeleton className="aspect-[2/3] w-36 shrink-0" />
        </div>
      </section>
    )
  }

  if (related.items.length === 0) {
    return null
  }

  return (
    <section
      id={sectionId}
      tabIndex={-1}
      aria-labelledby={headingId}
      className="detail-section-target flex flex-col gap-3"
    >
      <h2 id={headingId} className="text-title text-text">
        {label}
      </h2>
      {related.status === 'stale' && related.lastUpdatedLabel !== undefined ? (
        <p className="text-caption text-text-muted">
          {t('detail.states.sectionStale')}. {related.lastUpdatedLabel}
        </p>
      ) : null}
      <RelatedTitles items={related.items} label={label} />
    </section>
  )
}
