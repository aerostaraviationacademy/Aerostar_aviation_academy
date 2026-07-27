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
