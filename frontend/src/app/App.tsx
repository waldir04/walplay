import { useState } from 'react'
import { RouterProvider } from 'react-router'

import { ReadinessProvider } from '@/entities/readiness'
import { DocumentTitleProvider } from '@/shared/lib/documentTitle'

import { createAppRouter } from './routing/routes'
import { QueryClientProvider } from './providers/QueryClientProvider'

export const App = () => {
  const [router] = useState(createAppRouter)

  return (
    <QueryClientProvider>
      <ReadinessProvider>
        <DocumentTitleProvider>
          <RouterProvider router={router} />
        </DocumentTitleProvider>
      </ReadinessProvider>
    </QueryClientProvider>
  )
}
