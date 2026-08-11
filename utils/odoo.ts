/**
 * Minimal Odoo XML-RPC client — enough to create `crm.lead` records.
 *
 * Server-only. Never import this from a client component: it reads the API key
 * from the environment.
 *
 * No dependency, because the surface we need is small (authenticate, search,
 * create) and every value we send is a string, int, bool, list or dict. A full
 * XML-RPC library would be more code than this file.
 *
 * ## Mapping decisions (verified against the live instance)
 *
 * - **`type: 'opportunity'`**. The database holds 10,413 opportunities against
 *   282 leads, so the team works the opportunity pipeline. Creating `type:
 *   'lead'` records would drop submissions somewhere nobody looks.
 * - **`source_id` reuses the existing taxonomy**: Fast Track is paid Meta
 *   traffic so it maps to the existing `Meta` source; every other form maps to
 *   `Website`. Both records already exist — we create nothing.
 * - **`tag_ids` carries the funnel bucket**, which is what keeps the six
 *   buckets individually queryable (the requirement in
 *   docs/BACKEND_FAST_TRACK_COURSES.md). `source_id` alone cannot do this,
 *   since it only distinguishes Meta from Website.
 * - **`description` carries the page path**, plus course, city, message and the
 *   raw attribution, so a counsellor can see where the person submitted from.
 *
 * Taxonomy lookups are **fail-soft**: if a tag or campaign record cannot be
 * resolved, the lead is still created without it. Losing a paid lead over a
 * missing label would be a far worse outcome than an untagged lead.
 */

import type { LeadSource } from './leads'

const ODOO_URL = process.env.ODOO_URL?.replace(/\/+$/, '')
const ODOO_DATABASE = process.env.ODOO_DATABASE
const ODOO_USERNAME = process.env.ODOO_USERNAME
const ODOO_API_KEY = process.env.ODOO_API_KEY

export function isOdooConfigured(): boolean {
  return Boolean(ODOO_URL && ODOO_DATABASE && ODOO_USERNAME && ODOO_API_KEY)
}

/* ------------------------------------------------------------------ *
 * XML-RPC encoding
 * ------------------------------------------------------------------ */

type XmlValue = string | number | boolean | null | undefined | XmlValue[] | { [key: string]: XmlValue }

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    // Odoo rejects raw control characters; they can arrive via pasted input.
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '')
}

function encodeValue(value: XmlValue): string {
  if (value === null || value === undefined) return '<boolean>0</boolean>'
  if (typeof value === 'boolean') return `<boolean>${value ? 1 : 0}</boolean>`
  if (typeof value === 'number') {
    return Number.isInteger(value) ? `<int>${value}</int>` : `<double>${value}</double>`
  }
  if (typeof value === 'string') return `<string>${escapeXml(value)}</string>`
  if (Array.isArray(value)) {
    return `<array><data>${value.map((item) => `<value>${encodeValue(item)}</value>`).join('')}</data></array>`
  }
  const members = Object.entries(value)
    .filter(([, item]) => item !== undefined)
    .map(([key, item]) => `<member><name>${escapeXml(key)}</name><value>${encodeValue(item)}</value></member>`)
    .join('')
  return `<struct>${members}</struct>`
}

/** Odoo signals errors as a `<fault>` body with HTTP 200, so status is not enough. */
function firstFault(xml: string): string | null {
  if (!xml.includes('<fault>')) return null
  const message = xml.match(/<name>faultString<\/name>\s*<value>\s*<string>([\s\S]*?)<\/string>/)
  return (message?.[1] ?? 'unknown Odoo fault').trim().split('\n').slice(-1)[0] ?? 'unknown Odoo fault'
}

/**
 * Every call we make returns either an integer (uid, record id) or a list of
 * integers (search results), so pulling the first `<int>` covers all of them.
 */
function firstInt(xml: string): number | null {
  const match = xml.match(/<int>(-?\d+)<\/int>/)
  return match ? Number(match[1]) : null
}

