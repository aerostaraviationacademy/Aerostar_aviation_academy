'use client'

import { useCallback, useEffect, useMemo } from 'react'
import Link from 'next/link'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import PageLayout from '../components/layout/PageLayout'
import CourseCard from '../components/ui/CourseCard'
import HorizontalScroll from '../components/ui/HorizontalScroll'
import LeadCaptureButton from '../components/ui/LeadCaptureButton'
import CtaBanner from '../components/sections/CtaBanner'
import {
  FAST_TRACK_CATEGORY_PARAM,
  fastTrackCourseCategories,
  fastTrackCourses,
  getFastTrackCourseCountByCategory,
  parseFastTrackCategoryParam,
  type FastTrackCategoryId,
  type FastTrackCourse,
} from '../data/content'

type ActiveCategory = 'all' | FastTrackCategoryId

const listingCategories = fastTrackCourseCategories.filter((category) => category.id !== 'all')
const HREF_BASE = '/fasttrackcourses/courses'

function getPrimaryCategory(course: FastTrackCourse): FastTrackCategoryId {
  for (const category of listingCategories) {
    if (course.categories.includes(category.id as FastTrackCategoryId)) {
      return category.id as FastTrackCategoryId
    }
  }

  return course.categories[0]
}

function isElementVisible(element: Element) {
  const style = window.getComputedStyle(element)
  return style.display !== 'none' && style.visibility !== 'hidden'
}

