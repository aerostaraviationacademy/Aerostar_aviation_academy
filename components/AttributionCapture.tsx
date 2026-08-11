'use client'

import { useEffect } from 'react'
import { captureLeadAttribution } from '@/utils/leadAttribution'

/**
 * Snapshots UTM / Meta click ids on first load so they survive the client-side
 * navigation between the ads landing and the course detail page.
 */
export default function AttributionCapture() {
  useEffect(() => {
    captureLeadAttribution()
  }, [])

  return null
}
