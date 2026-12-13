import type { CSSProperties, ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

import type { DetailCapabilities } from '@/shared/config/detailCapabilities'
import { PAGE_HEADING_ID } from '@/shared/lib/domIds'
import { BackToTopButton, Reveal } from '@/shared/ui'

import type { Season, TitleDetail } from '@/entities/catalog'

import { CreditsSection } from './CreditsSection'
import type { CreditsSectionState } from './CreditsSection'
import { ProviderMetadata } from './ProviderMetadata'
import { RelatedSection } from './RelatedSection'
import type { RelatedSectionState } from './RelatedSection'
import { SeasonEpisodesSection } from './SeasonEpisodesSection'
import type { SeasonSectionState } from './SeasonEpisodesSection'
import { SectionNav } from './SectionNav'
import { OverviewSection } from './OverviewSection'
import {
  DETAIL_NAVIGATION_MIN_SECTIONS,
  buildDetailSections,
  shouldRenderCredits,
  shouldRenderRelated,
} from '../model/detailSections'
import { useSectionNavigation } from '../model/useSectionNavigation'

export interface DetailStaleNote {
  readonly lastUpdatedLabel: string
}

export interface TitleDetailSeasonProps {
  readonly seasons: readonly Season[]
  readonly selectedSeason: number
  readonly onSelectSeason: (seasonNumber: number) => void
  readonly season: SeasonSectionState
  readonly announcement: string
  readonly busy: boolean
}

export interface TitleDetailViewProps {
  readonly detail: TitleDetail
  readonly returnAction: ReactNode
  readonly attribution: ReactNode
  readonly availability?: ReactNode | undefined
  readonly trailer?: ReactNode | undefined
  readonly trailerEntry?: boolean | undefined
  readonly stale?: DetailStaleNote | undefined
  readonly season?: TitleDetailSeasonProps | undefined
  readonly credits?: CreditsSectionState | undefined
  readonly similar?: RelatedSectionState | undefined
  readonly collection?: RelatedSectionState | undefined
  readonly capabilities?: DetailCapabilities | undefined
}

export const TitleDetailView = ({
  detail,
  returnAction,
  attribution,
  availability,
  trailer,
  trailerEntry,
  stale,
  season,
  credits,
  similar,
  collection,
  capabilities,
}: TitleDetailViewProps) => {
  const { t } = useTranslation()

  const creditsVisible =
    credits !== undefined &&
    shouldRenderCredits({
      status: credits.status,
      castCount: credits.data?.cast.length ?? 0,
      crewCount: credits.data?.crew.length ?? 0,
    })
  const similarVisible =
    similar !== undefined &&
    shouldRenderRelated({ status: similar.status, itemCount: similar.items?.length })
  const collectionVisible =
    detail.mediaType === 'movie' &&
    collection !== undefined &&
    shouldRenderRelated({ status: collection.status, itemCount: collection.items?.length })
  const seasonVisible =
    detail.mediaType === 'tv' && season !== undefined && season.seasons.length > 0

  const sections = buildDetailSections({
    overview: true,
    videos: trailer !== undefined,
    'where-to-watch': availability !== undefined,
    seasons: seasonVisible,
    cast: creditsVisible,
    similar: similarVisible,
    collection: collectionVisible,
  })
  const items = sections.filter((section) => section.render)
  const navigation = useSectionNavigation({ ids: items.map((item) => item.id) })

  const wrapperStyle = {
    '--detail-nav-offset': `${navigation.navHeight}px`,
  } as CSSProperties

  return (
    <div className="flex flex-col gap-section" style={wrapperStyle}>
      <SectionNav
        items={items}
        activeId={navigation.activeId}
        onActivate={navigation.setActiveId}
        navRef={navigation.navRef}
      />

      {stale === undefined ? null : (
        <p
          role="status"
          className="rounded-control border border-border bg-surface-raised px-3 py-2 text-caption text-text-muted"
        >
          <span className="font-semibold text-text">{t('detail.states.stale.label')}. </span>
          {stale.lastUpdatedLabel}
        </p>
      )}

      <Reveal revealKey="detail:overview">
        <OverviewSection
          detail={detail}
          returnAction={returnAction}
          capabilities={capabilities}
          trailerEntry={trailerEntry === true ? { targetId: 'videos' } : undefined}
        />
      </Reveal>

      {trailer === undefined ? null : <Reveal revealKey="detail:videos">{trailer}</Reveal>}
      {availability === undefined ? null : (
        <Reveal revealKey="detail:where-to-watch">{availability}</Reveal>
      )}

      {seasonVisible && season !== undefined ? (
        <Reveal revealKey="detail:seasons">
          <SeasonEpisodesSection
            seasons={season.seasons}
            selectedSeason={season.selectedSeason}
            onSelectSeason={season.onSelectSeason}
            season={season.season}
            announcement={season.announcement}
            busy={season.busy}
          />
        </Reveal>
      ) : null}

      {creditsVisible && credits !== undefined ? (
        <Reveal revealKey="detail:cast">
          <CreditsSection credits={credits} />
        </Reveal>
      ) : null}

      {similarVisible && similar !== undefined ? (
        <Reveal revealKey="detail:similar">
          <RelatedSection
            sectionId="similar"
            label={t('detail.sections.similar')}
            related={similar}
          />
        </Reveal>
      ) : null}

      {collectionVisible && collection !== undefined ? (
        <Reveal revealKey="detail:collection">
          <RelatedSection
            sectionId="collection"
            label={t('detail.sections.collection')}
            related={collection}
          />
        </Reveal>
      ) : null}

      <ProviderMetadata popularity={detail.popularity} attribution={attribution} />

      <BackToTopButton
        visible={items.length >= DETAIL_NAVIGATION_MIN_SECTIONS && navigation.isStuck}
        labelKey="detail.actions.backToTop"
        focusTargetId={PAGE_HEADING_ID}
      />
    </div>
  )
}
