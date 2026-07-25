import CourseDetailPage from '@/views/CourseDetailPage'

type PageProps = {
  params: Promise<{ courseId: string }>
}

export default async function Page({ params }: PageProps) {
  const { courseId } = await params
  return <CourseDetailPage courseId={courseId} />
}
