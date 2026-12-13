import { render } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'

import { appRouteObjects } from '@/app/routing/routes'
import { MotionProvider } from '@/app/providers/MotionProvider'
import { QueryClientProvider, createQueryClient } from '@/app/providers/QueryClientProvider'
import { ReadinessProvider } from '@/entities/readiness'
import { DocumentTitleProvider } from '@/shared/lib/documentTitle'

export interface RenderAppOptions {
  readonly withReadiness?: boolean
}

export const renderApp = (
  initialEntries: string[] = ['/'],
  { withReadiness = false }: RenderAppOptions = {}
) => {
  const router = createMemoryRouter(appRouteObjects, { initialEntries })
  const queryClient = createQueryClient()
  const tree = (
    <DocumentTitleProvider>
      <RouterProvider router={router} />
    </DocumentTitleProvider>
  )
  const result = render(
    <QueryClientProvider client={queryClient}>
      <MotionProvider>
        {withReadiness ? <ReadinessProvider>{tree}</ReadinessProvider> : tree}
      </MotionProvider>
    </QueryClientProvider>
  )
  return { router, queryClient, ...result }
}
