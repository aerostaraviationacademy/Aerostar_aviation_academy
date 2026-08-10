# Implementation plan — Aerostar Aviation Academy

Two halves: **Part 1** is what was built and why it is shaped that way (read this
before changing the lead pipeline). **Part 2** is the step-by-step plan for
everything still open.

Status of each item: [TASKS.md](./TASKS.md). Funnel contract:
[BACKEND_FAST_TRACK_COURSES.md](./BACKEND_FAST_TRACK_COURSES.md).

---

# Part 1 — What is implemented

## The problem being solved

Two funnels share one site and must never mix:

- **Certificate courses** (`/`, `/courses`) — organic traffic, entry `hero_brochure`
- **Fast Track** (`/fasttrackcourses/**`) — paid Meta traffic, entry `courses_placement`

Before this work every form in the site flipped to a thank-you screen and
**discarded the submission**. Nothing reached a CRM.

## Architecture

```
 form / modal
      │  name, phone, email (+ per-form extras)
      ▼
 utils/leads.ts  submitLead()
      │  + source        (resolveLeadSource)
      │  + utm{}         (utm_ prefix stripped)
      │  + attribution{} (from sessionStorage)
      ▼
 POST /api/leads          app/api/leads/route.ts
      │  validate → RE-DERIVE source → stamp id/receivedAt/userAgent
      ▼
 LEADS_WEBHOOK_URL  ──►  CRM (Odoo)          [not yet configured]
      └─ unset ────────►  console.info        [current behaviour]
```

`NEXT_PUBLIC_LEADS_ENDPOINT` bypasses the route entirely if the lead API ever
lives elsewhere.

## Three decisions worth preserving

**1. The source is re-derived server-side.** The client sends a `source`, and
the route throws it away and recomputes it from `pagePath` + `entryId`. A
mislabelled or spoofed client can therefore never drop a paid Fast Track lead
into the organic brochure bucket.

**2. Attribution is snapshotted, not read at submit time.** Ad params land on
the *landing* URL (`/fasttrackcourses?utm_source=...&fbclid=...`), but visitors
convert a page or two later, and client-side navigation drops the query string.
`utils/leadAttribution.ts` snapshots the params into `sessionStorage` on first
load and replays them at submit. Without this, `courseId` and campaign data
could never appear on the same lead. sessionStorage (not local) keeps two ads
open in two tabs separate. Every storage access is wrapped in try/catch — this
runs from an effect on the ad landing page, so an escaping error would take the
page down.

**3. Fulfilment is config, not code.** `fulfilment` in `data/modalConfig.ts`
maps each entry to a file; `null` means the team fulfils out of band. It renders
as a real `<a download>` rather than a scripted click, because the submit is
async and a programmatic download after `await` falls outside the user-gesture
window and gets blocked.

## Source buckets

Evaluated in this order:

| Bucket | Rule |
|---|---|
| `fast_track` | `pagePath` starts `/fasttrackcourses`, **or** `entryId === 'courses_placement'` anywhere |
| `placement_report` | `entryId === 'placements_placement'` |
| `franchise` / `contact` | `/franchise`, `/contact` — **only when `entryId` is null** |
| `application` | `/apply` — same condition |
| `brochure` | everything else |

The `entryId`-null condition is what keeps a brochure CTA opened *on* `/contact`
tagged `brochure`. It is also why the `/[slug]` catch-all route can never
mis-tag a lead.

## Files

| Concern | File |
|---|---|
| Payload type, `resolveLeadSource`, `submitLead` | `utils/leads.ts` |
| UTM / Meta capture | `utils/leadAttribution.ts`, `components/AttributionCapture.tsx` |
| Modal submit | `context/ModalProvider.tsx`, `components/ui/LeadCaptureModal.tsx` |
| Fulfilment link | `components/ui/LeadCaptureButton.tsx`, `data/modalConfig.ts` |
| Form submits | `views/HomePage.tsx`, `ContactPage.tsx`, `ApplyPage.tsx`, `FranchisePage.tsx` |
| Intake | `app/api/leads/route.ts` |
| Image tooling | `scripts/optimize-images.mjs` |

## Performance approach

Payload, not framework. Images were the entire problem: **77.5 MB → 6.6 MB**
across 10 pages, by re-encoding PNG photographs as JPEG at a sane max edge.
Then a 30-day cache header on `/assets/*`, `fetchPriority="high"` on the LCP
hero, and lazy-loading below the fold. `course-brochure.pdf` had the same
disease (PowerPoint exported every photo as PNG): **15.5 MB → 2.04 MB**.

No design changes — that was the constraint.

---

# Part 2 — Plan for what is still open

Ordered by what blocks going live.

## P1–P3 · Wire Odoo CRM  *(blocked on credentials)*

**First, identify which integration Odoo gives you** — this decides everything:

