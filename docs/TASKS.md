# Task status — Aerostar Aviation Academy

Last updated: 2026-08-10. Companion to [IMPLEMENTATION_PLAN.md](./IMPLEMENTATION_PLAN.md)
(the *how* for everything still open) and [BACKEND_FAST_TRACK_COURSES.md](./BACKEND_FAST_TRACK_COURSES.md)
(the Fast Track funnel contract).

Nothing below is committed yet — all of it is in the working tree.

---

## ✅ Done

### Fast Track funnel (the original brief)

| # | Task | Result |
|---|---|---|
| 1 | Keep `/fasttrackcourses` a separate Meta-ads surface | Landing, listing and detail routes live; **not** linked from header or footer (grep-verified); `robots: index:false` |
| 2 | Never mix Fast Track with Certificate `/courses` | Separate data file, separate routes, separate CRM bucket |
| 3 | Tag Fast Track leads `fast_track`, apart from `hero_brochure` | `resolveLeadSource()` uses two independent signals: path prefix `/fasttrackcourses` **or** `entryId === 'courses_placement'` |
| 4 | Capture name / phone / email | All three, required in the UI and enforced server-side |
| 5 | Also store page path | `pagePath` on every submission |
| 6 | Also store `courseId` from detail pages | `courseId` + `courseTitle`, passed down from `FastTrackCourseDetailPage` |
| 7 | Also store UTM / Meta params | `utm_*`, `fbclid`, `gclid`, `msclkid`, `landingPath`, `referrer` — snapshotted to sessionStorage on landing so they survive client-side navigation to a detail page |
| 8 | Fulfilment = Fast Track PDF, not the main brochure | `courses_placement` → `/fast-track-courses.pdf`; certificate entries left untouched |

### Lead pipeline

| # | Task | Result |
|---|---|---|
| 9 | Make the forms actually submit | Previously they flipped to a thank-you screen and **discarded the data**. All forms now POST to `/api/leads` |
| 10 | Intake endpoint | `app/api/leads/route.ts` — validates, stamps the source, forwards to `LEADS_WEBHOOK_URL` |
| 11 | Make the source un-spoofable | Route **re-derives** `source` server-side and ignores the client's value |
| 12 | Don't silently swallow paid leads | Failed forward → 502; the form stays filled with a retry prompt |
| 13 | Homepage enquiry form on `/fasttrackcourses` | Goes through the same pipeline, tagged `fast_track` by path (`formType: 'enquiry'`) |
| 14 | Wire the Contact form | `formType: 'contact'` → source `contact`; adds city, campusPreference, message |
| 15 | Wire the Apply form | `formType: 'apply'` → source `application`; adds courseId/courseTitle, city |
| 16 | Wire the Franchise form | `formType: 'franchise'` → source `franchise`; adds state, message |

All six routing cases verified with live POSTs against a production build:

```
/contact (no entryId)        -> contact
/franchise                   -> franchise
/apply                       -> application
/fasttrackcourses/courses/x  -> fast_track    <- still isolated
/ + hero_brochure            -> brochure
/contact + hero_brochure     -> brochure      <- CTA wins over path
/apply without email         -> 400 Missing required field(s): email
```

### Performance

| # | Task | Result |
|---|---|---|
| 17 | Cut image payload | **77.5 MB → 6.6 MB** across 10 pages. Homepage 8.9 MB → 830 KB; `/blogs` 22.9 MB → 1.8 MB |
| 18 | Repeatable tooling | `npm run optimize:images` (`-- --apply` to write) |
| 19 | Browser caching | 30-day `Cache-Control` + `stale-while-revalidate` on `/assets/*` |
| 20 | Loading priority | `fetchPriority="high"` on the LCP hero; `loading="lazy"` + `decoding="async"` below the fold |
| 21 | Video loading | **Already correct, no change needed** — testimonial MP4s (13.5 / 4.8 / 4.2 MB) use `preload="none"` with a poster, so they download only on click |
| 22 | Compress `course-brochure.pdf` | **15.5 MB → 2.04 MB (−87%)**. 13 PowerPoint-exported PNG photos re-encoded as JPEG q80; 2 soft-masked images left as PNG (JPEG has no alpha). Text layer byte-identical, all 11 pages visually identical |

