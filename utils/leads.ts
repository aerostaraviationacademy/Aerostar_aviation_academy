/**
 * Lead payload shape + submit helper.
 *
 * See docs/BACKEND_FAST_TRACK_COURSES.md — Fast Track leads must reach the CRM
 * tagged `fast_track`, never in the generic brochure bucket.
 */

import type { LeadCaptureEntryId } from '../data/modalConfig'
import { getLeadAttribution, type LeadAttribution } from './leadAttribution'

export const FAST_TRACK_PATH_PREFIX = '/fasttrackcourses'

/**
 * Form field name of the spam trap rendered by `components/ui/HoneypotField`.
 * It doubles as the payload key so the two can never drift apart. Named like a
 * plausible real field so a bot has no reason to skip it, but not one of the
 * browser autofill tokens (name / email / tel / organization / address-*),
 * which would risk a genuine visitor tripping the trap.
 */
export const LEAD_HONEYPOT_FIELD = 'website'

export type LeadSource =
  | 'fast_track'
  | 'brochure'
  | 'placement_report'
  | 'application'
  | 'contact'
  | 'franchise'

/** `modal` = lead-capture modal (name/phone/email); `enquiry` = the long form. */
export type LeadFormType = 'modal' | 'enquiry' | 'apply' | 'contact' | 'franchise'

export type LeadCourseContext = {
  courseId: string
  courseTitle: string
}

/** The `utm` object in the documented API shape, unprefixed keys. */
export type LeadUtm = {
  source?: string
  medium?: string
  campaign?: string
  term?: string
  content?: string
  id?: string
}

export type LeadPayload = {
  source: LeadSource
  entryId: LeadCaptureEntryId | null
  formType: LeadFormType
  name: string
  phone: string
  email: string
  pagePath: string
  courseId?: string
  courseTitle?: string
  /** Enquiry-form-only fields. */
  nearestAcademy?: string
  qualification?: string
  courseInterested?: string
  message?: string
  /** Contact / apply / franchise fields. */
  city?: string
  campusPreference?: string
  state?: string
  /** Spam trap. Always empty from a real visitor; the route drops anything else. */
  [LEAD_HONEYPOT_FIELD]?: string
  /** Matches the documented API shape. Derived from `attribution.params`. */
  utm: LeadUtm
  /** Everything captured, including click ids (fbclid/gclid) and landing page. */
  attribution: LeadAttribution
}

/** `utm_campaign` → `campaign`, so the payload matches the documented shape. */
function toUtm(params: Record<string, string>): LeadUtm {
  const utm: LeadUtm = {}
  for (const [key, value] of Object.entries(params)) {
    if (key.startsWith('utm_')) {
      utm[key.slice(4) as keyof LeadUtm] = value
    }
  }
  return utm
}

/**
 * Pages whose own form is its own CRM bucket. Checked after the Fast Track
 * rules below, so a Fast Track path can never fall through into one of these.
 */
const PATH_SOURCES: Array<[string, LeadSource]> = [
  ['/franchise', 'franchise'],
  ['/contact', 'contact'],
  ['/apply', 'application'],
]

/**
 * Which CRM bucket a lead belongs to.
 *
 * Path prefix is the primary signal so anything served under
 * `/fasttrackcourses` is tagged `fast_track` regardless of which CTA opened it.
 * `courses_placement` is treated as Fast Track on any path too — its copy is
 * literally "Fast Track Courses", so it is a Fast Track lead wherever it fires.
 */
export function resolveLeadSource(
  pagePath: string,
  entryId: LeadCaptureEntryId | null,
): LeadSource {
  if (pagePath.startsWith(FAST_TRACK_PATH_PREFIX) || entryId === 'courses_placement') {
    return 'fast_track'
  }
  if (entryId === 'placements_placement') return 'placement_report'

  // Only when no lead-capture modal opened it — a brochure CTA on /contact is
  // still a brochure lead, and its entryId says so.
  if (!entryId) {
    const match = PATH_SOURCES.find(([prefix]) => pagePath.startsWith(prefix))
    if (match) return match[1]
  }

  return 'brochure'
}

const LEADS_ENDPOINT = process.env.NEXT_PUBLIC_LEADS_ENDPOINT || '/api/leads'

export type LeadSubmission = Omit<LeadPayload, 'source' | 'attribution' | 'utm'>

/** Fills in source + attribution, then POSTs. Throws when the lead was not stored. */
export async function submitLead(submission: LeadSubmission): Promise<void> {
  const attribution = getLeadAttribution()

  const payload: LeadPayload = {
    ...submission,
    source: resolveLeadSource(submission.pagePath, submission.entryId),
    utm: toUtm(attribution.params),
    attribution,
  }

  const response = await fetch(LEADS_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })

  if (!response.ok) {
    throw new Error(`Lead submission failed (${response.status})`)
  }
}
