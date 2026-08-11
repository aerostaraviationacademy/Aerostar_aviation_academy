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
 rate limit (IP) ─── 429 ──►  rejected, never reaches the CRM
 honeypot        ─── 200 ──►  dropped silently (looks like success to a bot)
      │
      ▼
 utils/odoo.ts  createOdooLead()  ──►  Odoo crm.lead   [XML-RPC]
      ├─ ODOO_* unset, LEADS_WEBHOOK_URL set ──►  JSON POST to that webhook
      └─ neither set ──────────────────────────►  console.info
```

`NEXT_PUBLIC_LEADS_ENDPOINT` bypasses the route entirely if the lead API ever
lives elsewhere.

## Five decisions worth preserving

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

**3. Fulfilment is config, and the download timing is load-bearing.**
`fulfilment` in `data/modalConfig.ts` maps each entry to a file; `null` means
the team fulfils out of band. `hero_brochure` → `/course-brochure.pdf`,
`courses_placement` → `/fast-track-courses.pdf`, and the two must never cross.

The download fires **synchronously inside the submit click**, before the `await`
on the CRM POST. Move it after the `await` and browsers block it silently — the
user-gesture window has closed by then. That is also why the thank-you screen
keeps a real `<a download>`: a fallback for anyone whose browser blocked it.

The trade-off is that the file goes out before the lead is confirmed stored. On
a paid funnel that is the right way round; a ref guard stops a retry after a
failed submit from downloading twice.

**4. A tripped honeypot answers 200.** Returning a 4xx would tell the bot which
field caught it, and it is checked *before* field validation so the error
messages leak nothing either. The cost is that a false positive is invisible to
the visitor — which is why the trap field is `tabIndex={-1}`, `autoComplete="off"`
and named outside the browser autofill vocabulary (`website`, not `organization`
or `address-*`). If autofill ever fills it, real leads disappear silently.

**5. Odoo taxonomy is fail-soft, lead creation is not.** If a tag or campaign
record cannot be resolved, the lead is still created without it — an unlabelled
lead beats a lost one. But if `crm.lead` creation itself fails, the route
returns 502 so the visitor is asked to retry rather than having a paid
submission vanish.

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
| Payload type, `resolveLeadSource`, `submitLead`, `LEAD_HONEYPOT_FIELD` | `utils/leads.ts` |
| UTM / Meta capture | `utils/leadAttribution.ts`, `components/AttributionCapture.tsx` |
| Modal submit | `context/ModalProvider.tsx`, `components/ui/LeadCaptureModal.tsx` |
| Fulfilment link | `components/ui/LeadCaptureButton.tsx`, `data/modalConfig.ts` |
| Form submits | `views/HomePage.tsx`, `ContactPage.tsx`, `ApplyPage.tsx`, `FranchisePage.tsx` |
| Intake | `app/api/leads/route.ts` |
| Spam trap | `components/ui/HoneypotField.tsx` |
| IP rate limiting | `utils/rateLimit.ts` |
| Odoo XML-RPC client + `crm.lead` mapping | `utils/odoo.ts` |
| Credentials | `.env.local` (gitignored), template in `.env.example` |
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

## Odoo CRM — implemented, one step short of proven

The instance is `aerostaroffline.odoo.com`, wired over **XML-RPC** (`ODOO_URL`,
`ODOO_DATABASE`, `ODOO_USERNAME`, `ODOO_API_KEY` in `.env.local`). There is no
inbound webhook — those four values are credentials, not a URL, which is why
`utils/odoo.ts` exists rather than a `fetch` call.

**The mapping was chosen from what the live database already contains**, not
invented:

| Ours | `crm.lead` | Why |
|---|---|---|
| — | `type: 'opportunity'` | The DB holds 10,413 opportunities against 282 leads; the team works the opportunity pipeline |
| `courseTitle` / bucket + `name` | `name` | Opportunity title, e.g. `Airport Services Management — Priya Sharma` |
| `name` | `contact_name` | |
| `phone` | `phone` | `mobile` does **not** exist on `crm.lead` in Odoo 17+ |
| `email` | `email_from` | |
| `city` | `city` | |
| `source` | `source_id` | Reuses the existing `Meta` (Fast Track) and `Website` records |
| `source` | `tag_ids` | **This is the queryable funnel split.** `source_id` only separates Meta from Website, so the bucket lives on a tag |
| `utm.medium` / `utm.campaign` | `medium_id` / `campaign_id` | Real relational fields, not free text |
| `pagePath`, course, message, attribution | `description` | Page path is written as an absolute URL rebuilt from the request headers |

**Two things to know before changing this file**

- `resolveByName` **creates** records it cannot find. UTM values come from the
  query string, so they are attacker-controlled: names are wildcard-escaped
  (`=ilike` is SQL `LIKE`, and `utm_campaign=%` would otherwise match an
  arbitrary campaign) and shape-checked before creation, or anyone could fill
  the CRM with junk `utm.campaign` records by varying a URL parameter.
- `execute` retries **only** on an auth fault. Those are raised before the write
  happens, so the retry cannot duplicate a record. A blanket retry could.

**What is left: one submission against the real instance.** Everything above was
verified against a local stand-in for Odoo, which proves our code but not this
instance's required fields, access rights or record rules. A wrong mapping
surfaces as a 502, i.e. a form error for a real visitor — so settle it with one
deliberate test rather than with live ad traffic.

## P4 · Browser test the forms

Every form carries the field names its handler reads — including the hidden
native `<select>` in `FormSelect`, which only renders when a `name` prop is
passed and is what puts the course/state into `FormData`. That is verified in
the rendered HTML for all five forms.

Still unexercised: the click round-trip, and **whether Chrome autofill ever
fills the honeypot**. If it does, real leads are dropped silently and nobody
finds out. That is the thing to watch for when the extension connects.

## Spam protection — done (was P6)

Honeypot plus a 5-per-IP-per-10-minutes sliding window, both **before** the CRM
forward. See decision 4 above and `utils/rateLimit.ts`.

A captcha was deliberately **not** added — it costs conversions on a paid
funnel, and is only worth revisiting if these two prove insufficient.

The limiter keeps counters in module memory, so the limit is **per instance**.
On several serverless instances the effective limit multiplies by the instance
count; swap `hitsByKey` for a shared store at that point.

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
