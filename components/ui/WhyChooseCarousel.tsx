import { useEffect, useRef, useState } from 'react'
import type { WhyChooseItem } from '../../data/content'

type WhyChooseCardProps = {
  item: WhyChooseItem
  className?: string
  compact?: boolean
}

function WhyChooseCard({ item, className = '', compact = false }: WhyChooseCardProps) {
  return (
    <article
      className={`why-choose-card rounded-2xl border border-white/16 bg-white/8 ${
        compact ? 'why-choose-card--compact p-4' : 'p-6'
      } ${className}`.trim()}
    >
      <div
        className={`why-choose-card__icon flex shrink-0 items-center justify-center rounded-xl bg-accent ${
          compact ? 'size-11' : 'size-14 rounded-2xl'
        }`}
      >
        <img alt="" className={compact ? 'size-5' : 'size-6'} aria-hidden src={item.icon} />
      </div>
      <div className="why-choose-card__body">
        <h4
          className={`why-choose-card__title font-bold text-surface ${
            compact ? 'text-sm leading-snug' : 'text-heading-md'
          }`}
        >
          {item.title[0]}
          <br />
          {item.title[1]}
        </h4>
        <p
          className={`why-choose-card__description text-white/82 ${
            compact ? 'text-[11px] leading-relaxed' : 'text-description'
          }`}
        >
          {item.description}
        </p>
      </div>
    </article>
  )
}

function getSlideWidth(scroller: HTMLDivElement) {
  return scroller.clientWidth
}

function getPhysicalIndex(scroller: HTMLDivElement, slideCount: number) {
  const width = getSlideWidth(scroller)
  if (width <= 0 || slideCount <= 0) return 0
  return Math.max(0, Math.min(slideCount - 1, Math.round(scroller.scrollLeft / width)))
}

function getLogicalIndex(physicalIndex: number, itemCount: number) {
  if (itemCount <= 0) return 0
  return ((physicalIndex % itemCount) + itemCount) % itemCount
}

type WhyChooseCarouselProps = {
  items: WhyChooseItem[]
}

export default function WhyChooseCarousel({ items }: WhyChooseCarouselProps) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const activeIndexRef = useRef(0)
  const itemCount = items.length
  // Triple track: sit in the middle copy so last→first jumps without reversing.
  const loopItems = itemCount > 0 ? [...items, ...items, ...items] : []
  const isJumping = useRef(false)
  const settleTimeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => {
    activeIndexRef.current = activeIndex
  }, [activeIndex])

  useEffect(() => {
    const scroller = scrollRef.current
    if (!scroller || itemCount <= 0) return

    const jumpToPhysical = (physicalIndex: number) => {
      const width = getSlideWidth(scroller)
      if (width <= 0) return
      isJumping.current = true
      scroller.style.scrollSnapType = 'none'
      scroller.scrollLeft = physicalIndex * width
      // Two frames so layout applies before snap is re-enabled
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          scroller.style.scrollSnapType = ''
          isJumping.current = false
        })
      })
    }

    const snapToNearest = () => {
      if (isJumping.current) return
      const width = getSlideWidth(scroller)
      if (width <= 0) return
      const index = Math.round(scroller.scrollLeft / width)
      const target = index * width
      if (Math.abs(scroller.scrollLeft - target) <= 1) return false
      // Instant correction — smooth here fights native snap and feels rubbery
      scroller.style.scrollSnapType = 'none'
      scroller.scrollLeft = target
      requestAnimationFrame(() => {
        scroller.style.scrollSnapType = ''
      })
      return true
    }

    const normalizeLoop = () => {
      if (isJumping.current) return

      const physical = getPhysicalIndex(scroller, itemCount * 3)
      const logical = getLogicalIndex(physical, itemCount)
      setActiveIndex(logical)
      activeIndexRef.current = logical

      if (physical < itemCount) {
        jumpToPhysical(physical + itemCount)
      } else if (physical >= itemCount * 2) {
        jumpToPhysical(physical - itemCount)
      }
    }

    const settle = () => {
      if (isJumping.current) return
      snapToNearest()
      normalizeLoop()
    }

    const onScroll = () => {
      if (isJumping.current) return
      const physical = getPhysicalIndex(scroller, itemCount * 3)
      const logical = getLogicalIndex(physical, itemCount)
      setActiveIndex(logical)
      activeIndexRef.current = logical

      // Fallback for browsers without scrollend — wait until momentum ends
      if (settleTimeout.current) clearTimeout(settleTimeout.current)
      settleTimeout.current = setTimeout(settle, 140)
    }

    const onScrollEnd = () => {
      if (settleTimeout.current) clearTimeout(settleTimeout.current)
      settle()
    }

    jumpToPhysical(itemCount)
    setActiveIndex(0)
    activeIndexRef.current = 0

    const resizeObserver = new ResizeObserver(() => {
      const logical = activeIndexRef.current
      jumpToPhysical(itemCount + logical)
    })
    resizeObserver.observe(scroller)

    scroller.addEventListener('scroll', onScroll, { passive: true })
    scroller.addEventListener('scrollend', onScrollEnd)

    return () => {
      if (settleTimeout.current) clearTimeout(settleTimeout.current)
      scroller.removeEventListener('scroll', onScroll)
      scroller.removeEventListener('scrollend', onScrollEnd)
      resizeObserver.disconnect()
    }
  }, [itemCount])

  const marqueeLoop = [...items, ...items]

  return (
    <>
      <div className="why-choose-carousel-wrap">
        <div className="overflow-x-hidden">
          <div
            ref={scrollRef}
            role="region"
            aria-label="Why choose Aerostar features"
            aria-roledescription="carousel"
            className="why-choose-carousel"
          >
            {loopItems.map((item, index) => (
              <div
                key={`${item.title.join(' ')}-${index}`}
                className="why-choose-carousel__slide"
              >
                <WhyChooseCard item={item} compact className="why-choose-carousel__card" />
              </div>
            ))}
          </div>
        </div>
        <div
          className="carousel-dots flex items-center justify-center gap-2"
          role="tablist"
          aria-label="Feature carousel pagination"
        >
          {items.map((item, index) => (
            <span
              key={item.title.join(' ')}
              role="tab"
              aria-selected={index === activeIndex}
              aria-label={`Feature ${index + 1} of ${items.length}`}
              className={`size-2 rounded-full transition-colors ${
                index === activeIndex ? 'bg-[#FFC629]' : 'bg-white/40'
              }`}
            />
          ))}
        </div>
      </div>

      <div className="why-choose-marquee-wrap overflow-hidden">
        <div className="why-choose-marquee-track">
          <div className="scroll-row animate-why-choose-marquee flex w-max flex-nowrap gap-4 px-4">
            {marqueeLoop.map((item, index) => (
              <WhyChooseCard
                key={`${item.title.join(' ')}-${index}`}
                item={item}
                compact
                className="why-choose-marquee-card w-[17rem] max-w-[17rem] shrink-0"
              />
            ))}
          </div>
        </div>
      </div>
    </>
  )
}
