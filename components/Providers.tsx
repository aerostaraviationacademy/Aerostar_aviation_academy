'use client'

import { Suspense, type ReactNode } from 'react'
import { ModalProvider } from '@/context/ModalProvider'
import ScrollToTop from '@/components/layout/ScrollToTop'

export default function Providers({ children }: { children: ReactNode }) {
  return (
    <ModalProvider>
      <Suspense fallback={null}>
        <ScrollToTop />
        {children}
      </Suspense>
    </ModalProvider>
  )
}
