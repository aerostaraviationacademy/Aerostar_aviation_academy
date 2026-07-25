'use client'

import { useEffect, useId, useState, type CSSProperties } from 'react'
import { usePathname } from 'next/navigation'
import usePreviewNavigate from '../../hooks/usePreviewNavigate'
import { CloseIcon } from '../ui/NavIcons'
import { navLinks, isNavLinkActive } from '../../data/content'
import PreviewLink from './PreviewLink'
import { EnrollCtaLink } from '../ui/EnrollCtaButton'

/** Keep in sync with --mobile-nav-duration in globals.css */
const MENU_MOTION_MS = 420

type MobileNavDrawerProps = {
  open: boolean
  onClose: () => void
}

export default function MobileNavDrawer({ open, onClose }: MobileNavDrawerProps) {
  const pathname = usePathname()
  const previewNavigate = usePreviewNavigate()
  const titleId = useId()
  const [mounted, setMounted] = useState(open)
  const [entered, setEntered] = useState(false)

  useEffect(() => {
    if (open) {
      setMounted(true)
      const frame = requestAnimationFrame(() => {
        requestAnimationFrame(() => setEntered(true))
      })
      return () => cancelAnimationFrame(frame)
    }

    setEntered(false)
    const timer = window.setTimeout(() => setMounted(false), MENU_MOTION_MS)
    return () => window.clearTimeout(timer)
  }, [open])

  useEffect(() => {
    if (!mounted) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [mounted, onClose])

  if (!mounted) return null

  const goHome = () => {
    onClose()
    previewNavigate('/')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const getDrawerLinkClassName = (href: string) =>
    `mobile-nav-drawer__link${isNavLinkActive(href, pathname) ? ' mobile-nav-drawer__link--active' : ''}`

  return (
    <div className="mobile-nav-root" data-open={entered ? 'true' : 'false'}>
      <div
        className="mobile-nav-backdrop"
        onClick={onClose}
        aria-hidden
      />
      <nav
        className="mobile-nav-drawer fixed right-0 top-0 z-[90] flex h-full w-[min(320px,85vw)] flex-col bg-surface"
        aria-labelledby={titleId}
        aria-modal="true"
        role="dialog"
      >
        <div className="flex min-h-12 items-center justify-between border-b border-border px-4">
          <span id={titleId} className="text-body-sm font-semibold text-navy">
            Menu
          </span>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex size-12 items-center justify-center rounded-lg text-navy"
            aria-label="Close menu"
          >
            <CloseIcon />
          </button>
        </div>
        <div className="mobile-nav-drawer__links flex flex-1 flex-col py-2">
          {navLinks.map((link, index) => {
            const isActive = isNavLinkActive(link.href, pathname)
            const style = { '--nav-link-i': index } as CSSProperties

            if (link.href === '/') {
              return (
                <PreviewLink
                  key={link.label}
                  to="/"
                  style={style}
                  onClick={(event) => {
                    event.preventDefault()
                    goHome()
                  }}
                  className={getDrawerLinkClassName(link.href)}
                  aria-current={isActive ? 'page' : undefined}
                >
                  {link.label}
                </PreviewLink>
              )
            }

            return (
              <PreviewLink
                key={link.label}
                to={link.href}
                style={style}
                onClick={onClose}
                className={getDrawerLinkClassName(link.href)}
                aria-current={isActive ? 'page' : undefined}
              >
                {link.label}
              </PreviewLink>
            )
          })}
        </div>
        <div className="mobile-nav-drawer__cta p-4">
          <EnrollCtaLink to="/apply" onClick={onClose}>
            Enroll Now
          </EnrollCtaLink>
        </div>
      </nav>
    </div>
  )
}
