import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

import { Dialog } from '@/shared/ui'

export interface DisclosureDialogProps {
  readonly open: boolean
  readonly onClose: () => void
  readonly title: string
  readonly description: string
  readonly children: ReactNode
}

/**
 * One reusable disclosure surface for both the YouTube disclosure and the
 * JustWatch disclaimer. Content and links stay owned by the caller.
 */
export const DisclosureDialog = ({
  open,
  onClose,
  title,
  description,
  children,
}: DisclosureDialogProps) => {
  const { t } = useTranslation()

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={title}
      description={description}
      closeLabel={t('detail.disclosures.close')}
    >
      <div className="flex max-w-prose flex-col gap-2 text-caption text-text-muted">{children}</div>
    </Dialog>
  )
}
