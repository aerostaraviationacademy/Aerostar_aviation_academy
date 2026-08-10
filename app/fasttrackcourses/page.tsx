import type { Metadata } from 'next'
import HomePage from '@/views/HomePage'
import { fastTrackCourseNames, fastTrackHomepageCoursesCopy } from '@/data/content'

export const metadata: Metadata = {
  title: 'Fast Track Courses | Aerostar Aviation Academy',
  description:
    'Explore Aerostar Fast Track Certificate Programmes for professionals — F&B, Hotel, and Aviation & Airport Management courses.',
  robots: {
    index: false,
    follow: false,
  },
}

export default function Page() {
  return (
    <HomePage
      heroLeadEntryId="courses_placement"
      coursesCopy={fastTrackHomepageCoursesCopy}
      admissionCourseOptions={fastTrackCourseNames}
    />
  )
}
