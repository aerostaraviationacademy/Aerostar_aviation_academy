'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

export default function ScrollToTop() {
  const pathname = usePathname()

  useEffect(() => {
    const hash = typeof window !== 'undefined' ? window.location.hash : ''

    if (hash) {
      const target = document.getElementById(hash.slice(1))
      if (target) {
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' })
        return
      }
    }

    window.scrollTo(0, 0)
  }, [pathname])

  return null
}
