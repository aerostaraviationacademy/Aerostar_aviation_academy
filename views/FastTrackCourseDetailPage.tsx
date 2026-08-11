'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import PageLayout from '../components/layout/PageLayout'
import PreviewLink from '../components/layout/PreviewLink'
import LeadCaptureButton from '../components/ui/LeadCaptureButton'
import CurriculumAccordion from '../components/ui/CurriculumAccordion'
import CtaBanner from '../components/sections/CtaBanner'
import { getFastTrackCourseById } from '../data/fastTrackCourses'

type FastTrackCourseDetailPageProps = {
  courseId: string
}

function BulletList({ items }: { items: readonly string[] }) {
  return (
    <ul className="mt-3 list-disc space-y-2 pl-5 text-description leading-6 text-body">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  )
}

export default function FastTrackCourseDetailPage({ courseId }: FastTrackCourseDetailPageProps) {
  const router = useRouter()
  const course = courseId ? getFastTrackCourseById(courseId) : undefined

  useEffect(() => {
    if (!course) {
      router.replace('/fasttrackcourses/courses')
    }
  }, [course, router])

  if (!course) {
    return null
  }

  return (
    <PageLayout>
      <section className="course-detail-hero stack-hero bg-primary-alt px-4 py-8 text-surface">
        <nav className="page-breadcrumb flex flex-wrap items-center gap-2 text-sm text-white/80 sm:text-base">
          <Link href="/fasttrackcourses" className="hover:text-white">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <Link href="/fasttrackcourses/courses" className="hover:text-white">
            Fast Track Courses
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-white">{course.title}</span>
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
          {(
            [
              ['Duration', course.duration],
              ['Mode', course.mode],
              ['Schedule', course.schedule],
              ['Designed For', course.designedFor],
              ['Admission', 'Open 2026/27'],
              ['Fees Structure', 'Contact Now'],
            ] as const
          ).map(([label, value]) => (
            <div
              key={label}
              className="programme-details-card__row flex items-center justify-between gap-3 border-b border-border-alt py-3 last:border-b-0 sm:py-3.5"
            >
              <span className="programme-details-card__label shrink-0 text-sm text-muted sm:text-[0.9375rem]">
                {label}
              </span>
              {label === 'Fees Structure' ? (
                <PreviewLink
                  to="/fasttrackcourses/#enquiry"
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
            <LeadCaptureButton
              entryId="courses_placement"
              course={{ courseId: course.id, courseTitle: course.title }}
            />
          </div>
        </div>

        <h2 className="text-heading-md font-bold text-navy">Program Overview</h2>
        <p className="text-description leading-6 text-body">{course.overview}</p>

        <h3 className="text-heading-md font-bold text-navy">Course Modules</h3>
        <CurriculumAccordion groups={course.modules} />

        <h3 className="text-heading-md font-bold text-navy">Industry Skills Covered</h3>
        <BulletList items={course.industrySkills} />

        <h3 className="text-heading-md font-bold text-navy">Placement Support</h3>
        <p className="text-description leading-6 text-body">
          Students enrolled in this program will receive comprehensive career assistance, including:
        </p>
        <BulletList items={course.placementSupport} />

        <h3 className="text-heading-md font-bold text-navy">Career Opportunities</h3>
        <p className="text-description leading-6 text-body">
          Upon successful completion, learners can apply for roles such as:
        </p>
        <BulletList items={course.careerOpportunities} />

        <h3 className="text-heading-md font-bold text-navy">Ideal For</h3>
        <BulletList items={course.idealFor} />

        <h3 className="text-heading-md font-bold text-navy">Certification</h3>
        <p className="text-description leading-6 text-body">{course.certification}</p>
      </section>
      <CtaBanner />
    </PageLayout>
  )
}
