# Task status — Aerostar Aviation Academy

Last updated: 2026-08-11. Companion to [IMPLEMENTATION_PLAN.md](./IMPLEMENTATION_PLAN.md)
(the *how* for everything still open) and [BACKEND_FAST_TRACK_COURSES.md](./BACKEND_FAST_TRACK_COURSES.md)
(the Fast Track funnel contract).

Items 1–27 are committed (`7e762d9 Wire lead capture pipeline and cut page weight`).
Items 28–31 — spam protection and the Odoo CRM integration — are in the working
tree, not yet committed.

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

### Spam protection (was P6)

| # | Task | Result |
|---|---|---|
| 28 | Honeypot on every form | `components/ui/HoneypotField.tsx`, one hidden input named by `LEAD_HONEYPOT_FIELD`. A filled trap returns a **normal-looking 200** and drops the lead — a 4xx would tell the bot which field caught it. Checked *before* validation, so bots learn nothing there either. Stripped from the payload, so it never reaches the CRM |
| 29 | IP rate limit | `utils/rateLimit.ts` — sliding window, **5 submissions per IP per 10 minutes**, `429` + `Retry-After`. Both checks run **before** the CRM forward, so junk never reaches Odoo. A rejected request is not recorded, so a flooder cannot hold their own window open |

### PDF fulfilment

| # | Task | Result |
|---|---|---|
| 32 | Both CTAs download their own PDF | `hero_brochure` was `null` (team-fulfilled); it now hands over `/course-brochure.pdf`. `courses_placement` keeps `/fast-track-courses.pdf`. No crossover between funnels |
| 33 | Download automatically on submit | Fired synchronously inside the submit click — after the `await` browsers block it. Thank-you screen keeps a download link as a fallback; a ref guard prevents a double download on retry |
| 34 | Verify the supplied PDFs | Client re-sent both source files. `Fast_Track_Courses.pdf` is **byte-identical** (same MD5) to the live one. The brochure is the **uncompressed 15.5 MB original** of the live 2.0 MB file — compared with PyMuPDF: text identical on all 11 pages, 4 pages pixel-identical, worst page 3% of pixels differing by an imperceptible amount. Live file kept; serving the original would make every download 7.6× heavier for no visible gain. Originals stored in the gitignored `source-assets/` |

### Odoo CRM (was P1–P3)

| # | Task | Result |
|---|---|---|
| 30 | Wire the pipeline to Odoo | `utils/odoo.ts` — dependency-free XML-RPC client (authenticate → uid cache → `execute_kw`), 15s timeout. Credentials in `.env.local`; `.env.example` committed as the template |
| 31 | Map to `crm.lead` | See the mapping table in [IMPLEMENTATION_PLAN.md](./IMPLEMENTATION_PLAN.md). Verified against the live instance: creates `type: 'opportunity'`, reuses the existing `Meta` / `Website` UTM sources, puts the funnel bucket on `tag_ids`, and writes the submitted page URL into `description` |
| P7 | Log the full lead on failure | **Done.** Both webhook branches and the Odoo branch now log the whole `lead` object, not just its id, so a CRM outage leaves the submission recoverable from server output |

Spam handling and the Odoo mapping were verified with live POSTs against a
production build, the latter against a local stand-in for Odoo so no test
records were written to the real CRM:

```
honeypot filled              -> 200 {ok:true}, lead dropped, warning logged
honeypot + invalid fields    -> 200, no validation leak
6th post from one IP         -> 429, retry-after: 600
fast_track lead              -> crm.lead: type=opportunity, source_id=Meta,
                                tag_ids=[Fast Track], description carries the URL
utm_campaign=%               -> wildcard escaped, junk record creation refused
Odoo returns a fault         -> 502 + full lead in the log
```

---

## ⏳ Pending

### Not yet verified against the real Odoo

| # | Task | Note |
|---|---|---|
| P3 | End-to-end test against the live CRM | The mapping is proven against a local stand-in, which validates our code but **not** this instance's required fields, access rights or record rules on `crm.lead`. Those only surface against the real thing, and a wrong mapping shows up to visitors as a form error. One deliberate submission settles it. **No test records have been written to the production database** (10,695 real leads) |
| P4 | Browser-level click-through | Every form carries the field names its handler reads — including the hidden native `<select>` in `FormSelect` — verified in the rendered HTML. What is still unexercised: the click round-trip, and **whether Chrome autofill ever fills the honeypot**, which would silently drop a real lead. The extension would not pair (installed in Chrome Profile 5, but no browser registers) |

### Blocked on the client

| # | Task | Note |
|---|---|---|
| P5 | `partner-association-brochure.pdf` | Still a 574-byte placeholder stub. Nothing in the repo can generate it — the real file has to come from the client |
| P8 | Check live Meta ad creatives for old `.png` URLs | ~45 images were renamed `.png` → `.jpg`. Everything inside the site is updated (grep-verified), but an external link to an old path now 404s |
| — | Confirm Fast Track `robots: index:false` | Fast Track routes are de-indexed so they do not compete with the main catalogue. Needs marketing sign-off before going live |

### Deployment

| # | Task | Note |
|---|---|---|
| D1 | Set the four `ODOO_*` vars in the hosting environment | `.env.local` is local-only and gitignored. Without them the route falls back to console logging and no lead reaches the CRM |
| D2 | Shared rate-limit store if this scales out | `utils/rateLimit.ts` keeps counters in module memory, so the limit is **per instance**. On several serverless instances the effective limit multiplies. Swap `hitsByKey` for Redis/Upstash at that point; the call signature does not change |

### Optional — not requested, listed only so the choice is yours

| # | Task | Note |
|---|---|---|
| P9 | `/courses` and `/fasttrackcourses/courses` server-render zero images | Listing sits behind `useSearchParams` in Suspense with `fallback={null}` |
| P10 | Adopt `next/image` | Would add responsive sizes and modern formats on top of the current compression |
| P11 | 190 KB render-blocking CSS | Single global stylesheet |
| P12 | `autoComplete` attributes added while wiring the forms | Not requested; invisible browser autofill hints. Say the word and they come out |

---

## Housekeeping

- Items 1–27 are in `7e762d9`. Items 28–31 (spam protection, Odoo) are **uncommitted** in the working tree.
- **`.env.local` holds live credentials and must never be committed.** `.gitignore` covers `.env*.local` but **not** a plain `.env` — do not create one.
- `npm run lint` fails with "couldn't find eslint.config.js" — **pre-existing**, unrelated to this work. `next build` runs its own lint and passes.
- Build status: `npx tsc --noEmit` clean, `next build` green, 49 pages generated.
