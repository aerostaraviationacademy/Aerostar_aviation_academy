# Backend note — Fast Track Courses (Meta ads landing)

**Read this before wiring APIs / CRM / lead forms for the Fast Track funnel.**

## Purpose

`/fasttrackcourses` is a **separate Meta ads landing surface**. It is intentionally **not linked** from the main site header or footer. Traffic should come from ads (or direct URL only).

Do **not** treat it as the same product as `/courses` (Certificate Courses).

| Surface | URL | Audience |
|---|---|---|
| Main site homepage | `/` | Organic / general |
| Certificate courses | `/courses`, `/courses/[courseId]` | Existing catalogue |
| **Fast Track landing** | `/fasttrackcourses` | Meta ads |
| **Fast Track listing** | `/fasttrackcourses/courses` | Meta ads — all Fast Track programmes |
| **Fast Track detail** | `/fasttrackcourses/courses/[courseId]` | Meta ads — one programme |

## Frontend source of truth (current)

Until a CMS/API exists, Fast Track programme content lives in:

- `data/fastTrackCourses.ts` — all Fast Track courses, categories, modules, skills, careers, certification copy
- `data/modalConfig.ts` → entry `courses_placement` — Fast Track lead-capture CTA copy
- Images: `public/assets/fast-track/` (+ a few reused certificate images on specific aviation cards)

Re-exports also available from `data/content.ts` for convenience.

### Categories

- `fb-management` — F&B Management  
- `hotel-management` — Hotel Management  
- `aviation-airport` — Aviation & Airport Management  

Listing filter query param: `?category=<id>` (`FAST_TRACK_CATEGORY_PARAM`).

### Shared programme facts

- Duration: **3 Months**
- Mode: Online / Hybrid / Classroom
- Tagline: 3-Month Fast Track Certification Program
- Placement support block is shared across programmes (see `SHARED_PLACEMENT_SUPPORT` in `data/fastTrackCourses.ts`)

## Lead capture — what backend must wire

Fast Track CTAs use lead entry id: **`courses_placement`**.

UI fields today (modal):

- `name` (required)
- `phone` (required)
- `email` (required)

Where it appears:

- Hero CTA on `/fasttrackcourses` (“Fast Track Courses”)
- Hero CTA on `/fasttrackcourses/courses`
- Detail page CTA on `/fasttrackcourses/courses/[courseId]`

**Backend expectations:**

1. Tag / source these leads as **`fast_track`** (or equivalent), separate from brochure / placement-report leads.
2. Prefer storing:
   - `entryId`: `courses_placement`
   - `pagePath`: e.g. `/fasttrackcourses` or `/fasttrackcourses/courses/airport-services-management`
   - `courseId` / `courseTitle` when submitted from a detail page
   - UTM / Meta click ids from the landing URL query string
3. Fulfilment copy: share the **Fast Track Courses details PDF** (not the main certificate brochure).
4. Homepage `/` and Certificate `/courses` use **`hero_brochure`** (“Download Course Brochure”) — keep that pipeline separate.

Homepage enquiry form on `/fasttrackcourses` uses Fast Track course titles in the “Course Interested” dropdown (`fastTrackCourseNames`). It posts to the same pipeline and is tagged `fast_track` automatically by path.

## Status — what the frontend now sends (implemented)

Both forms submit for real. Previously they only flipped to a thank-you state and discarded the data.

| Piece | File |
|---|---|
| Payload type, `resolveLeadSource`, `submitLead` | `utils/leads.ts` |
| UTM / Meta capture + sessionStorage persistence | `utils/leadAttribution.ts`, `components/AttributionCapture.tsx` |
| Modal submit (name/phone/email + course context) | `context/ModalProvider.tsx`, `components/ui/LeadCaptureModal.tsx` |
| Enquiry form submit | `views/HomePage.tsx` |
| Intake endpoint | `app/api/leads/route.ts` |

### Source tagging

`resolveLeadSource(pagePath, entryId)` decides the CRM bucket, in this order:

