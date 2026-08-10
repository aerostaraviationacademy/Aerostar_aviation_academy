import type { Metadata } from 'next'
import FastTrackCourseDetailPage from '@/views/FastTrackCourseDetailPage'
import { fastTrackCourses } from '@/data/content'

type PageProps = {
  params: Promise<{ courseId: string }>
}

export const metadata: Metadata = {
  title: 'Fast Track Course | Aerostar Aviation Academy',
  robots: {
    index: false,
    follow: false,
  },
}

export function generateStaticParams() {
  return fastTrackCourses.map((course) => ({ courseId: course.id }))
}

export default async function Page({ params }: PageProps) {
  const { courseId } = await params
  return <FastTrackCourseDetailPage courseId={courseId} />
}
