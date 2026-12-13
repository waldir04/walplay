import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { renderWithProviders } from '@/test/renderWithProviders'

import { ReadinessFailureScreen } from './ReadinessFailureScreen'
import { ReadinessWakingScreen } from './ReadinessWakingScreen'

const ENGLISH = {
  title: 'Starting Walplay',
  body: "The free server sleeps after a few minutes of inactivity. We're waking it up; the first load can take up to a minute.",
  failure: "We couldn't start the app. Try again.",
}

const SPANISH = {
  title: 'Iniciando Walplay',
  body: 'El servidor gratuito se suspende tras unos minutos sin actividad. Estamos iniciándolo; la primera carga puede tardar hasta un minuto.',
  failure: 'No pudimos iniciar la aplicación. Vuelve a intentarlo.',
}

describe('readiness localization', () => {
  it.each([
    ['en', ENGLISH],
    ['es', SPANISH],
  ] as const)('renders the exact %s waking copy', async (locale, copy) => {
    await renderWithProviders(<ReadinessWakingScreen />, { locale })

    expect(screen.getByRole('heading', { level: 2, name: copy.title })).toBeVisible()
    expect(screen.getByText(copy.body)).toBeVisible()
  })

  it.each([
    ['en', ENGLISH],
    ['es', SPANISH],
  ] as const)('renders the exact %s failure copy', async (locale, copy) => {
    await renderWithProviders(<ReadinessFailureScreen phase="failed" onRetry={() => undefined} />, {
      locale,
    })

    expect(screen.getByText(copy.failure)).toBeVisible()
  })
})