async function xmlrpc(endpoint: 'common' | 'object', method: string, params: XmlValue[]): Promise<string> {
  // Encoding is stated explicitly in both places: names and messages arrive
  // with em dashes and non-Latin characters, and XML-RPC's UTF-8 default is
  // only a default — anything in the path is free to guess otherwise.
  const body =
    `<?xml version="1.0" encoding="UTF-8"?><methodCall><methodName>${method}</methodName><params>` +
    params.map((param) => `<param><value>${encodeValue(param)}</value></param>`).join('') +
    `</params></methodCall>`

  const response = await fetch(`${ODOO_URL}/xmlrpc/2/${endpoint}`, {
    method: 'POST',
    headers: { 'Content-Type': 'text/xml; charset=utf-8' },
    body,
    // Never let a slow CRM hold a visitor's form hostage.
    signal: AbortSignal.timeout(15_000),
  })

  if (!response.ok) {
    throw new Error(`Odoo ${endpoint}.${method} returned HTTP ${response.status}`)
  }

  const text = await response.text()
  const fault = firstFault(text)
  if (fault) throw new Error(`Odoo ${endpoint}.${method} fault: ${fault}`)

  return text
}

/* ------------------------------------------------------------------ *
 * Session
 * ------------------------------------------------------------------ */

let cachedUid: number | null = null
/** In-flight authenticate, so a burst of first requests logs in once, not N times. */
let pendingAuth: Promise<number> | null = null

async function authenticate(): Promise<number> {
  const xml = await xmlrpc('common', 'authenticate', [
    ODOO_DATABASE!,
    ODOO_USERNAME!,
    ODOO_API_KEY!,
    {},
  ])
  const uid = firstInt(xml)

  // Odoo answers `false` (not a fault) when the credentials are wrong.
  if (!uid) throw new Error('Odoo authentication failed — check ODOO_DATABASE, ODOO_USERNAME, ODOO_API_KEY')

  return uid
}

async function getUid(): Promise<number> {
  if (cachedUid !== null) return cachedUid

  if (!pendingAuth) {
    pendingAuth = authenticate().finally(() => {
      pendingAuth = null
    })
  }

  cachedUid = await pendingAuth
  return cachedUid
}

/** A cached uid can go stale if Odoo restarts or the key is rotated. */
function isAuthFault(error: unknown): boolean {
  const message = error instanceof Error ? error.message.toLowerCase() : ''
  return message.includes('access denied') || message.includes('session') || message.includes('expired')
}

/** Safe to run twice. Anything that writes is not on this list. */
const IDEMPOTENT_METHODS = new Set(['search', 'read', 'search_read', 'search_count', 'fields_get'])

async function execute(model: string, method: string, args: XmlValue[], kwargs: XmlValue = {}): Promise<string> {
  const run = async () => {
    const uid = await getUid()
    return xmlrpc('object', 'execute_kw', [ODOO_DATABASE!, uid, ODOO_API_KEY!, model, method, args, kwargs])
  }

  try {
    return await run()
  } catch (error) {
    // Retry reads only. `isAuthFault` is a substring test against server-supplied
    // fault text, so it cannot prove *where* the failure happened — a fault
    // raised after a `create` row was written (a post-create automation, a
    // MissingError, a proxy message that merely mentions "session") would
    // otherwise be retried and put a duplicate opportunity in the pipeline.
    //
    // A stale session still recovers without this: `createOdooLead` resolves
    // taxonomy with `search` calls first, and those retries refresh the uid
    // before the create runs.
    if (!isAuthFault(error) || !IDEMPOTENT_METHODS.has(method)) throw error
    cachedUid = null
    return run()
  }
}

/* ------------------------------------------------------------------ *
 * Taxonomy (utm.source / utm.medium / utm.campaign / crm.tag)
 * ------------------------------------------------------------------ */

/** Resolved ids are stable for the life of the process, so cache them. */
const taxonomyCache = new Map<string, number>()

const MAX_TAXONOMY_NAME = 64

/**
 * `=ilike` is a SQL LIKE underneath, so `%` and `_` in the search term are
 * wildcards. Campaign names arrive from the query string, where a visitor is
 * free to put either — unescaped, `utm_campaign=%` would match and attach the
 * first arbitrary campaign in the table.
 */
function escapeLike(value: string): string {
  return value.replace(/([\\%_])/g, '\\$1')
}

function sanitizeTaxonomyName(raw: string): string {
  return raw
    .replace(/[\x00-\x1F\x7F]/g, '')
    .trim()
    .slice(0, MAX_TAXONOMY_NAME)
}

