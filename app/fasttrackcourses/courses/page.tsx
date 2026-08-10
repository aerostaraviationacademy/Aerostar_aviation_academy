import type { Metadata } from 'next'
import { Suspense } from 'react'
import FastTrackCoursesPage from '@/views/FastTrackCoursesPage'

export const metadata: Metadata = {
  title: 'Fast Track Courses | Aerostar Aviation Academy',
  description:
    'Browse all Aerostar Fast Track Certificate Programmes — F&B Management, Hotel Management, and Aviation & Airport Management.',
  robots: {
    index: false,
    follow: false,
  },
}

export default function Page() {
  return (
    <Suspense fallback={null}>
      <FastTrackCoursesPage />
    </Suspense>
  )
}
