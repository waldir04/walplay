import { useTranslation } from 'react-i18next'

import type { CatalogPoster, TrailerVideo } from '@/entities/catalog'
import { Carousel } from '@/shared/ui'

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

  if (videos.length === 0) {
    return null
  }

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <Carousel label={t('detail.trailers.list.label')} listId={TRAILER_LIST_ID}>
        {videos.map((video) => (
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
    </div>
  )
}
