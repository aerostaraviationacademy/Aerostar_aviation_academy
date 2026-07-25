import { notFound } from 'next/navigation'

const devices = {
  mobile: { label: 'Mobile', width: 390, height: 844 },
  tablet: { label: 'Tablet', width: 768, height: 1024 },
} as const

type DeviceKey = keyof typeof devices

type PreviewPageProps = {
  params: Promise<{ device: string }>
}

export function generateStaticParams() {
  return Object.keys(devices).map((device) => ({ device }))
}

export default async function PreviewPage({ params }: PreviewPageProps) {
  const { device } = await params
  if (!(device in devices)) notFound()

  const config = devices[device as DeviceKey]

  return (
    <div
      style={{
        minHeight: '100dvh',
        margin: 0,
        background: '#0a0f2e',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 16,
        padding: '20px 16px 32px',
        boxSizing: 'border-box',
        fontFamily: 'system-ui, sans-serif',
      }}
    >
      <header
        style={{
          width: '100%',
          maxWidth: 960,
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 12,
          color: '#fff',
        }}
      >
        <p style={{ margin: 0, fontSize: 14, opacity: 0.85 }}>
          Aerostar Jet · {config.label} preview ({config.width}×{config.height})
        </p>
        <nav style={{ display: 'flex', gap: 8 }}>
          <a
            href="/preview/mobile"
            style={{
              padding: '8px 14px',
              borderRadius: 999,
              background: device === 'mobile' ? '#ffd600' : 'rgb(255 255 255 / 0.12)',
              color: device === 'mobile' ? '#0a0f2e' : '#fff',
              textDecoration: 'none',
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            Mobile
          </a>
          <a
            href="/preview/tablet"
            style={{
              padding: '8px 14px',
              borderRadius: 999,
              background: device === 'tablet' ? '#ffd600' : 'rgb(255 255 255 / 0.12)',
              color: device === 'tablet' ? '#0a0f2e' : '#fff',
              textDecoration: 'none',
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            Tablet
          </a>
          <a
            href="/"
            style={{
              padding: '8px 14px',
              borderRadius: 999,
              background: 'rgb(255 255 255 / 0.12)',
              color: '#fff',
              textDecoration: 'none',
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            Desktop
          </a>
        </nav>
      </header>

      <div
        style={{
          width: config.width,
          height: Math.min(config.height, typeof window === 'undefined' ? config.height : config.height),
          maxHeight: 'calc(100dvh - 100px)',
          borderRadius: 24,
          overflow: 'hidden',
          boxShadow: '0 24px 60px rgb(0 0 0 / 0.45)',
          border: '1px solid rgb(255 255 255 / 0.12)',
          background: '#fff',
          flexShrink: 0,
        }}
      >
        <iframe
          title={`Aerostar Jet ${config.label} preview`}
          src="/"
          style={{
            width: '100%',
            height: '100%',
            border: 0,
            display: 'block',
            background: '#fff',
          }}
        />
      </div>
    </div>
  )
}