/**
 * Finds a record by name.
 *
 * `create` must be false for **anything derived from client input**. UTM values
 * come off the query string, so a create-if-missing lookup lets a bot fill
 * `utm.campaign` with junk simply by varying `?utm_campaign=`. A shape check
 * does not save you — `campaign1`, `campaign2`, … all look perfectly valid — so
 * the only real defence is never creating from those values at all. Unmatched
 * campaigns still reach the CRM: they are written into the description text,
 * they just do not get a relational record. Create the campaign in Odoo and
 * subsequent leads link to it automatically.
 *
 * Returns `undefined` rather than throwing — callers treat taxonomy as
 * best-effort, since an unlabelled lead beats a lost one.
 */
async function resolveByName(
  model: string,
  rawName: string,
  { create }: { create: boolean },
): Promise<number | undefined> {
  const name = sanitizeTaxonomyName(rawName)
  if (!name) return undefined

  const cacheKey = `${model}:${name.toLowerCase()}`
  const cached = taxonomyCache.get(cacheKey)
  if (cached) return cached

  try {
    const found = firstInt(
      await execute(model, 'search', [[['name', '=ilike', escapeLike(name)]]], { limit: 1 }),
    )

    let id = found
    if (id === null) {
      if (!create) return undefined
      id = firstInt(await execute(model, 'create', [{ name }]))
    }

    if (id) {
      taxonomyCache.set(cacheKey, id)
      return id
    }
  } catch (error) {
    console.error(`[odoo] could not resolve ${model} "${name}"`, error)
  }
  return undefined
}

/**
 * Existing `utm.source` records on the instance already separate paid Meta
 * traffic from the website, so we reuse them instead of inventing a parallel
 * vocabulary. The funnel bucket itself goes on a tag.
 */
function utmSourceNameFor(source: LeadSource): string {
  return source === 'fast_track' ? 'Meta' : 'Website'
}

const BUCKET_TAGS: Record<LeadSource, string> = {
  fast_track: 'Fast Track',
  brochure: 'Brochure',
  placement_report: 'Placement Report',
  application: 'Application',
  contact: 'Contact',
  franchise: 'Franchise',
}

/* ------------------------------------------------------------------ *
 * Lead creation
 * ------------------------------------------------------------------ */

export type OdooLeadInput = {
  source: LeadSource
  formType?: string
  entryId?: string | null
  name?: string
  phone?: string
  email?: string
  pagePath?: string
  /** Absolute URL of the page the form was submitted from. */
  pageUrl?: string
  courseId?: string
  courseTitle?: string
  city?: string
  state?: string
  campusPreference?: string
  nearestAcademy?: string
  qualification?: string
  courseInterested?: string
  message?: string
  utm?: Record<string, string | undefined>
  attribution?: {
    params?: Record<string, string>
    landingPath?: string
    referrer?: string
    capturedAt?: string
  }
}

/**
 * `crm.lead.description` is an **HTML** field, not plain text. Newlines in it
 * collapse to spaces when Odoo renders the record, so the block has to be built
 * with `<br />` or the counsellor sees one run-on paragraph.
 *
 * Everything interpolated is HTML-escaped first. Submitted messages and course
 * names reach this field verbatim, and it is rendered in the Odoo backend —
 * unescaped `<` would be markup injected into your team's CRM. (The escaping
 * survives XML-RPC intact: `escapeXml` escapes it a second time on the wire and
 * Odoo's parser unwinds exactly one layer.)
 */
function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

/**
 * Human-readable block for the counsellor working the record.
 *
 * **Every submitted field is repeated here, including the ones that also go to
 * dedicated columns** (`contact_name`, `phone`, `email_from`, `city`). That
 * duplication is deliberate: this database's form view shows `partner_id`
 * ("Contact") rather than `contact_name`, and puts City on the Extra Info tab,
 * so a counsellor looking at the record sees blanks even though the data is
 * stored. Notes is on the main screen and always visible, so it is the one
 * place guaranteed to show the whole submission whatever the view is doing.
 *
 * The dedicated columns stay populated regardless — they are what filtering and
 * reporting run on.
 */
