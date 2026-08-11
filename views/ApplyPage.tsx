'use client'

import { usePathname } from 'next/navigation'
import { useRef, useState, type FormEvent } from 'react'
import FormSelect from '../components/ui/FormSelect'
import HoneypotField from '../components/ui/HoneypotField'
import PageLayout from '../components/layout/PageLayout'
import { EnrollCtaButton } from '../components/ui/EnrollCtaButton'
import SectionLabel from '../components/ui/SectionLabel'
import { applyCopy, courses } from '../data/content'
import { triggerFileDownload } from '../utils/downloadFile'
import { LEAD_HONEYPOT_FIELD, submitLead } from '../utils/leads'

export default function ApplyPage() {
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [hasError, setHasError] = useState(false)
  const downloadedRef = useRef(false)
  const pathname = usePathname()

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitting) return

    // Fire the download before awaiting: a programmatic click after an `await`
    // falls outside the user-gesture window and browsers block it. The ref
    // stops a retry after a failed submit from downloading a second copy.
    if (!downloadedRef.current) {
      triggerFileDownload(applyCopy.brochureUrl, applyCopy.brochureFileName)
      downloadedRef.current = true
    }

    const formData = new FormData(event.currentTarget)
    const readField = (field: string) => String(formData.get(field) ?? '').trim()
    const courseId = readField('preferredCourse')

    setSubmitting(true)
    setHasError(false)

    try {
      await submitLead({
        entryId: null,
        formType: 'apply',
        name: readField('fullName'),
        phone: readField('phone'),
        email: readField('email'),
        pagePath: pathname,
        courseId,
        courseTitle: courses.find((course) => course.id === courseId)?.title,
        city: readField('city'),
        [LEAD_HONEYPOT_FIELD]: readField(LEAD_HONEYPOT_FIELD),
      })
      setSubmitted(true)
    } catch {
      setHasError(true)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <PageLayout>
      <section className="stack-section px-4 py-10">
        <div className="stack-section-header">
          <SectionLabel>{applyCopy.overline}</SectionLabel>
          <h1 className="text-heading-lg font-extrabold text-navy">{applyCopy.heading}</h1>
          <p className="apply-urgency-subheading">{applyCopy.urgencySubheading}</p>
        </div>
        {submitted ? (
          <p className="form-success-celebrate text-description leading-6 text-body" role="status">
            {applyCopy.successMessage}
          </p>
        ) : (
          <>
            <p className="text-description leading-6 text-body">{applyCopy.intro}</p>
            <form className="stack-form" onSubmit={handleSubmit}>
              <HoneypotField />
              <label className="stack-field block">
                <span className="text-xs font-semibold text-navy">Full name</span>
                <input
                  required
                  name="fullName"
                  autoComplete="name"
                  type="text"
                  className="min-h-12 w-full rounded-xl border border-border-alt px-4 text-xs outline-none focus:border-primary"
                />
              </label>
              <label className="stack-field block">
                <span className="text-xs font-semibold text-navy">Email</span>
                <input
                  required
                  name="email"
                  autoComplete="email"
                  type="email"
                  className="min-h-12 w-full rounded-xl border border-border-alt px-4 text-xs outline-none focus:border-primary"
                />
              </label>
              <label className="stack-field block">
                <span className="text-xs font-semibold text-navy">Phone</span>
                <input
                  required
                  name="phone"
                  autoComplete="tel"
                  type="tel"
                  className="min-h-12 w-full rounded-xl border border-border-alt px-4 text-xs outline-none focus:border-primary"
                />
              </label>
              <label className="stack-field block">
                <span className="text-xs font-semibold text-navy">Preferred course</span>
                <FormSelect
                  name="preferredCourse"
                  defaultValue={courses[0]?.id ?? ''}
                  options={courses.map((course) => ({
                    value: course.id,
                    label: course.title,
                  }))}
                />
              </label>
              <label className="stack-field block">
                <span className="text-xs font-semibold text-navy">City</span>
                <input
                  required
                  name="city"
                  autoComplete="address-level2"
                  type="text"
                  className="min-h-12 w-full rounded-xl border border-border-alt px-4 text-xs outline-none focus:border-primary"
                />
              </label>
              {hasError ? (
                <p className="admission-form__error" role="alert">
                  Something went wrong sending your details. Please try again.
                </p>
              ) : null}
              <EnrollCtaButton type="submit" disabled={submitting}>
                {submitting ? 'Submitting…' : applyCopy.submitLabel}
              </EnrollCtaButton>
            </form>
          </>
        )}
      </section>
    </PageLayout>
  )
}
