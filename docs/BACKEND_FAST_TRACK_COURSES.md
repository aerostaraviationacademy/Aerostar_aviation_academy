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
   - `courseId` / `courseTitle` when submitted from a detail page (frontend may need to pass this — currently the modal only sends name/phone/email; extend payload if required)
   - UTM / Meta click ids from the landing URL query string
3. Fulfilment copy: share the **Fast Track Courses details PDF** (not the main certificate brochure).
4. Homepage `/` and Certificate `/courses` use **`hero_brochure`** (“Download Course Brochure”) — keep that pipeline separate.

Homepage enquiry form on `/fasttrackcourses` uses Fast Track course titles in the “Course Interested” dropdown (`fastTrackCourseNames`). Wire that form to the same Fast Track lead pipeline when connected.

## SEO / indexing

Fast Track routes currently set `robots: { index: false, follow: false }` so they are ads-first and less likely to compete with the main catalogue in organic search. Confirm this matches marketing preference before going live.

## Do not

- Add Fast Track links to main nav/footer unless product explicitly asks
- Merge Fast Track course IDs into the Certificate `courses` array without a deliberate data model
- Send Fast Track leads into the generic brochure download bucket without a distinct source tag

## Suggested API shape (when you build it)

```http
POST /api/leads
```

```json
{
  "source": "fast_track",
  "entryId": "courses_placement",
  "name": "string",
  "phone": "string",
  "email": "string",
  "pagePath": "/fasttrackcourses/courses/airport-services-management",
  "courseId": "airport-services-management",
  "utm": { "source": "facebook", "campaign": "..." }
}
```

For catalogue later:

```http
GET /api/fast-track/courses
GET /api/fast-track/courses/:courseId
```

Mirror fields from `FastTrackCourse` in `data/fastTrackCourses.ts`.

## Contact

If Meta ad destination URLs change, keep the path prefix **`/fasttrackcourses`** stable so campaigns do not break.
