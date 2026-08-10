import { NextResponse } from 'next/server'
import { resolveLeadSource, type LeadPayload } from '@/utils/leads'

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

export async function POST(request: Request) {
  let body: Partial<LeadPayload>

  try {
    body = (await request.json()) as Partial<LeadPayload>
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON body' }, { status: 400 })
  }

  const missing = requiredFieldsFor(body.formType).filter(
    (field) => !String(body[field] ?? '').trim(),
  )
  if (missing.length > 0) {
    return NextResponse.json(
      { ok: false, error: `Missing required field(s): ${missing.join(', ')}` },
      { status: 400 },
    )
  }

  const pagePath = typeof body.pagePath === 'string' ? body.pagePath : ''
  const entryId = body.entryId ?? null

  const lead = {
    ...body,
    // Re-derived server-side: the CRM bucket is decided here, not by the client.
    source: resolveLeadSource(pagePath, entryId),
    id: crypto.randomUUID(),
    receivedAt: new Date().toISOString(),
    userAgent: request.headers.get('user-agent') ?? '',
  }

  const webhookUrl = process.env.LEADS_WEBHOOK_URL

  if (webhookUrl) {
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
        // Surface the failure so the visitor can retry rather than losing the lead.
        console.error('[leads] webhook rejected', lead.id, forwarded.status)
        return NextResponse.json({ ok: false, error: 'Lead not stored' }, { status: 502 })
      }
    } catch (error) {
      console.error('[leads] webhook unreachable', lead.id, error)
      return NextResponse.json({ ok: false, error: 'Lead not stored' }, { status: 502 })
    }
  } else {
    // No CRM wired yet — log so leads are at least recoverable from server output.
    console.info('[leads] captured (no LEADS_WEBHOOK_URL configured)', JSON.stringify(lead))
  }

  return NextResponse.json({ ok: true, id: lead.id, source: lead.source })
}
