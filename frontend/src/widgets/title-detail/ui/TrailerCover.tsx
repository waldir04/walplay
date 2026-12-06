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
interface TrailerExternalLinkProps {
  readonly video: TrailerVideo
}

export const TrailerExternalLink = ({ video }: TrailerExternalLinkProps) => {
  const { t } = useTranslation()
  if (video.externalUrl === undefined) {
    return null
  }
  const label = `${t('detail.trailers.actions.youtube', {
    platform: video.platformName,
  })}. ${t('detail.trailers.actions.youtubeTooltip')}`
  return (
    <CircleIconControl
      as="link"
      label={label}
      tooltip={t('detail.trailers.actions.youtubeTooltip')}
      icon={<YouTubeIcon />}
      href={video.externalUrl}
      external
    />
  )
}

export interface TrailerCoverProps {
  readonly video: TrailerVideo
  readonly onPlay: (video: TrailerVideo) => void
  readonly artwork?: CatalogPoster | undefined
}

export const TrailerCover = ({ video, onPlay, artwork }: TrailerCoverProps) => {
  const { t, i18n } = useTranslation()
  const language = resolveInterfaceLanguage(i18n.language)
  const locale = toLocaleCode(language)
  const languageLabel = formatTrailerLanguage(video.language, locale)
  const published = formatTrailerPublishedAt(video.publishedAt, locale)

  return (
    <div
      className={cn(
        'flex min-w-0 flex-col gap-3 rounded-card border bg-surface-raised p-4',
        selectionSurfaceClasses(true)
      )}
    >
      <div className="relative aspect-video w-full overflow-hidden rounded-control border border-border bg-surface">
        {artwork === undefined ? null : (
          <ImageWithFallback
            src={artwork.url}
            srcSet={
              artwork.urlLarge === undefined
                ? undefined
                : `${artwork.url} 780w, ${artwork.urlLarge} 1280w`
            }
            sizes="(min-width: 768px) 40rem, 100vw"
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover opacity-40"
            fallback={null}
          />
        )}
        <div className="relative flex h-full flex-col justify-end gap-1 p-3">
          <p className="text-caption uppercase tracking-wide text-text-muted">
            {t(trailerTypeLabelKey(video.type))}
          </p>
          <p className="min-w-0 break-words text-title text-text">{video.title}</p>
          <p className="flex flex-wrap gap-x-3 gap-y-1 text-caption text-text-muted">
            <span>{video.platformName}</span>
            {video.official ? <span>{t('detail.trailers.list.official')}</span> : null}
            {languageLabel === undefined ? null : (
              <span>{t('detail.trailers.list.language', { language: languageLabel })}</span>
            )}
            {published === undefined ? null : (
              <span>{t('detail.trailers.list.published', { date: published })}</span>
            )}
          </p>
        </div>
      </div>
      <p className="text-caption text-text-muted">{t('detail.trailers.mode.embedded')}</p>
      <div className="flex flex-wrap items-start gap-3">
        <CircleIconControl
          as="button"
          label={t('detail.trailers.actions.play', { title: video.title })}
          tooltip={t('detail.trailers.actions.playTooltip')}
          icon={<PlayIcon />}
          pressed
          selected
          onClick={() => onPlay(video)}
        />
        {video.externalUrl === undefined ? null : (
          <CircleIconControl
            as="link"
            label={`${t('detail.trailers.actions.youtube', {
              platform: video.platformName,
            })}. ${t('detail.trailers.actions.youtubeTooltip')}`}
            tooltip={t('detail.trailers.actions.youtubeTooltip')}
            icon={<YouTubeIcon />}
            href={video.externalUrl}
            external
          />
        )}
      </div>
    </div>
  )
}
