import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { CircleIconControl, InfoIcon } from '@/shared/ui'

import { RecommendationExplanationDialog } from './RecommendationExplanationDialog'

export const RecommendationExplanation = () => {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)

  return (
    <>
      <CircleIconControl
        as="button"
        icon={<InfoIcon />}
        label={t('recommendations.explanation.triggerLabel')}
        tooltip={t('recommendations.explanation.summary')}
        onClick={() => setOpen(true)}
      />
      <RecommendationExplanationDialog
        open={open}
        onClose={() => setOpen(false)}
        title={t('recommendations.explanation.summary')}
        description={t('recommendations.explanation.dialogDescription')}
      >
        <div className="flex max-w-prose flex-col gap-2 text-caption text-text-muted">
          <p>{t('recommendations.explanation.basis')}</p>
          <p>{t('recommendations.explanation.savedTitles')}</p>
          <p>{t('recommendations.explanation.noAi')}</p>
          <p>{t('recommendations.explanation.scope')}</p>
          <p>{t('recommendations.explanation.retention')}</p>
          <p>{t('recommendations.explanation.controls')}</p>
        </div>
      </RecommendationExplanationDialog>
    </>
  )
}
