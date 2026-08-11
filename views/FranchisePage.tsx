'use client'

import { usePathname } from 'next/navigation'
import { useState, type FormEvent } from 'react'
import FormSelect from '../components/ui/FormSelect'
import PageLayout from '../components/layout/PageLayout'
import { EnrollCtaButton, enrollCtaClassName } from '../components/ui/EnrollCtaButton'
import CtaBanner from '../components/sections/CtaBanner'
import HoneypotField from '../components/ui/HoneypotField'
import { PartnerTagGrid } from '../components/ui/PartnerMarquee'
import SectionLabel from '../components/ui/SectionLabel'
import { franchiseCopy } from '../data/content'
import { LEAD_HONEYPOT_FIELD, submitLead } from '../utils/leads'

export default function FranchisePage() {
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [hasError, setHasError] = useState(false)
  const pathname = usePathname()

  const scrollToEnquiry = () => {
    document.getElementById('partner-enquiry')?.scrollIntoView({ behavior: 'smooth' })
  }

  // Partner enquiries get their own `franchise` bucket — they are not course
  // leads and must not land with brochure or Fast Track traffic.
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget

    if (!form.checkValidity()) {
      form.reportValidity()
      return
    }
    if (isSubmitting) return

    const formData = new FormData(form)
    const readField = (field: string) => String(formData.get(field) ?? '').trim()

    setIsSubmitting(true)
    setHasError(false)

    try {
      await submitLead({
        entryId: null,
        formType: 'franchise',
        name: readField('name'),
        phone: readField('mobile'),
        email: readField('email'),
        pagePath: pathname,
        state: readField('state'),
        message: readField('message'),
        [LEAD_HONEYPOT_FIELD]: readField(LEAD_HONEYPOT_FIELD),
      })
      setIsSubmitted(true)
    } catch {
      setHasError(true)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <PageLayout>
      <section className="stack-hero bg-primary-alt px-4 py-8 text-surface">
        <h1 className="text-[1.75rem] font-bold">{franchiseCopy.hero.title}</h1>
        <p className="text-description max-w-[560px] leading-snug text-white/85 lg:max-w-[900px]">{franchiseCopy.hero.subCopy}</p>
        <EnrollCtaButton type="button" onClick={scrollToEnquiry}>
          {franchiseCopy.hero.cta}
        </EnrollCtaButton>
      </section>

      <section className="mobile-listing-section stack-section py-8">
        <div className="mobile-listing-section__intro">
          <SectionLabel>Branch Locations</SectionLabel>
        </div>
        <div className="branch-cards">
          {franchiseCopy.branches.map((branch) => (
            <div key={branch.name} className="branch-card rounded-2xl border border-border bg-surface p-6 shadow-md">
              <div className="branch-card__content">
                <div className="branch-card__title-row">
                  <span className="branch-card__marker" aria-hidden="true" />
                  <h3 className="branch-card__name font-bold text-navy">{branch.name}</h3>
                </div>
                <p className="branch-card__address text-description text-muted">{branch.address}</p>
              </div>
              <a
                href={`tel:${branch.phone.replace(/\s/g, '')}`}
                className="branch-card__phone flex min-h-12 items-center text-xs font-semibold text-primary"
              >
                {branch.phone}
              </a>
            </div>
          ))}
        </div>
      </section>

      <section className="stack-section px-4 py-10">
        <SectionLabel>Expanding Soon</SectionLabel>
        <PartnerTagGrid partners={franchiseCopy.availableStates} className="available-states-tags" />
      </section>

      <section id="partner-enquiry" className="stack-section bg-bg-grey px-4 py-8">
        <div className="stack-section-header text-center">
          <h2 className="text-heading-md font-bold text-navy">
            Partner with <span className="text-primary-alt">Us</span>
          </h2>
          <p className="text-description mx-auto max-w-[360px] text-muted-alt">{franchiseCopy.formIntro}</p>
        </div>
        {isSubmitted ? (
          <div className="admission-form mx-auto w-full max-w-[300px] stack-copy rounded-lg border border-border-alt bg-surface p-4 text-center shadow-md">
            <p className="text-description text-body">Thank you — download your brochure below.</p>
            <a
              href={franchiseCopy.brochureUrl}
              download
              className={`${enrollCtaClassName} partner-brochure-download`}
            >
              Download Brochure
            </a>
          </div>
        ) : (
          <form
            className="admission-form admission-form--grid mx-auto w-full max-w-[300px] stack-form rounded-lg border border-border-alt bg-surface p-4 shadow-md"
            onSubmit={handleSubmit}
          >
            <HoneypotField />
            {[
              { label: 'Name *', placeholder: 'Your full name', type: 'text', name: 'name' },
              { label: 'Email *', placeholder: 'your@email.com', type: 'email', name: 'email' },
              { label: 'Mobile Number *', placeholder: '+91', type: 'tel', name: 'mobile' },
            ].map((field) => (
              <label key={field.label} className="stack-field block">
                <span className="text-xs font-semibold text-navy">{field.label}</span>
                <input
                  type={field.type}
                  name={field.name}
                  required
                  placeholder={field.placeholder}
                  className="min-h-10 w-full rounded-lg border border-border-alt bg-bg-grey px-3 text-xs text-placeholder outline-none focus:border-primary"
                />
              </label>
            ))}
            <label className="stack-field block">
              <span className="text-xs font-semibold text-navy">State *</span>
              <FormSelect
                name="state"
                defaultValue=""
                placeholder="Select state"
                required
                options={franchiseCopy.availableStates.map((state) => ({
                  value: state,
                  label: state,
                }))}
              />
            </label>
            <label className="stack-field block">
              <span className="text-xs font-semibold text-navy">Message</span>
              <textarea
                name="message"
                rows={3}
                placeholder="Your message"
                className="w-full rounded-lg border border-border-alt bg-bg-grey px-3 py-2 text-xs text-placeholder outline-none focus:border-primary"
              />
            </label>
            {hasError ? (
              <p className="admission-form__error" role="alert">
                Something went wrong sending your details. Please try again.
              </p>
            ) : null}
            <EnrollCtaButton type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Submitting…' : 'Submit Now'}
            </EnrollCtaButton>
          </form>
        )}
      </section>

      <CtaBanner />
    </PageLayout>
  )
}