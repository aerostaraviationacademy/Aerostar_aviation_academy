'use client'

import Link from 'next/link'
import type { Course, FastTrackCourse } from '../../data/content'

type CourseCardProps = {
  course: Course | FastTrackCourse
  /** Detail URL base — default `/courses` */
  hrefBase?: string
}

export default function CourseCard({ course, hrefBase = '/courses' }: CourseCardProps) {
  const detailHref = `${hrefBase}/${course.id}`
  const displayTitle = 'code' in course && course.code ? `${course.title} (${course.code})` : course.title
  const code = 'code' in course ? course.code : undefined
  const image = course.image

  return (
    <article className="course-card" data-course-id={course.id}>
      <Link
        href={detailHref}
        className="course-card__stretched-link"
        aria-label={`View ${displayTitle}`}
      />
      <div className="course-card__media">
        {image ? (
          <img
            alt={course.title}
            className="course-card__image"
            src={image}
            loading="lazy"
            decoding="async"
          />
        ) : null}
      </div>

      <div className="course-card__body">
        <div className="course-card__content">
          <div className="course-card__title-row">
            <h3 className="course-card__title">
              <span className="course-card__title-text">{course.title}</span>
              {code ? <span className="course-card__title-code">({code})</span> : null}
            </h3>
            <span className="course-card__duration">{course.duration}</span>
          </div>
          <p className="course-card__description">{course.description}</p>
        </div>
        <div className="course-card__cta-wrap">
          <Link href={detailHref} className="course-card__cta">
            View more
          </Link>
        </div>
      </div>
    </article>
  )
}