function buildDescription(lead: OdooLeadInput): string {
  const lines: string[] = []
  const add = (label: string, value?: string) => {
    if (value && value.trim()) lines.push(`${escapeHtml(label)}: ${escapeHtml(value.trim())}`)
  }

  lines.push('<b>Enquiry details</b>')
  add('Full Name', lead.name)
  add('Mobile', lead.phone)
  add('Email', lead.email)
  add('City', lead.city)
  add('State', lead.state)
  add('Campus Preference', lead.campusPreference)
  add('Nearest Academy', lead.nearestAcademy)
  add('Qualification', lead.qualification)
  add('Course', lead.courseTitle || lead.courseId)
  add('Course Interested', lead.courseInterested)

  if (lead.message?.trim()) {
    // The visitor's own line breaks need converting too, or a multi-line
    // message arrives as one unreadable run of text.
    lines.push('', '<b>Message</b>', escapeHtml(lead.message.trim()).replace(/\r?\n/g, '<br />'))
  }

  lines.push('', '<b>Source</b>')
  add('Submitted from', lead.pageUrl || lead.pagePath)
  add('Form', lead.formType)
  add('CTA', lead.entryId ?? undefined)

  const params = lead.attribution?.params ?? {}
  const attributionLines: string[] = []
  const addAttribution = (label: string, value?: string) => {
    if (value) attributionLines.push(`${escapeHtml(label)}: ${escapeHtml(value)}`)
  }
  for (const [key, value] of Object.entries(params)) addAttribution(key, value)
  addAttribution('landing page', lead.attribution?.landingPath)
  addAttribution('referrer', lead.attribution?.referrer)
  addAttribution('captured at', lead.attribution?.capturedAt)

  if (attributionLines.length > 0) {
    lines.push('', '<b>Attribution</b>', ...attributionLines)
  }

  // <br /> rather than \n — see the note on escapeHtml above.
  return lines.join('<br />')
}

/** Opportunity title — what the sales team sees in the pipeline list. */
function buildTitle(lead: OdooLeadInput): string {
  const who = lead.name?.trim() || lead.phone?.trim() || 'Website enquiry'
  const what = lead.courseTitle?.trim() || lead.courseInterested?.trim() || BUCKET_TAGS[lead.source]
  return `${what} — ${who}`
}

/**
 * Creates the opportunity. Throws when the record could not be created, so the
 * route can answer 502 and the visitor is prompted to retry rather than having
 * their submission silently dropped.
 */
export async function createOdooLead(lead: OdooLeadInput): Promise<number> {
  if (!isOdooConfigured()) {
    throw new Error('Odoo is not configured')
  }

  // `create: true` only for the two names this file controls. The UTM values
  // below are client-supplied and are looked up, never created.
  const [sourceId, mediumId, campaignId, bucketTagId] = await Promise.all([
    resolveByName('utm.source', utmSourceNameFor(lead.source), { create: true }),
    lead.utm?.medium ? resolveByName('utm.medium', lead.utm.medium, { create: false }) : undefined,
    lead.utm?.campaign ? resolveByName('utm.campaign', lead.utm.campaign, { create: false }) : undefined,
    resolveByName('crm.tag', BUCKET_TAGS[lead.source], { create: true }),
  ])

  const values: Record<string, XmlValue> = {
    // This database works opportunities, not leads — see the note at the top.
    type: 'opportunity',
    name: buildTitle(lead),
    contact_name: lead.name?.trim() || undefined,
    phone: lead.phone?.trim() || undefined,
    email_from: lead.email?.trim() || undefined,
    city: lead.city?.trim() || undefined,
    description: buildDescription(lead),
    source_id: sourceId,
    medium_id: mediumId,
    campaign_id: campaignId,
    // (6, 0, ids) is Odoo's "replace the whole set" command for x2many fields.
    tag_ids: bucketTagId ? [[6, 0, [bucketTagId]]] : undefined,
  }

  for (const key of Object.keys(values)) {
    if (values[key] === undefined) delete values[key]
  }

  const id = firstInt(await execute('crm.lead', 'create', [values]))
  if (!id) throw new Error('Odoo did not return an id for the created lead')

  return id
}

/** Forces the next call to re-authenticate — used after a failure. */
export function resetOdooSession(): void {
  cachedUid = null
}
