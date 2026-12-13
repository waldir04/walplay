import { useTranslation } from 'react-i18next'

import {
  formatTrailerLanguage,
  formatTrailerPublishedAt,
  resolveInterfaceLanguage,
  toLocaleCode,
  trailerTypeLabelKey,
} from '@/entities/catalog'
import type { CatalogPoster, TrailerVideo } from '@/entities/catalog'
import { CircleIconControl, ImageWithFallback, PlayIcon, YouTubeIcon } from '@/shared/ui'
import { selectionSurfaceClasses } from '@/shared/lib/selectionStyles'
import { cn } from '@/shared/lib/cn'

export interface TrailerItemProps {
  readonly video: TrailerVideo
  readonly selected: boolean
  readonly playing: boolean
  readonly onSelect: (video: TrailerVideo) => void
  readonly artwork?: CatalogPoster | undefined
}

export const TrailerItem = ({ video, selected, playing, onSelect, artwork }: TrailerItemProps) => {
  const { t, i18n } = useTranslation()
  const language = resolveInterfaceLanguage(i18n.language)
  const locale = toLocaleCode(language)
  const languageLabel = formatTrailerLanguage(video.language, locale)
  const published = formatTrailerPublishedAt(video.publishedAt, locale)
  const mode =
    video.embedUrl === undefined
      ? t('detail.trailers.mode.external', { platform: video.platformName })
      : t('detail.trailers.mode.embedded')
  const playLabel = t('detail.trailers.actions.play', { title: video.title })
  const playLabelWithState = playing
    ? `${playLabel}. ${t('detail.trailers.list.playingState')}`
    : playLabel
  const youtubeLabel = `${t('detail.trailers.actions.youtube', {
    platform: video.platformName,
  })}. ${t('detail.trailers.actions.youtubeTooltip')}`

  return (
    <li
      aria-current={selected ? 'true' : undefined}
      className={cn(
        'flex w-64 shrink-0 snap-start flex-col gap-2 rounded-control border p-3',
        selectionSurfaceClasses(selected)
      )}
    >
      <div className="relative aspect-video w-full overflow-hidden rounded-control border border-border bg-surface-raised">
        {artwork === undefined ? null : (
          <ImageWithFallback
            src={artwork.url}
            srcSet={
              artwork.urlLarge === undefined
                ? undefined
                : `${artwork.url} 780w, ${artwork.urlLarge} 1280w`
            }
            sizes="16rem"
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover opacity-40"
            fallback={null}
          />
        )}
      </div>
      <div className="flex min-w-0 flex-col gap-1">
        <p className="text-caption uppercase tracking-wide text-text-muted">
          {t(trailerTypeLabelKey(video.type))}
        </p>
        <p className="min-w-0 break-words text-body font-semibold text-text">{video.title}</p>
        <p className="flex flex-wrap gap-x-3 gap-y-1 text-caption text-text-muted">
          <span>{video.platformName}</span>
          {video.official ? <span>{t('detail.trailers.list.official')}</span> : null}
          {languageLabel === undefined ? null : (
            <span>{t('detail.trailers.list.language', { language: languageLabel })}</span>
          )}
          {published === undefined ? null : (
            <span>{t('detail.trailers.list.published', { date: published })}</span>
          )}
          {playing ? <span>{t('detail.trailers.list.playingState')}</span> : null}
        </p>
        <p className="text-caption text-text-muted">{mode}</p>
      </div>
      <div className="mt-auto flex flex-wrap items-start gap-2 pt-1">
        <CircleIconControl
          as="button"
          label={playLabelWithState}
          tooltip={t('detail.trailers.actions.playTooltip')}
          icon={<PlayIcon />}
          pressed={selected}
          onClick={() => onSelect(video)}
          selected={selected}
        />
        {video.externalUrl === undefined ? null : (
          <CircleIconControl
            as="link"
            label={youtubeLabel}
            tooltip={t('detail.trailers.actions.youtubeTooltip')}
            icon={<YouTubeIcon />}
            href={video.externalUrl}
            external
          />
        )}
      </div>
    </li>
  )
}
