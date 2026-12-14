import { useState } from 'react'
import { RouterProvider } from 'react-router'

import { ReadinessProvider } from '@/entities/readiness'
import { DocumentTitleProvider } from '@/shared/lib/documentTitle'

import { createAppRouter } from './routing/routes'
import { MotionProvider } from './providers/MotionProvider'
import { QueryClientProvider } from './providers/QueryClientProvider'

export const App = () => {
  const [router] = useState(createAppRouter)

  return (
    <QueryClientProvider>
      <ReadinessProvider>
        <DocumentTitleProvider>
          <MotionProvider>
            <RouterProvider router={router} />
          </MotionProvider>
        </DocumentTitleProvider>
      </ReadinessProvider>
    </QueryClientProvider>
  )
}
