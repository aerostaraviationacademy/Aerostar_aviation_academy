/**
 * Meta / UTM attribution capture.
 *
 * Ad clicks land on `/fasttrackcourses?utm_source=...&fbclid=...`, but the user
 * usually converts a page or two later — and client-side navigation drops the
 * query string. So we snapshot the params on first load and keep them in
 * sessionStorage (per tab, so two ads in two tabs stay separate) until submit.
 */

const STORAGE_KEY = 'aerostar.lead_attribution'

const TRACKED_PARAMS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
  'utm_id',
  'fbclid',
  'gclid',
  'msclkid',
] as const

export type LeadAttribution = {
  params: Record<string, string>
  landingPath: string
  referrer: string
  capturedAt: string
}

function readParams(search: string): Record<string, string> {
  const query = new URLSearchParams(search)
  const params: Record<string, string> = {}

  for (const key of TRACKED_PARAMS) {
    const value = query.get(key)
    if (value) params[key] = value
  }

  return params
}

/**
 * Snapshot attribution for this tab. Only overwrites an existing snapshot when
 * the current URL actually carries tracking params — so an ad click wins, but a
 * later organic page view inside the same session does not wipe it.
 */
export function captureLeadAttribution(): void {
  if (typeof window === 'undefined') return

  // Every storage access is guarded: in locked-down privacy modes even *reading*
  // sessionStorage throws, and this runs from an effect on the ad landing page —
  // an escaping error there would take the page down with it.
  try {
    const params = readParams(window.location.search)
    const hasParams = Object.keys(params).length > 0
    if (!hasParams && sessionStorage.getItem(STORAGE_KEY)) return

    const attribution: LeadAttribution = {
      params,
      landingPath: window.location.pathname,
      referrer: document.referrer,
      capturedAt: new Date().toISOString(),
    }

    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(attribution))
  } catch {
    // Private-mode / quota failures must never block the funnel.
  }
}

export function getLeadAttribution(): LeadAttribution {
  const empty: LeadAttribution = {
    params: {},
    landingPath: typeof window === 'undefined' ? '' : window.location.pathname,
    referrer: '',
    capturedAt: '',
  }

  if (typeof window === 'undefined') return empty

  try {
    const stored = sessionStorage.getItem(STORAGE_KEY)
    if (!stored) return empty
    return { ...empty, ...(JSON.parse(stored) as LeadAttribution) }
  } catch {
    return empty
  }
}