| Bucket | Rule |
|---|---|
| `fast_track` | any `pagePath` starting `/fasttrackcourses`, **or** `entryId === 'courses_placement'` on any path (its CTA copy is literally “Fast Track Courses”, so it is a Fast Track lead wherever it fires) |
| `placement_report` | `entryId === 'placements_placement'` |
| `franchise` | `/franchise` partner enquiry form |
| `contact` | `/contact` “Send Us a Message” form |
| `application` | `/apply` admission form |
| `brochure` | everything else (`hero_brochure`) |

The three page buckets only apply when **no** `entryId` is present — a brochure CTA opened on `/contact` is still a `brochure` lead, because its `entryId` says so.

The route handler **re-derives `source` server-side** and ignores the client's value, so the bucket cannot drift or be spoofed.

Every form on the site now posts to this one endpoint. `formType` distinguishes them: `modal`, `enquiry`, `contact`, `apply`, `franchise`. Extra fields by form — `contact` adds `city` + `campusPreference` + `message`; `apply` adds `courseId`/`courseTitle` + `city`; `franchise` adds `state` + `message`.

`email` is required on every form except `contact`, whose Email Address field is optional by design (no asterisk in the label). The route enforces that per `formType`.

### Attribution

UTM / Meta params are snapshotted into `sessionStorage` on first load and replayed at submit. This matters because ad params land on the *landing* URL, and client-side navigation to a detail page drops the query string — without this, `courseId` and campaign data would never appear on the same lead. Captured: `utm_source`, `utm_medium`, `utm_campaign`, `utm_term`, `utm_content`, `utm_id`, `fbclid`, `gclid`, `msclkid`, plus `landingPath` and `referrer`.

### Wiring the CRM — Odoo, implemented

Leads reach Odoo (`aerostaroffline.odoo.com`) over **XML-RPC** via `utils/odoo.ts`. Set `ODOO_URL`, `ODOO_DATABASE`, `ODOO_USERNAME` and `ODOO_API_KEY` in `.env.local` (template in `.env.example`). Odoo gives credentials, not an inbound webhook URL — hence a real client rather than a `fetch`.

Fast Track leads land as `crm.lead` records with `type: 'opportunity'`, `source_id` = the existing **Meta** UTM source, and a **`Fast Track` tag** — that tag is what keeps this funnel queryable and separate from the brochure bucket. `description` carries the submitted page URL, the course, and the full attribution block.

Fallbacks, in order: `ODOO_*` → `LEADS_WEBHOOK_URL` (plain JSON POST, optional `LEADS_WEBHOOK_TOKEN` as `Authorization: Bearer`) → console log. `NEXT_PUBLIC_LEADS_ENDPOINT` bypasses the route entirely.

A failed create returns 502 and the UI keeps the filled form with a retry prompt, so a CRM outage does not silently swallow paid traffic. The failure branch logs the **whole lead**, so it stays recoverable if the visitor never retries.

**Not yet done:** one verification submission against the live instance. Everything is proven against a local stand-in, which does not exercise this instance's required fields, access rights or record rules.

### Fulfilment — the Fast Track PDF

Fulfilment is config-driven per lead entry, via `fulfilment` in `data/modalConfig.ts`:

| Entry | Fulfilment |
|---|---|
| `courses_placement` (Fast Track) | `/fast-track-courses.pdf` → saved as `Aerostar-Fast-Track-Courses.pdf` |
| `hero_brochure` (Certificate) | `/course-brochure.pdf` → saved as `Aerostar-Course-Brochure.pdf` |
| `placements_placement` | `null` — team-fulfilled |

The file downloads **automatically on submit**; `null` means no download and the team fulfils out of band. **Never** point the Fast Track entry at the certificate brochure, or vice versa — the two funnels must not hand over each other's file.

The download is fired **synchronously inside the submit click**, before the `await` on the CRM POST (`context/ModalProvider.tsx`). That ordering is load-bearing: a programmatic download after `await` falls outside the user-gesture window and browsers block it silently. The consequence is that the file is handed over before the lead is confirmed stored — the same bargain `/apply` already makes, and the right one here, since withholding the PDF from a paid visitor because the CRM hiccuped costs more than an occasional unmatched download.

