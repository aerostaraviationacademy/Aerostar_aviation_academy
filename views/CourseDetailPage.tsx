'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import PageLayout from '../components/layout/PageLayout'
import PreviewLink from '../components/layout/PreviewLink'
import { EnrollCtaLink } from '../components/ui/EnrollCtaButton'
import Chevron from '../components/ui/Chevron'
import CtaBanner from '../components/sections/CtaBanner'
import CurriculumAccordion from '../components/ui/CurriculumAccordion'
import GroundSubjectsAccordion from '../components/ui/GroundSubjectsAccordion'
import { getModuleGroupsForCourse } from '../data/courseModuleGroups'
import { getCourseById } from '../data/content'

type CourseDetailPageProps = {
  courseId: string
}

export default function CourseDetailPage({ courseId }: CourseDetailPageProps) {
  const router = useRouter()
  const course = courseId ? getCourseById(courseId) : undefined

  useEffect(() => {
    if (!course) {
      router.replace('/courses')
    }
  }, [course, router])

  if (!course) {
    return null
  }

  const moduleGroups = getModuleGroupsForCourse(course.id)

  return (
    <PageLayout>
      <section className="course-detail-hero stack-hero bg-primary-alt px-4 py-8 text-surface">
        <nav className="page-breadcrumb flex flex-wrap items-center gap-2 text-sm text-white/80 sm:text-base">
          <Link href="/" className="hover:text-white">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <Link href="/courses" className="hover:text-white">
            Courses
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-white">{course.code ?? course.title}</span>
        </nav>
        <span className="course-detail-hero__badge inline-block rounded bg-accent-gold px-3 py-2 text-sm font-semibold uppercase tracking-wide text-navy sm:text-[0.9375rem]">
          {course.programmeLabel}
        </span>
        <h1 className="course-detail-hero__title text-[1.75rem] font-bold leading-tight sm:text-[2rem]">
          {course.title}
        </h1>
        <p className="course-detail-hero__tagline text-description text-white/85">{course.tagline}</p>
      </section>

      <section className="stack-section px-4 py-8">
        <div className="programme-details-card stack-section-header-tight rounded-lg border border-border-alt bg-surface p-5 shadow-md sm:p-6">
          <h3 className="programme-details-card__title text-base font-bold text-navy sm:text-lg">
            Programme Details
          </h3>
          {[
            ...(course.code ? [['Course Code', course.code] as const] : []),
            ['Duration', course.duration],
            ['Schedule', course.schedule],
            ['Admission', 'Open 2026/27'],
            ['Fees Structure', 'Contact Now'],
          ].map(([label, value]) => (
            <div
              key={label}
              className="programme-details-card__row flex items-center justify-between gap-3 border-b border-border-alt py-3 last:border-b-0 sm:py-3.5"
            >
              <span className="programme-details-card__label shrink-0 text-sm text-muted sm:text-[0.9375rem]">
                {label}
              </span>
              {label === 'Fees Structure' ? (
                <PreviewLink
                  to="/#enquiry"
                  className="programme-details-card__value max-w-[58%] text-right text-sm font-semibold leading-snug text-primary hover:underline sm:text-[0.9375rem]"
                >
                  Contact Now
                </PreviewLink>
              ) : (
                <span className="programme-details-card__value max-w-[58%] text-right text-sm font-semibold leading-snug text-navy sm:text-[0.9375rem]">
                  {value}
                </span>
              )}
            </div>
          ))}
          <div className="course-card__cta-wrap">
            <EnrollCtaLink to="/apply">
              Enroll Now
              <Chevron className="ml-1.5" />
            </EnrollCtaLink>
          </div>
        </div>

        <h2 className="text-heading-md font-bold text-navy">{course.tagline}</h2>
        <p className="text-description leading-6 text-body">{course.overview}</p>
        {course.eligibility ? (
          <>
            <h3 className="text-heading-md font-bold text-navy">Eligibility</h3>
            <p className="text-description leading-6 text-body">{course.eligibility}</p>
          </>
        ) : null}
        {course.flightTraining ? (
          <>
            <h3 className="text-heading-md font-bold text-navy">Flight Training</h3>
            <p className="text-description leading-6 text-body">{course.flightTraining}</p>
          </>
        ) : null}
        {course.groundSubjects && course.groundSubjects.length > 0 ? (
          <>
            <h3 className="text-heading-md font-bold text-navy">Ground Subjects (DGCA Examinations)</h3>
            <GroundSubjectsAccordion subjects={course.groundSubjects} />
          </>
        ) : null}
        {moduleGroups.length > 0 ? (
          <>
            <h3 className="text-heading-md font-bold text-navy">Curriculum & Modules</h3>
            <CurriculumAccordion groups={moduleGroups} />
          </>
        ) : null}
      </section>
      <CtaBanner />
    </PageLayout>
  )
}
