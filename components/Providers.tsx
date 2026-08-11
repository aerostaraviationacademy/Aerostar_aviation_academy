'use client'

import { Suspense, type ReactNode } from 'react'
import { ModalProvider } from '@/context/ModalProvider'
import AttributionCapture from '@/components/AttributionCapture'
import ScrollToTop from '@/components/layout/ScrollToTop'

export default function Providers({ children }: { children: ReactNode }) {
  return (
    <ModalProvider>
      <AttributionCapture />
      <Suspense fallback={null}>
        <ScrollToTop />
        {children}
      </Suspense>
    </ModalProvider>
  )
}
