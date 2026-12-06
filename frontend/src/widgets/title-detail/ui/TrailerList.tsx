import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import type { CatalogPoster, TrailerVideo } from '@/entities/catalog'
import { TRAILER_MAX_INVENTORY, TRAILER_MAX_VISIBLE } from '@/entities/catalog'
import { Button, Carousel, LiveRegion } from '@/shared/ui'

import { TrailerItem } from './TrailerItem'

export const TRAILER_LIST_ID = 'trailer-video-list'

export interface TrailerListProps {
  readonly videos: readonly TrailerVideo[]
  readonly selectedId: string | undefined
  readonly playingVideoId: string | null
  readonly onSelect: (video: TrailerVideo) => void
  readonly artwork?: CatalogPoster | undefined
}

export const TrailerList = ({
  videos,
  selectedId,
  playingVideoId,
  onSelect,
  artwork,
}: TrailerListProps) => {
  const { t } = useTranslation()
  const [expanded, setExpanded] = useState(false)
  const [announcement, setAnnouncement] = useState('')
  const visibleCount = expanded ? TRAILER_MAX_INVENTORY : TRAILER_MAX_VISIBLE
  const visible = videos.slice(0, visibleCount)
  const hasMore = videos.length > TRAILER_MAX_VISIBLE

  const toggleExpanded = (): void => {
    setExpanded((current) => {
      const next = !current
      const nextCount = Math.min(videos.length, next ? TRAILER_MAX_INVENTORY : TRAILER_MAX_VISIBLE)
      setAnnouncement(
        next ? t('detail.trailers.list.expandedAnnouncement', { count: nextCount }) : ''
      )
      return next
    })
  }

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <Carousel label={t('detail.trailers.list.label')} listId={TRAILER_LIST_ID}>
        {visible.map((video) => (
          <TrailerItem
            key={video.id}
            video={video}
            selected={video.id === selectedId}
            playing={video.id === playingVideoId}
            onSelect={onSelect}
            artwork={artwork}
          />
        ))}
      </Carousel>
      {hasMore ? (
        <Button
          type="button"
          variant="secondary"
          aria-expanded={expanded}
          aria-controls={TRAILER_LIST_ID}
          onClick={toggleExpanded}
          className="w-fit"
        >
          {expanded ? t('detail.trailers.list.collapse') : t('detail.trailers.list.expand')}
        </Button>
      ) : null}
      <LiveRegion message={announcement} />
    </div>
  )
}
