import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

import { Dialog } from '@/shared/ui'

export interface RecommendationExplanationDialogProps {
  readonly open: boolean
  readonly onClose: () => void
  readonly title: string
  readonly description: string
  readonly children: ReactNode
}

export const RecommendationExplanationDialog = ({
  open,
  onClose,
  title,
  description,
  children,
}: RecommendationExplanationDialogProps) => {
  const { t } = useTranslation()

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={title}
      description={description}
      closeLabel={t('recommendations.explanation.close')}
      visuallyHideDescription
    >
      {children}
    </Dialog>
  )
}