The thank-you state still renders a real `<a download>` as a **fallback**, for anyone whose browser blocked the automatic download. A ref guard stops a retry after a failed submit from downloading a second copy.

#### The PDF

`public/fast-track-courses.pdf` (18 KB, one page) is the supplied brochure — "Fast Track Certificate Programme for Professionals", listing all 20 programmes with durations under the three category headings.

**It is a supplied asset, not generated.** To update it, replace the file at that path; the wiring does not change. Its contents were verified against `data/fastTrackCourses.ts` — all 20 programme titles match, so the PDF and the site currently agree. If you add a programme to the data, the PDF must be re-supplied or the two will drift.

#### Certificate brochure

`public/course-brochure.pdf` is the real 11-page brochure (replacing a 574-byte placeholder stub). It is downloaded instantly on `/apply` submit via `applyCopy.brochureUrl`.

It was **15.5 MB → 2.0 MB**. PowerPoint had exported every photo as PNG; those 13 images were re-encoded as JPEG q80. Two images carrying a soft mask were left as PNG — JPEG has no alpha channel, so converting them would have painted a box behind the logo. Text layer is byte-identical and all 11 pages render the same.

`partner-association-brochure.pdf` is still a 574-byte placeholder stub and **needs a real file from the client** — nothing in the repo can generate it.

### Spam protection — implemented

`POST /api/leads` is public and unauthenticated, so two checks run **before** anything reaches Odoo:

- **Honeypot** (`components/ui/HoneypotField.tsx`) on every form. A filled trap returns a normal-looking `200` and drops the lead — a 4xx would tell the bot which field caught it. Never included in the CRM payload.
- **IP rate limit** (`utils/rateLimit.ts`) — 5 submissions per IP per 10 minutes, `429` with `Retry-After`.

No captcha, deliberately: it costs conversions on a paid funnel. Revisit only if these two prove insufficient.

Watch for one failure mode: if a browser ever autofills the honeypot, that visitor's lead is dropped **silently**. The field is `tabIndex={-1}`, `autoComplete="off"` and named outside the autofill vocabulary to prevent it, but this has not been confirmed in a real browser yet.

## SEO / indexing

Fast Track routes currently set `robots: { index: false, follow: false }` so they are ads-first and less likely to compete with the main catalogue in organic search. Confirm this matches marketing preference before going live.

## Do not

- Add Fast Track links to main nav/footer unless product explicitly asks
- Merge Fast Track course IDs into the Certificate `courses` array without a deliberate data model
- Send Fast Track leads into the generic brochure download bucket without a distinct source tag

## API shape (implemented)

```http
POST /api/leads
```

Matches the shape originally suggested here, plus `courseTitle`, `formType`, and a fuller `attribution` block:

```json
{
  "source": "fast_track",
  "entryId": "courses_placement",
  "formType": "modal",
  "name": "string",
  "phone": "string",
  "email": "string",
  "pagePath": "/fasttrackcourses/courses/airport-services-management",
  "courseId": "airport-services-management",
  "courseTitle": "Airport Services Management",
  "utm": { "source": "facebook", "medium": "paid_social", "campaign": "ft_aug26" },
  "attribution": {
    "params": { "utm_source": "facebook", "fbclid": "IwAR..." },
    "landingPath": "/fasttrackcourses",
    "referrer": "https://www.facebook.com/",
    "capturedAt": "2026-08-10T00:00:00.000Z"
  }
}
```

`utm` holds the campaign fields with the `utm_` prefix stripped. `attribution.params` is the raw capture — use it for click ids (`fbclid`, `gclid`, `msclkid`), which have no `utm_` equivalent.

`formType` is `modal` for the three-field lead modal, or `enquiry` for the long admission form (which also sends `nearestAcademy`, `qualification`, `courseInterested`, `message`).

The response is `{ "ok": true, "id": "<uuid>", "source": "fast_track" }`.

For catalogue later:

```http
GET /api/fast-track/courses
GET /api/fast-track/courses/:courseId
```

Mirror fields from `FastTrackCourse` in `data/fastTrackCourses.ts`.

## Contact

If Meta ad destination URLs change, keep the path prefix **`/fasttrackcourses`** stable so campaigns do not break.
