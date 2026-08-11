import { NextResponse } from 'next/server'
import { LEAD_HONEYPOT_FIELD, resolveLeadSource, type LeadPayload } from '@/utils/leads'
import { createOdooLead, isOdooConfigured, resetOdooSession } from '@/utils/odoo'
import { checkRateLimit, clientIpFrom, recordSubmission } from '@/utils/rateLimit'

/**
 * Lead intake for both funnels — see docs/BACKEND_FAST_TRACK_COURSES.md.
 *
 * This is the integration seam, not the CRM. It validates, stamps the source,
 * and forwards to `LEADS_WEBHOOK_URL` when configured. Replace the forwarding
 * block with the real CRM call (and the Fast Track PDF fulfilment) when that
 * exists. To post somewhere else entirely, point `NEXT_PUBLIC_LEADS_ENDPOINT`
 * at it and this route stops being used.
 */

const REQUIRED_FIELDS = ['name', 'phone', 'email'] as const

/**
 * The contact form's "Email Address" field is optional by design (no asterisk),
 * so a contact lead may arrive with a phone only. Every other form marks all
 * three required in the UI.
 */
function requiredFieldsFor(formType: LeadPayload['formType'] | undefined) {
  return formType === 'contact'
    ? REQUIRED_FIELDS.filter((field) => field !== 'email')
    : REQUIRED_FIELDS
}

/**
 * A site-relative path and nothing else: one leading slash, no second slash, no
 * scheme, no `@`, no whitespace.
 *
 * This is load-bearing, not defensive tidying. `pagePath` is client-supplied
 * and gets concatenated onto our origin to build a link a counsellor is invited
 * to click. Unvalidated, `pagePath = "@evil.com/verify"` yields
 * `https://our-host.com@evil.com/verify`, which every browser resolves to
 * `evil.com` — a phishing link delivered inside a trusted CRM record.
 */
function safePagePath(raw: unknown): string {
  return typeof raw === 'string' && /^\/(?!\/)[^\s@]*$/.test(raw) ? raw : ''
}

/**
 * The client only knows its path. Rebuilding the absolute URL here means the
 * CRM record shows a link a counsellor can actually open. No site URL is
 * configured anywhere in the project, so it comes off the request — which is
 * why the host is checked too: `x-forwarded-host` is attacker-controllable on
 * any deployment that does not pin it.
 */
function absoluteUrlFor(request: Request, pagePath: string): string | undefined {
  if (!pagePath) return undefined

  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host')
  if (!host || !/^[a-zA-Z0-9.\-:]+$/.test(host)) return pagePath

  const protocol = request.headers.get('x-forwarded-proto') === 'http' ? 'http' : 'https'
  return `${protocol}://${host}${pagePath}`
}

export async function POST(request: Request) {
  // Spam control runs before anything else, so junk never reaches the CRM and
  // costs us no more than a header read.
  const clientIp = clientIpFrom(request.headers)
  const rateLimit = checkRateLimit(clientIp)

  if (!rateLimit.allowed) {
    return NextResponse.json(
      { ok: false, error: 'Too many submissions. Please try again in a few minutes.' },
      { status: 429, headers: { 'Retry-After': String(rateLimit.retryAfter) } },
    )
  }

  let body: Partial<LeadPayload>

  try {
    body = (await request.json()) as Partial<LeadPayload>
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON body' }, { status: 400 })
  }

  // Stripped here so the honeypot never reaches the CRM payload.
  const { [LEAD_HONEYPOT_FIELD]: honeypot, ...submission } = body

  const pagePath = safePagePath(submission.pagePath)
  const entryId = submission.entryId ?? null
  const source = resolveLeadSource(pagePath, entryId)

  // A real visitor cannot see the trap field, so anything in it is a bot.
  // Answer as if it succeeded — a 4xx here just tells the bot which field gave
  // it away. Checked before validation so bots learn nothing from that either.
  //
  // The full submission is logged because this is the one branch that discards
  // data while telling the visitor it worked. `autoComplete="off"` is a hint
  // browsers and password managers are free to ignore, so a genuine lead can
  // land here; without the log it would be gone with no trace at all.
  if (String(honeypot ?? '').trim()) {
    console.warn('[leads] honeypot triggered, dropping submission', clientIp, JSON.stringify(submission))
    return NextResponse.json({ ok: true, id: crypto.randomUUID(), source })
  }

  const missing = requiredFieldsFor(submission.formType).filter(
    (field) => !String(submission[field] ?? '').trim(),
  )
  if (missing.length > 0) {
    return NextResponse.json(
      { ok: false, error: `Missing required field(s): ${missing.join(', ')}` },
      { status: 400 },
    )
  }

  // Counted only now that the submission is genuine and about to reach the CRM
  // — see the note in utils/rateLimit.ts on why spam must not consume quota.
  recordSubmission(clientIp)

  const lead = {
    ...submission,
    // Re-derived server-side: the CRM bucket is decided here, not by the client.
    source,
    id: crypto.randomUUID(),
    receivedAt: new Date().toISOString(),
    userAgent: request.headers.get('user-agent') ?? '',
  }

  const webhookUrl = process.env.LEADS_WEBHOOK_URL

  if (isOdooConfigured()) {
    try {
      const odooId = await createOdooLead({
        ...submission,
        source,
        // The validated path, not `submission.pagePath` — the CRM must never
        // show the raw client value, which `buildDescription` would otherwise
        // fall back to when the URL could not be built.
        pagePath,
        pageUrl: absoluteUrlFor(request, pagePath),
      })
      console.info('[leads] created in Odoo', { id: lead.id, odooId, source })
    } catch (error) {
      // Log the whole lead, not just its id: if Odoo is down and the visitor
      // never retries, the server log is the only place it still exists.
      resetOdooSession()
      console.error('[leads] Odoo create failed', error, JSON.stringify(lead))
      return NextResponse.json({ ok: false, error: 'Lead not stored' }, { status: 502 })
    }
  } else if (webhookUrl) {
    try {
      const forwarded = await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(process.env.LEADS_WEBHOOK_TOKEN
            ? { Authorization: `Bearer ${process.env.LEADS_WEBHOOK_TOKEN}` }
            : {}),
        },
        body: JSON.stringify(lead),
      })

      if (!forwarded.ok) {
        // Surface the failure so the visitor can retry rather than losing the
        // lead, and log the whole thing so it stays recoverable if they don't.
        console.error('[leads] webhook rejected', forwarded.status, JSON.stringify(lead))
        return NextResponse.json({ ok: false, error: 'Lead not stored' }, { status: 502 })
      }
    } catch (error) {
      console.error('[leads] webhook unreachable', error, JSON.stringify(lead))
      return NextResponse.json({ ok: false, error: 'Lead not stored' }, { status: 502 })
    }
  } else {
    // No CRM wired yet — log so leads are at least recoverable from server output.
    console.info('[leads] captured (no Odoo or webhook configured)', JSON.stringify(lead))
  }

  return NextResponse.json({ ok: true, id: lead.id, source: lead.source })
}
