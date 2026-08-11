'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState, type FormEvent } from 'react'
import PageLayout from '../components/layout/PageLayout'
import { EnrollCtaButton } from '../components/ui/EnrollCtaButton'
import FormSuccessMessage from '../components/ui/FormSuccessMessage'
import SectionLabel from '../components/ui/SectionLabel'
import CtaBanner from '../components/sections/CtaBanner'
import HoneypotField from '../components/ui/HoneypotField'
import { LocationIcon, WhatsappIcon } from '../components/ui/ContactIcons'
import { branches, contactCopy } from '../data/content'
import { LEAD_HONEYPOT_FIELD, submitLead } from '../utils/leads'

const CONTACT_FIELDS = [
  { label: 'Full Name *', placeholder: 'Your full name', name: 'fullName', type: 'text', required: true, autoComplete: 'name' },
  { label: 'Mobile Number *', placeholder: '+91', name: 'phone', type: 'tel', required: true, autoComplete: 'tel' },
  { label: 'Email Address', placeholder: 'your@email.com', name: 'email', type: 'email', required: false, autoComplete: 'email' },
  { label: 'City/Location', placeholder: 'Your city', name: 'city', type: 'text', required: false, autoComplete: 'address-level2' },
  { label: 'Campus Preference', placeholder: 'Select campus', name: 'campusPreference', type: 'text', required: false, autoComplete: 'off' },
] as const

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [hasError, setHasError] = useState(false)
  const pathname = usePathname()

  // Counsellor enquiries get their own `contact` bucket — kept out of the
  // brochure and Fast Track pipelines.
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitting) return

    const formData = new FormData(event.currentTarget)
    const readField = (field: string) => String(formData.get(field) ?? '').trim()

    setSubmitting(true)
    setHasError(false)

    try {
      await submitLead({
        entryId: null,
        formType: 'contact',
        name: readField('fullName'),
        phone: readField('phone'),
        email: readField('email'),
        pagePath: pathname,
        city: readField('city'),
        campusPreference: readField('campusPreference'),
        message: readField('message'),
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
      <section className="stack-hero bg-primary-alt px-4 py-8 text-surface">
        <SectionLabel>{contactCopy.overline}</SectionLabel>
        <h1 className="text-[1.75rem] font-bold">
          {contactCopy.heading} <span className="text-accent">{contactCopy.headingAccent}</span>
        </h1>
        <p className="text-description text-white/85">{contactCopy.description}</p>
      </section>

      <div className="contact-page-grid">
        <section className="contact-form-section stack-section bg-bg-grey px-4 py-10">
          <div className="stack-section-header-tight text-center">
            <p className="text-overline font-semibold uppercase tracking-widest text-primary-alt">
              Admission Open
            </p>
            <h2 className="text-heading-lg font-bold text-navy">
              Send Us a <span className="text-primary-alt">Message</span>
            </h2>
            <p className="text-description text-muted-alt">
              Tell us a little about yourself and our counsellors will reach out to guide you.
            </p>
          </div>
          {submitted ? (
            <div className="contact-form rounded-lg border border-border-alt bg-surface p-6 shadow-md">
              <FormSuccessMessage />
            </div>
          ) : (
          <form
            className="contact-form stack-form rounded-lg border border-border-alt bg-surface p-6 shadow-md"
            onSubmit={handleSubmit}
          >
            <HoneypotField />
            {CONTACT_FIELDS.map((field) => (
              <label key={field.label} className="stack-field block">
                <span className="text-xs font-semibold text-navy">{field.label}</span>
                <input
                  type={field.type}
                  name={field.name}
                  required={field.required}
                  autoComplete={field.autoComplete}
                  placeholder={field.placeholder}
                  className="min-h-12 w-full rounded-lg border border-border-alt bg-bg-grey px-3 text-xs text-placeholder outline-none focus:border-primary"
                />
              </label>
            ))}
            <label className="stack-field block">
              <span className="text-xs font-semibold text-navy">Message</span>
              <textarea
                rows={4}
                name="message"
                placeholder="Your message"
                className="w-full rounded-lg border border-border-alt bg-bg-grey px-3 py-3 text-xs text-placeholder outline-none focus:border-primary"
              />
            </label>
            {hasError ? (
              <p className="admission-form__error" role="alert">
                Something went wrong sending your details. Please try again.
              </p>
            ) : null}
            <EnrollCtaButton type="submit" disabled={submitting}>
              {submitting ? 'Submitting…' : 'Submit Now'}
            </EnrollCtaButton>
          </form>
          )}
          <p className="text-description text-center text-muted">
            Prefer a full application?{' '}
            <Link href="/apply" className="font-semibold text-primary">
              Apply for admission
            </Link>
          </p>
        </section>

        <section className="contact-branches-section stack-section bg-bg-light px-4 py-10">
          <div className="stack-section-header">
            <SectionLabel>Our Branches</SectionLabel>
            <h2 className="text-heading-lg font-extrabold text-navy-deep">Visit Any of Our 5 Branches</h2>
          </div>
          <div className="branch-cards">
            {branches.map((branch) => (
              <div key={branch.city} className="branch-card rounded-2xl border border-border bg-surface p-6 shadow-md">
                <div className="branch-card__content">
                  <div className="branch-card__title-row">
                    <span className="branch-card__marker" aria-hidden="true" />
                    <h3 className="branch-card__name font-bold text-navy">{branch.city}</h3>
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

        <section className="contact-info-section stack-section px-4 py-10">
          <h2 className="text-heading-md font-bold text-navy">Contact</h2>
          <div className="contact-info-card stack-copy rounded-2xl border border-border bg-surface p-6 shadow-md">
            <div className="flex items-start gap-3">
              <LocationIcon className="mt-1 size-5 shrink-0 text-primary" />
              <div>
                <p className="text-xs font-semibold text-navy">Corporate Office</p>
                <p className="text-description text-muted">{contactCopy.corporateOffice}</p>
              </div>
            </div>
            <a
              href={`https://wa.me/${contactCopy.whatsapp.replace(/\D/g, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-12 items-center gap-3 text-xs font-semibold text-primary"
            >
              <WhatsappIcon className="size-5 shrink-0" />
              WhatsApp {contactCopy.whatsapp}
            </a>
            <a
              href={`mailto:${contactCopy.email}`}
              className="flex min-h-12 items-center text-xs font-semibold text-primary"
            >
              {contactCopy.email}
            </a>
          </div>
        </section>
      </div>

      <CtaBanner />
    </PageLayout>
  )
}
