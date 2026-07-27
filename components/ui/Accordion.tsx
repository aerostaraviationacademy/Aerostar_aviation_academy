'use client'

import {
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type TransitionEvent,
} from 'react'

export type AccordionEntry = {
  id: string
  title: string
  badge?: string
  content: ReactNode
}

type AccordionProps = {
  entries: AccordionEntry[]
  defaultOpenIndex?: number | null
}

type AccordionPanelProps = {
  isOpen: boolean
  children: ReactNode
}

/**
 * Measured-height accordion panel. Avoids grid 0fr/1fr Safari glitches and
 * never animates padding — FAQ open/close stays visually stable.
 */
function AccordionPanel({ isOpen, children }: AccordionPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null)
  const innerRef = useRef<HTMLDivElement>(null)
  const firstRender = useRef(true)
  const [height, setHeight] = useState<number | 'auto'>(() => (isOpen ? 'auto' : 0))
  const [animating, setAnimating] = useState(false)

  useLayoutEffect(() => {
    const panel = panelRef.current
    const inner = innerRef.current
    if (!panel || !inner) return

    if (firstRender.current) {
      firstRender.current = false
      setHeight(isOpen ? 'auto' : 0)
      return
    }

    const from = panel.getBoundingClientRect().height
    const to = isOpen ? inner.scrollHeight : 0

    setAnimating(true)
    setHeight(from)

    const frame = requestAnimationFrame(() => {
      requestAnimationFrame(() => setHeight(to))
    })

    return () => cancelAnimationFrame(frame)
  }, [isOpen])

  const handleTransitionEnd = (event: TransitionEvent<HTMLDivElement>) => {
    if (event.target !== panelRef.current || event.propertyName !== 'height') return
    setAnimating(false)
    if (isOpen) setHeight('auto')
  }

  const style: CSSProperties = {
    height: height === 'auto' ? 'auto' : `${height}px`,
  }

  return (
    <div
      ref={panelRef}
      className={`accordion-panel${isOpen ? ' accordion-panel--open' : ''}${animating ? ' accordion-panel--animating' : ''}`}
      data-open={isOpen ? 'true' : 'false'}
      style={style}
      onTransitionEnd={handleTransitionEnd}
    >
      <div ref={innerRef} className="accordion-panel__content">
        {children}
      </div>
    </div>
  )
}

export function AccordionChevron({ open }: { open: boolean }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden
      className={`accordion-chevron${open ? ' accordion-chevron--open' : ''}`}
    >
      <path
        d="M4 6L8 10L12 6"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export default function Accordion({ entries, defaultOpenIndex = 0 }: AccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(defaultOpenIndex)

  if (entries.length === 0) return null

  return (
    <div className="accordion divide-y divide-border-alt/60 overflow-hidden rounded-lg border border-border-alt bg-surface">
      {entries.map((entry, index) => {
        const isOpen = openIndex === index

        return (
          <div key={entry.id} className={`accordion-item${isOpen ? ' accordion-item--open' : ''}`}>
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenIndex(isOpen ? null : index)}
              className="accordion-item__trigger flex w-full items-center justify-between gap-3 text-left"
            >
              <span className="accordion-item__title text-base font-semibold text-navy">{entry.title}</span>
              <span className="flex shrink-0 items-center gap-2">
                {entry.badge ? (
                  <span className="accordion-item__badge rounded border border-border-alt bg-bg-grey px-2.5 py-1 text-xs font-medium text-muted">
                    {entry.badge}
                  </span>
                ) : null}
                <AccordionChevron open={isOpen} />
              </span>
            </button>

            <AccordionPanel isOpen={isOpen}>
              <div className="accordion-item__body">{entry.content}</div>
            </AccordionPanel>
          </div>
        )
      })}
    </div>
  )
}
