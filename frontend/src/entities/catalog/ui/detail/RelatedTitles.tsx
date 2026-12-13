import { Carousel } from '@/shared/ui'
import { SIMILAR_PREVIEW_LIMIT } from '@/shared/config/constants'

import type { CatalogItem } from '../../model/catalogItem'
import { CatalogCard } from '../CatalogCard'

export interface RelatedTitlesProps {
  readonly items: readonly CatalogItem[]
  readonly label: string
}

export const RelatedTitles = ({ items, label }: RelatedTitlesProps) => {
  const visible = items.slice(0, SIMILAR_PREVIEW_LIMIT)

  return (
    <Carousel label={label} landmark={false}>
      {visible.map((item) => (
        <li key={item.id} className="w-36 shrink-0 snap-start sm:w-40">
          <CatalogCard item={item} showRating={false} wrapTitle />
        </li>
      ))}
    </Carousel>
  )
}