Design was unchanged throughout — that was the explicit constraint.

### Assets & cleanup

| # | Task | Result |
|---|---|---|
| 23 | Wire the two supplied PDFs | `fast-track-courses.pdf` (verified: all 20 programmes match `data/fastTrackCourses.ts`) and the real 11-page `course-brochure.pdf`, replacing a 574-byte stub |
| 24 | Delete leftover files | `_test-2.jpg`, `_test-a1.jpg`, `_test-mission2.jpg`, `footer-logo.png`, `founder-sheetal-jadeja.jpg` |
| 25 | Fix the founder image | `founder-sheetal-jadeja.png` held JPEG data under a `.png` name. **185 KB → 105 KB**, renamed to `.jpg`, `data/assets.ts` updated |
| 26 | Google Maps links on branch addresses | **Built, then fully reverted** — the feature did not previously exist and was out of scope. Files are byte-identical to the commit |

> Note on #24: an earlier status list named `founder-sheetal-jadeja.png` as the
> orphan. That was backwards — the `.png` is the one `/about` renders and the
> `.jpg` was the orphan. They are two *different* photos, not duplicates.

### Robustness fix

| # | Task | Result |
|---|---|---|
| 27 | `captureLeadAttribution()` crash risk | It read `sessionStorage` **outside** its try/catch. In locked-down privacy modes even reading throws, and this runs from an effect on the ad landing page — an escaping error could have taken the page down. All storage access now guarded |

---

## ⏳ Pending

### Blocked on Odoo credentials

| # | Task | Note |
|---|---|---|
| P1 | Point the pipeline at Odoo CRM | Set `LEADS_WEBHOOK_URL` (+ optional `LEADS_WEBHOOK_TOKEN`). **Until then leads only print to the server console** — fine for staging, not for live ads |
| P2 | Map fields to `crm.lead` | Odoo takes an **Automation webhook** (17+) or **XML-RPC** — not necessarily a plain JSON URL. The integration shape decides how much code this is |
| P3 | End-to-end test | Submit from `/fasttrackcourses`, a Fast Track detail page, and the homepage enquiry form; confirm all three arrive tagged `fast_track` with `courseId` |
| P4 | Browser-level test of the three new forms | Contact / Apply / Franchise were verified at the API layer and by checking the rendered `name` attributes, but **the click-through itself is unexercised** — the Chrome extension was not connected |

### Blocked on the client

| # | Task | Note |
|---|---|---|
| P5 | `partner-association-brochure.pdf` | Still a 574-byte placeholder stub. Nothing in the repo can generate it — the real file has to come from the client |

### Production hardening — decide before paid traffic

| # | Task | Risk if skipped |
|---|---|---|
| P6 | **Rate limiting on `POST /api/leads`** | Public, unauthenticated. Can be flooded with junk leads or used to hammer the Odoo webhook. **The one genuine blocker** |
| P7 | Log the full lead on webhook failure | Today the failure branch logs only the lead *id*. If Odoo is down and the visitor doesn't retry, that lead is unrecoverable. One-line change |
| P8 | Check live Meta ad creatives for old `.png` URLs | ~45 images were renamed `.png` → `.jpg`. Everything inside the site is updated, but an external link to an old path now 404s |

### Optional — not requested, listed only so the choice is yours

| # | Task | Note |
|---|---|---|
| P9 | `/courses` and `/fasttrackcourses/courses` server-render zero images | Listing sits behind `useSearchParams` in Suspense with `fallback={null}` |
| P10 | Adopt `next/image` | Would add responsive sizes and modern formats on top of the current compression |
| P11 | 190 KB render-blocking CSS | Single global stylesheet |
| P12 | `autoComplete` attributes added while wiring the forms | Not requested; invisible browser autofill hints. Say the word and they come out |

---

## Housekeeping

- **Nothing is committed.** All work above is uncommitted in the working tree.
- `npm run lint` fails with "couldn't find eslint.config.js" — **pre-existing**, unrelated to this work. `next build` runs its own lint and passes.
- Build status: `npx tsc --noEmit` clean, `next build` green, 49 pages generated.