- **Automation webhook** (Odoo 17+): an inbound URL that creates a record.
  Closest to a drop-in.
- **XML-RPC** (`/xmlrpc/2/object`, `execute_kw` on `crm.lead`): needs db name,
  uid, API key, and a real client call — not a plain JSON POST.
- **REST via a custom module**: whatever that module defines.

**Steps**

1. Put credentials in `.env.local` (never commit): `LEADS_WEBHOOK_URL`, and
   `LEADS_WEBHOOK_TOKEN` if it takes a bearer token.
2. Map our payload to `crm.lead`. Suggested mapping:

   | Ours | `crm.lead` |
   |---|---|
   | `name` | `contact_name` |
   | `phone` | `phone` |
   | `email` | `email_from` |
   | `source` | tag or `source_id` — **this is the fast_track / brochure split** |
   | `courseTitle` | `name` (opportunity title) or a custom field |
   | `pagePath`, `utm`, `attribution` | `description`, or custom fields |

   Keep `source` as a **tag or dedicated field**, not buried in free text — the
   whole point of the brief is that these buckets stay queryable.
3. If it is XML-RPC, replace the `fetch` block in `app/api/leads/route.ts` with
   the XML-RPC call. Keep the contract identical: **throw / return 502 on
   failure** so the UI can prompt a retry.
4. Test on **staging first**. Because a rejected forward returns 502, a wrong
   field mapping is immediately visible to real visitors as a form error.
5. Verify each bucket arrives correctly:

   ```bash
   curl -X POST http://localhost:3000/api/leads -H 'Content-Type: application/json' \
     -d '{"formType":"modal","name":"Test","phone":"9","email":"t@e.st",
          "pagePath":"/fasttrackcourses/courses/food-beverage-management",
          "entryId":"courses_placement","courseId":"food-beverage-management"}'
   ```

   Expect `{"ok":true,...,"source":"fast_track"}` and a matching Odoo record.

## P4 · Browser test the three new forms

Verified at the API layer and by checking rendered `name` attributes, but the
click-through is unexercised. Submit each of `/contact`, `/apply`, `/franchise`
in a real browser and confirm the payload in the network tab. Watch
specifically for the **hidden native `<select>`** in `FormSelect` — it only
renders when a `name` prop is passed, and it is what puts the course/state into
`FormData`.

## P6 · Rate limiting  *(the one genuine blocker)*

`POST /api/leads` is public and unauthenticated. Before paid traffic:

1. **Honeypot field** — cheapest first line. A visually hidden input; drop any
   submission that fills it. No UX cost, no false positives on real users.
2. **IP rate limit** — e.g. 5 submissions per IP per 10 minutes. On Vercel read
   `x-forwarded-for`. In-memory works for a single instance; use a shared store
   (Upstash/Redis) if it scales out, since serverless instances don't share
   memory.
3. Return **429**, and treat it in the UI like the existing error state.
4. Only add a captcha if 1 and 2 prove insufficient — it costs conversions on a
   paid funnel.

Rate limiting must sit **before** the webhook forward, so junk never reaches the
CRM.

## P7 · Make failed leads recoverable

Today the failure branch in `app/api/leads/route.ts` logs only `lead.id`. If
Odoo is down and the visitor doesn't retry, the lead is gone. Change the two
`console.error` calls to log the full `lead` object, so failures are at least
recoverable from server output. One line each.

## P5 · `partner-association-brochure.pdf`

Still a 574-byte stub. Nothing in the repo can generate it — request the real
file from the client and drop it at the same path. No code change.

## P8 · Old `.png` URLs

~45 images were renamed `.png` → `.jpg`. All in-site references are updated
(verified). Check live **Meta ad creatives and any shared links** for old paths;
add redirects in `next.config.ts` only if something real still points there.

## P9–P11 · Optional performance

Not requested — listed so the choice is explicit.

- **Listing pages render zero images server-side.** `/courses` and
  `/fasttrackcourses/courses` put the listing behind `useSearchParams` in
  Suspense with `fallback={null}`, so the first paint has no cards. Rendering a
  static first page, or a skeleton fallback, would fix LCP on the ads listing.
- **`next/image`** — responsive `srcset` and AVIF/WebP on top of the current
  compression. A real change to every `<img>`, so worth doing deliberately.
- **190 KB render-blocking CSS** in one global stylesheet.

---

## Ground rules for this codebase

- **Do not add features that do not already exist** without asking. Optimising,
  fixing, and wiring what is already there is welcome; inventing new
  user-facing behaviour is not. (Branch-address map links were built and then
  removed for exactly this reason.)
- **Never** point the Fast Track fulfilment at the certificate brochure.
- **Never** add Fast Track links to the main nav or footer.
- Keep the path prefix `/fasttrackcourses` stable — Meta campaigns depend on it.
