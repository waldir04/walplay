import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

import { DetailFacts, DetailHero, DetailOverview, hasExtendedFacts } from '@/entities/catalog'
import type { TitleDetail } from '@/entities/catalog'
import type { DetailCapabilities } from '@/shared/config/detailCapabilities'

import { DetailActions } from './DetailActions'
import type { DetailTrailerEntry } from './DetailActions'

export interface OverviewSectionProps {
  readonly detail: TitleDetail
  readonly returnAction: ReactNode
  readonly capabilities?: DetailCapabilities | undefined
  readonly trailerEntry?: DetailTrailerEntry | undefined
}

export const OverviewSection = ({
  detail,
  returnAction,
  capabilities,
  trailerEntry,
}: OverviewSectionProps) => {
  const { t } = useTranslation()
  const mediaTypeLabel = t(`catalog.mediaType.${detail.mediaType}`)

  return (
    <section
      id="overview"
      tabIndex={-1}
      aria-label={t('detail.sections.overview')}
      className="detail-section-target flex flex-col gap-section rounded-card"
    >
      <DetailHero
        detail={detail}
        mediaTypeLabel={mediaTypeLabel}
        originalTitleLabel={t('detail.facts.originalTitle')}
        returnAction={returnAction}
        primaryDetails={
          <>
            <DetailFacts detail={detail} group="core" />
            <DetailActions
              detail={detail}
              capabilities={capabilities}
              trailerEntry={trailerEntry}
            />
          </>
        }
      />
      <DetailOverview detail={detail} />
      {hasExtendedFacts(detail) ? (
        <div className="flex flex-col gap-2 rounded-card border border-border bg-surface/60 p-4">
          <h2 className="text-caption font-semibold uppercase tracking-wide text-text-muted">
            {t('detail.sections.extendedFacts')}
          </h2>
          <DetailFacts detail={detail} group="extended" />
        </div>
      ) : null}
    </section>
  )
}
