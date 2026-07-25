import Link from 'next/link'

export default function NotFound() {
  return (
    <main className="px-4 py-16 text-center">
      <h1 className="text-heading-lg font-bold text-navy">Page not found</h1>
      <p className="mt-2 text-body text-muted">The page you requested does not exist.</p>
      <Link href="/" className="mt-6 inline-block font-semibold text-primary">
        Back to home
      </Link>
    </main>
  )
}
