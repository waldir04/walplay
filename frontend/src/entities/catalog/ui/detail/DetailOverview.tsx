import { useTranslation } from 'react-i18next'

import { ExpandableText } from '@/shared/ui'
import { OVERVIEW_PREVIEW_CODE_POINTS } from '@/shared/config/constants'

import type { TitleDetail } from '../../model/titleDetail'

export interface DetailOverviewProps {
  readonly detail: TitleDetail
}

/**
 * Synopsis-only block. The Overview section owns the target and accessible name;
 * this block never renders its own section wrapper, heading, or navigation target.
 */
export const DetailOverview = ({ detail }: DetailOverviewProps) => {
  const { t } = useTranslation()

  if (detail.overview === undefined || detail.overview.trim().length === 0) {
    return null
  }
  const tagline =
    detail.tagline !== undefined && detail.tagline.trim().length > 0 ? detail.tagline : undefined

  return (
    <div className="flex min-w-0 flex-col gap-2">
      {tagline === undefined ? null : (
        <p className="text-caption italic text-text-muted">{tagline}</p>
      )}
      <ExpandableText
        text={detail.overview}
        previewCodePoints={OVERVIEW_PREVIEW_CODE_POINTS}
        showMoreLabel={t('detail.overview.showMore')}
        showLessLabel={t('detail.overview.showLess')}
      />
    </div>
  )
}