export default function FastTrackCoursesPage() {
  const searchParams = useSearchParams()
  const pathname = usePathname()
  const router = useRouter()
  const activeCategory = useMemo(
    () => parseFastTrackCategoryParam(searchParams.get(FAST_TRACK_CATEGORY_PARAM)),
    [searchParams]
  )

  const setActiveCategory = useCallback(
    (category: ActiveCategory) => {
      const next = new URLSearchParams(searchParams.toString())

      if (category === 'all') {
        next.delete(FAST_TRACK_CATEGORY_PARAM)
      } else {
        next.set(FAST_TRACK_CATEGORY_PARAM, category)
      }

      const query = next.toString()
      router.replace(query ? `${pathname}?${query}` : pathname)
    },
    [pathname, router, searchParams]
  )

  const groupedCoursesByCategory = useMemo(
    () =>
      listingCategories.map((category) => ({
        ...category,
        courses: fastTrackCourses.filter((course) => getPrimaryCategory(course) === category.id),
      })),
    []
  )

  const filteredCourses = useMemo(() => {
    if (activeCategory === 'all') return fastTrackCourses
    return fastTrackCourses.filter((course) => course.categories.includes(activeCategory))
  }, [activeCategory])

  const displayedCourseCount =
    activeCategory === 'all' ? fastTrackCourses.length : filteredCourses.length

  useEffect(() => {
    if (activeCategory === 'all') return

    const frame = requestAnimationFrame(() => {
      const filtersRoot = document.querySelector('.courses-filters')
      if (!filtersRoot) return

      const scrollRow = filtersRoot.querySelector('.course-categories-scroll')
      const wrapRow = filtersRoot.querySelector('.course-categories-wrap')
      const visibleRow =
        scrollRow && isElementVisible(scrollRow)
          ? scrollRow
          : wrapRow && isElementVisible(wrapRow)
            ? wrapRow
            : null

      if (!visibleRow) return

      const chip = visibleRow.querySelector<HTMLElement>(`[data-category-id="${activeCategory}"]`)
      if (!chip) return

      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      chip.scrollIntoView({
        inline: 'center',
        block: 'nearest',
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      })
    })

    return () => cancelAnimationFrame(frame)
  }, [activeCategory])

  return (
    <PageLayout>
      <section className="courses-hero-section stack-hero relative overflow-hidden bg-primary-alt py-8 text-surface">
        <div className="absolute -right-16 -top-16 size-48 rounded-full bg-white/8" />
        <div className="page-hero-layout relative">
          <div>
            <nav className="page-breadcrumb flex flex-wrap items-center gap-2 text-sm text-white/80 sm:text-base">
              <Link href="/fasttrackcourses" className="hover:text-white">
                Home
              </Link>
              <span aria-hidden="true">/</span>
              <span className="text-white">Fast Track Courses</span>
            </nav>
            <h1 className="text-[1.75rem] font-bold leading-tight tracking-tight">
              Fast Track Courses
            </h1>
            <p className="text-description max-w-[320px] leading-snug text-white/84 lg:max-w-[560px]">
              Explore our Fast Track Certificate Programmes for professionals. Select a category to
              narrow your search.
            </p>
            <LeadCaptureButton entryId="courses_placement" className="page-hero-cta-wrap" />
          </div>
        </div>
      </section>

      <section className="courses-listing-section stack-section bg-bg-grey">
        <div className="courses-filters relative min-w-0 stack-section-header-tight">
          <div className="course-categories-scroll">
            <div
              className="pointer-events-none absolute right-0 top-0 z-10 h-10 w-10 bg-gradient-to-l from-bg-grey to-transparent"
              aria-hidden
            />
            <HorizontalScroll ariaLabel="Browse Fast Track course categories" className="px-0">
              {fastTrackCourseCategories.map((category) => {
                const isActive = activeCategory === category.id
                const count = getFastTrackCourseCountByCategory(category.id)
                return (
                  <button
                    key={category.id}
                    type="button"
                    data-category-id={category.id}
                    onClick={() => setActiveCategory(category.id)}
                    className={`site-tag inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border px-1.5 py-0.5 text-xs font-medium leading-none shadow-sm ${
                      isActive
                        ? 'site-tag--selected border-primary bg-primary text-surface'
                        : 'border-border-alt bg-surface text-navy'
                    }`}
                  >
                    {category.label}
                    {category.id !== 'all' ? (
                      <span
                        className={`course-category-chip__count ${
                          isActive ? 'bg-surface text-primary' : 'bg-bg-avatar text-primary'
                        }`}
                      >
                        {count}
                      </span>
                    ) : null}
                  </button>
                )
              })}
            </HorizontalScroll>
          </div>

          <div className="course-categories-wrap hidden">
            {fastTrackCourseCategories.map((category) => {
              const isActive = activeCategory === category.id
              const count = getFastTrackCourseCountByCategory(category.id)
              return (
                <button
                  key={`wrap-${category.id}`}
                  type="button"
                  data-category-id={category.id}
                  onClick={() => setActiveCategory(category.id)}
                  className={`site-tag inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border px-1.5 py-0.5 text-xs font-medium leading-none shadow-sm ${
                    isActive
                      ? 'site-tag--selected border-primary bg-primary text-surface'
                      : 'border-border-alt bg-surface text-navy'
                  }`}
                >
                  {category.label}
                  {category.id !== 'all' ? (
                    <span
                      className={`course-category-chip__count ${
                        isActive ? 'bg-surface text-primary' : 'bg-bg-avatar text-primary'
                      }`}
                    >
                      {count}
                    </span>
                  ) : null}
                </button>
              )
            })}
          </div>

          <p className="courses-showing-count mt-[23px] text-left text-xs text-navy">
            {activeCategory === 'all' ? (
              'Showing all courses'
            ) : (
              <>
                Showing <span className="font-semibold">{displayedCourseCount} courses</span>
              </>
            )}
          </p>
        </div>

        {activeCategory === 'all' ? (
          groupedCoursesByCategory.map((section) =>
            section.courses.length > 0 ? (
              <div key={section.id} className="courses-category-section">
                <h2 className="courses-category-heading">{section.label}</h2>
                <div className="courses-grid">
                  {section.courses.map((course) => (
                    <CourseCard key={course.id} course={course} hrefBase={HREF_BASE} />
                  ))}
                </div>
              </div>
            ) : null
          )
        ) : (
          <div className="courses-grid">
            {filteredCourses.map((course) => (
              <CourseCard key={course.id} course={course} hrefBase={HREF_BASE} />
            ))}
          </div>
        )}
      </section>

      <CtaBanner />
    </PageLayout>
  )
}
