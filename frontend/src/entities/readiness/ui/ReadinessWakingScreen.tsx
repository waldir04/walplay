import { useTranslation } from 'react-i18next'

import { WalplayLogo } from '@/shared/ui'

export const ReadinessWakingScreen = () => {
  const { t } = useTranslation()

  return (
    <section
      role="status"
      aria-live="polite"
      className="rounded-card border border-border bg-surface p-6 sm:p-8"
    >
      <WalplayLogo />
      <h2 className="mt-stack text-title text-text">{t('readiness.waking.title')}</h2>
      <p className="mt-2 max-w-prose text-text-muted">{t('readiness.waking.body')}</p>
      <div
        aria-hidden="true"
        className="mt-6 h-1.5 w-40 overflow-hidden rounded-full bg-surface-subtle"
      >
        <div className="h-full w-1/2 rounded-full bg-primary/60 motion-safe:animate-pulse motion-reduce:animate-none" />
      </div>
    </section>
  )
}
