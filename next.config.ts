import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  trailingSlash: false,
  // Allow phone / LAN preview to load /_next assets in dev
  allowedDevOrigins: [
    '192.168.1.18',
    '192.168.1.17',
    '192.168.1.14',
    '192.168.1.13',
    '192.168.1.11',
    '127.0.0.1',
    'localhost',
  ],
  async headers() {
    return [
      {
        // Files in public/ are served with no caching by default, so every
        // visit re-downloads them. Filenames here are stable but not hashed,
        // so this is a long cache rather than `immutable` — a replaced image
        // still goes live within the revalidate window.
        source: '/assets/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=2592000, stale-while-revalidate=86400',
          },
        ],
      },
    ]
  },
  async redirects() {
    return [
      {
        source: '/course-detail',
        destination: '/courses/cchm',
        permanent: false,
      },
      {
        source: '/article/:id',
        destination: '/blogs',
        permanent: false,
      },
    ]
  },
}

export default nextConfig
