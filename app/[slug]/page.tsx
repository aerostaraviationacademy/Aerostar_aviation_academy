import { notFound } from 'next/navigation'
import ArticlePage from '@/views/ArticlePage'
import { blogPosts, getBlogBySlug } from '@/data/blogs'

type PageProps = {
  params: Promise<{ slug: string }>
}

export function generateStaticParams() {
  return blogPosts.map((post) => ({ slug: post.slug }))
}

export default async function Page({ params }: PageProps) {
  const { slug } = await params
  const post = getBlogBySlug(slug)

  if (!post) {
    notFound()
  }

  return <ArticlePage slug={slug} />
}
