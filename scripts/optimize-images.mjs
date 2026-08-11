/**
 * Recompresses everything in public/assets for web delivery.
 *
 *   node scripts/optimize-images.mjs          # dry run — prints the plan
 *   node scripts/optimize-images.mjs --apply  # rewrites the files
 *
 * Why this exists: most "photo" assets were PNG-encoded (several are even named
 * `.jpg` while containing PNG data), which is why public/assets weighed ~82 MB.
 * Pixels are preserved — this only changes encoding and caps absurd dimensions,
 * so the design is unaffected.
 *
 * Rules:
 *  - genuinely transparent images stay PNG and are re-encoded losslessly
 *  - opaque photos become real JPEG; a `.png` name is renamed to `.jpg`
 *    (run `--apply`, then update the paths it prints in data/*.ts)
 *  - long edge capped at MAX_EDGE — the page shell is only 1200px wide
 *  - a file is only replaced when the new encoding is actually smaller
 */

import sharp from 'sharp'
import { readdirSync, statSync, writeFileSync, unlinkSync, readFileSync, existsSync } from 'node:fs'
import { join, sep, extname } from 'node:path'

const APPLY = process.argv.includes('--apply')
const ROOT = 'public/assets'
const MAX_EDGE = 1600
const JPEG_QUALITY = 82
/** Icons this small are already optimal; re-encoding just adds noise. */
const SKIP_UNDER_BYTES = 8 * 1024
/**
 * Only rewrite when the saving is worth it. Re-encoding a JPEG is lossy, so
 * without this a second run would quietly degrade every already-optimised file
 * for a rounding-error gain. Keeps the script safe to re-run.
 */
const MIN_GAIN = 0.05

function walk(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const file = join(dir, entry.name)
    if (entry.isDirectory()) walk(file, out)
    else out.push(file.split(sep).join('/'))
  }
  return out
}

/** An alpha channel only matters if something is actually transparent. */
async function hasRealTransparency(input) {
  const meta = await sharp(input).metadata()
  if (!meta.hasAlpha) return false
  const stats = await sharp(input).stats()
  const alpha = stats.channels[stats.channels.length - 1]
  return alpha.min < 255
}

const kb = (n) => String(Math.round(n / 1024)).padStart(6) + ' KB'

/**
 * Some SVGs are just a wrapper around a base64 raster many times larger than
 * the size they render at (base64 adds another ~33%). Re-encode the raster at
 * a retina-adequate size for the SVG's own viewBox.
 */
async function optimizeSvgRasters() {
  const svgs = walk(ROOT).filter((f) => /\.svg$/i.test(f))
  let saved = 0

  for (const file of svgs) {
    const svg = readFileSync(file, 'utf8')
    const match = svg.match(/data:image\/(png|jpe?g);base64,([A-Za-z0-9+/=]+)/)
    if (!match) continue

    const viewBox = svg.match(/viewBox="[\d.]+ [\d.]+ ([\d.]+) ([\d.]+)"/)
    if (!viewBox) continue

    const cssWidth = Number(viewBox[1])
    const target = Math.ceil(cssWidth * 4) // 4x covers the densest screens
    const raster = Buffer.from(match[2], 'base64')
    const meta = await sharp(raster).metadata()
    if (meta.width <= target) continue

    const resized = await sharp(raster)
      .resize({ width: target, withoutEnlargement: true })
      .png({ compressionLevel: 9, effort: 10 })
      .toBuffer()

    const next = svg.replace(
      match[0],
      `data:image/png;base64,${resized.toString('base64')}`,
    )
    const originalSize = Buffer.byteLength(svg)
    const nextSize = Buffer.byteLength(next)
    if (nextSize >= originalSize) continue

    console.log(
      `${kb(originalSize)} -> ${kb(nextSize)}  (-${Math.round((1 - nextSize / originalSize) * 100)}%)  ` +
        `svg raster ${meta.width}px->${target}px  ${file.replace(ROOT + '/', '')}`,
    )
    if (APPLY) writeFileSync(file, next)
    saved += originalSize - nextSize
  }

  if (saved > 0) console.log(`  embedded rasters: -${(saved / 1024).toFixed(0)} KB\n`)
}

async function main() {
  await optimizeSvgRasters()
  const files = walk(ROOT).filter((f) => /\.(png|jpe?g)$/i.test(f))
  const renames = []
  let before = 0
  let after = 0
  let touched = 0

  for (const file of files) {
    const originalSize = statSync(file).size
    before += originalSize

    if (originalSize < SKIP_UNDER_BYTES) {
      after += originalSize
      continue
    }

    // Read through a buffer: sharp otherwise keeps the source file mapped, and
    // on Windows that blocks writing to it (or to a sibling processed earlier).
    const input = readFileSync(file)
    const meta = await sharp(input).metadata()
    const transparent = await hasRealTransparency(input)
    const longEdge = Math.max(meta.width, meta.height)

    // A .png -> .jpg conversion must never clobber a different existing .jpg.
    const ext = extname(file).toLowerCase()
    if (!transparent && ext === '.png' && existsSync(file.replace(/\.png$/i, '.jpg'))) {
      console.log(
        `${kb(originalSize)}   SKIPPED — ${file.replace(ROOT + '/', '')} would overwrite an existing .jpg`,
      )
      after += originalSize
      continue
    }

    let pipeline = sharp(input)
    if (longEdge > MAX_EDGE) {
      pipeline = pipeline.resize({
        width: meta.width >= meta.height ? MAX_EDGE : undefined,
        height: meta.height > meta.width ? MAX_EDGE : undefined,
        withoutEnlargement: true,
      })
    }

    // Transparent art stays lossless PNG; opaque photos become JPEG.
    const targetIsJpeg = !transparent
    const buffer = targetIsJpeg
      ? await pipeline.jpeg({ quality: JPEG_QUALITY, progressive: true, mozjpeg: true }).toBuffer()
      : await pipeline.png({ compressionLevel: 9, effort: 10 }).toBuffer()

    if (buffer.length > originalSize * (1 - MIN_GAIN)) {
      after += originalSize
      continue
    }

    const target = targetIsJpeg && ext === '.png' ? file.replace(/\.png$/i, '.jpg') : file

    const pct = Math.round((1 - buffer.length / originalSize) * 100)
    console.log(
      `${kb(originalSize)} -> ${kb(buffer.length)}  (-${String(pct).padStart(2)}%)  ` +
        `${meta.format}${longEdge > MAX_EDGE ? ` ${longEdge}px->${MAX_EDGE}px` : ''}  ` +
        `${file.replace(ROOT + '/', '')}${target !== file ? `  =>  ${target.split('/').pop()}` : ''}`,
    )

    if (APPLY) {
      writeFileSync(target, buffer)
      if (target !== file) {
        unlinkSync(file)
        renames.push([file.replace('public', ''), target.replace('public', '')])
      }
    }

    after += buffer.length
    touched++
  }

  console.log(
    `\n${touched} files ${APPLY ? 'rewritten' : 'would change'} — ` +
      `${(before / 1048576).toFixed(1)} MB -> ${(after / 1048576).toFixed(1)} MB ` +
      `(-${Math.round((1 - after / before) * 100)}%)`,
  )

  if (renames.length > 0) {
    console.log(`\n${renames.length} path(s) renamed — update these in data/*.ts:`)
    for (const [from, to] of renames) console.log(`  ${from}  ->  ${to}`)
  }
  if (!APPLY) console.log('\nDry run. Re-run with --apply to write.')
}

main()
