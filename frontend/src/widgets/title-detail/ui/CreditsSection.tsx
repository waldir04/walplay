import { useTranslation } from 'react-i18next'

import { CastList, CrewList } from '@/entities/catalog'
import type { Credits } from '@/entities/catalog'
import { Button, Skeleton } from '@/shared/ui'

export type CreditsSurfaceStatus = 'loading' | 'loaded' | 'error' | 'stale'

export interface CreditsSectionState {
  readonly status: CreditsSurfaceStatus
  readonly data?: Credits
  readonly onRetry: () => void
  readonly lastUpdatedLabel?: string
}

export interface CreditsSectionProps {
  readonly credits: CreditsSectionState
}

const SECTION_ID = 'cast'
const HEADING_ID = 'cast-heading'

export const CreditsSection = ({ credits }: CreditsSectionProps) => {
  const { t } = useTranslation()

  if (credits.status === 'error') {
    return (
      <section
        id={SECTION_ID}
        tabIndex={-1}
        role="alert"
        aria-label={t('detail.sections.cast')}
        className="detail-section-target rounded-card border border-border bg-surface p-4"
      >
        <h2 className="text-title text-text">{t('detail.states.sectionError.title')}</h2>
        <p className="mt-stack max-w-prose text-text-muted">
          {t('detail.states.sectionError.description')}
        </p>
        <Button type="button" className="mt-3" onClick={credits.onRetry}>
          {t('detail.states.retry')}
        </Button>
      </section>
    )
  }

  if (credits.status === 'loading' || credits.data === undefined) {
    return (
      <section
        id={SECTION_ID}
        tabIndex={-1}
        aria-busy="true"
        aria-label={t('detail.states.sectionLoading')}
        className="detail-section-target flex flex-col gap-2"
      >
        <Skeleton className="h-6 w-24" />
        <div className="flex gap-3">
          <Skeleton className="aspect-[2/3] w-32 shrink-0" />
          <Skeleton className="aspect-[2/3] w-32 shrink-0" />
          <Skeleton className="aspect-[2/3] w-32 shrink-0" />
        </div>
      </section>
    )
  }

  const { cast, crew } = credits.data
  if (cast.length === 0 && crew.length === 0) {
    return null
  }

  return (
    <section
      id={SECTION_ID}
      tabIndex={-1}
      aria-labelledby={HEADING_ID}
      className="detail-section-target flex flex-col gap-3"
    >
      <h2 id={HEADING_ID} className="text-title text-text">
        {t('detail.sections.cast')}
      </h2>
      {credits.status === 'stale' && credits.lastUpdatedLabel !== undefined ? (
        <p className="text-caption text-text-muted">
          {t('detail.states.sectionStale')}. {credits.lastUpdatedLabel}
        </p>
      ) : null}

      {cast.length === 0 ? null : <CastList cast={cast} />}

      {crew.length === 0 ? null : (
        <div className="flex flex-col gap-2">
          <h3 className="text-body font-semibold text-text">{t('detail.sections.crew')}</h3>
          <CrewList crew={crew} />
        </div>
      )}
    </section>
  )
}
