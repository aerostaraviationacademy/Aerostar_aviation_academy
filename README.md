# Aerostar Jet — Next.js

Migrated from the Vite + React SPA (`aerostar-mobile`).

## Scripts

```bash
npm run dev    # http://localhost:3000
npm run build
npm start
```

## Images / performance

`public/assets` is kept web-ready by `npm run optimize:images` (dry run; add
`-- --apply` to write). It re-encodes opaque photos as JPEG, keeps genuinely
transparent art as PNG, caps the long edge at 1600px (the page shell is 1200px),
and shrinks oversized rasters embedded inside SVGs.

**Run it after adding new images.** It skips anything it cannot improve by at
least 5%, so it is safe to re-run. If it converts a `.png` to `.jpg` it prints
the renamed paths — update those in `data/*.ts`.

## Notes

- App Router + TypeScript + Tailwind CSS v4
- Responsive preview bar in development (`?preview=true&w=375|768|1200`)
- Static assets live in `public/assets`
- **Fast Track Courses (Meta ads):** `/fasttrackcourses` — not linked in main nav. Backend developers: read [`docs/BACKEND_FAST_TRACK_COURSES.md`](docs/BACKEND_FAST_TRACK_COURSES.md)
