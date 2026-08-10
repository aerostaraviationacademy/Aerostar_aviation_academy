import PptxGenJS from 'pptxgenjs'
import { mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const outPath = join(__dirname, '..', 'docs', 'Aerostar-Design-System.pptx')

const COLORS = {
  navy: '0A0F2E',
  primary: '004EF6',
  accent: 'FFD600',
  accentDark: '190B5E',
  muted: '636363',
  mutedLight: '9097B4',
  surface: 'FFFFFF',
  bgLight: 'EEF3FF',
  bgGrey: 'F5F5F5',
  bgAvatar: 'ECEEFF',
  border: 'E0E0E0',
  borderAlt: 'E5E5E5',
  placeholder: '757575',
  quote: 'E0E4FF',
}

const pptx = new PptxGenJS()
pptx.defineLayout({ name: 'WIDE', width: 13.333, height: 7.5 })
pptx.layout = 'WIDE'
pptx.author = 'Aerostar Aviation Academy'
pptx.title = 'Aerostar Design System'
pptx.subject = 'Brand & UI tokens extracted from the Next.js site'

function addFooter(slide, page, total) {
  slide.addText('Aerostar Design System', {
    x: 0.5,
    y: 7.1,
    w: 8,
    h: 0.25,
    fontSize: 10,
    color: COLORS.mutedLight,
    fontFace: 'Arial',
  })
  slide.addText(`${page} / ${total}`, {
    x: 11.5,
    y: 7.1,
    w: 1.3,
    h: 0.25,
    fontSize: 10,
    color: COLORS.mutedLight,
    fontFace: 'Arial',
    align: 'right',
  })
}

function sectionTitle(slide, title, subtitle) {
  slide.addShape(pptx.shapes.RECTANGLE, {
    x: 0,
    y: 0,
    w: 13.333,
    h: 0.12,
    fill: { color: COLORS.primary },
  })
  slide.addText(title, {
    x: 0.5,
    y: 0.35,
    w: 12,
    h: 0.5,
    fontSize: 28,
    bold: true,
    color: COLORS.navy,
    fontFace: 'Arial',
  })
  if (subtitle) {
    slide.addText(subtitle, {
      x: 0.5,
      y: 0.85,
      w: 12,
      h: 0.35,
      fontSize: 14,
      color: COLORS.muted,
      fontFace: 'Arial',
    })
  }
}

const TOTAL = 9

// 1. Cover
{
  const slide = pptx.addSlide()
  slide.addShape(pptx.shapes.RECTANGLE, {
    x: 0,
    y: 0,
    w: 13.333,
    h: 7.5,
    fill: { color: COLORS.navy },
  })
  slide.addShape(pptx.shapes.RECTANGLE, {
    x: 0,
    y: 6.7,
    w: 13.333,
    h: 0.8,
    fill: { color: COLORS.primary },
  })
  slide.addShape(pptx.shapes.RECTANGLE, {
    x: 0.5,
    y: 2.1,
    w: 1.2,
    h: 0.18,
    fill: { color: COLORS.accent },
  })
  slide.addText('AEROSTAR AVIATION ACADEMY', {
    x: 0.5,
    y: 2.4,
    w: 12,
    h: 0.4,
    fontSize: 14,
    bold: true,
    color: COLORS.accent,
    fontFace: 'Arial',
    charSpacing: 4,
  })
  slide.addText('Design System', {
    x: 0.5,
    y: 2.9,
    w: 12,
    h: 0.8,
    fontSize: 44,
    bold: true,
    color: COLORS.surface,
    fontFace: 'Arial',
  })
  slide.addText(
    'Colors, typography, spacing, components, and layout rules extracted from the live Next.js site.',
    {
      x: 0.5,
      y: 3.8,
      w: 10,
      h: 0.7,
      fontSize: 16,
      color: 'C8D0E8',
      fontFace: 'Arial',
    },
  )
  slide.addText('Source: aerostar-aviation-academy · Poppins · Edge tokens', {
    x: 0.5,
    y: 6.9,
    w: 12,
    h: 0.35,
    fontSize: 12,
    color: COLORS.surface,
    fontFace: 'Arial',
  })
}

// 2. Overview
{
  const slide = pptx.addSlide()
  slide.addShape(pptx.shapes.RECTANGLE, {
    x: 0,
    y: 0,
    w: 13.333,
    h: 7.5,
    fill: { color: COLORS.surface },
  })
  sectionTitle(slide, 'System overview', 'What this deck captures from production CSS & components')
  const cards = [
    ['Brand', 'Navy + electric blue + yellow accent. Clean aviation / education look.'],
    ['Type', 'Poppins 400–800. Hero, headings, labels, body floor ≥16px desktop.'],
    ['Layout', 'Max width ~1224px, shared --edge-gutter, full-bleed blue sections.'],
    ['Components', 'Pills, course/blog cards, accordions, footer, lead-capture modals.'],
  ]
  cards.forEach((card, i) => {
    const x = 0.5 + (i % 2) * 6.3
    const y = 1.5 + Math.floor(i / 2) * 2.4
    slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
      x,
      y,
      w: 5.9,
      h: 2.1,
      fill: { color: COLORS.bgLight },
      rectRadius: 0.15,
    })
    slide.addText(card[0], {
      x: x + 0.3,
      y: y + 0.35,
      w: 5.3,
      h: 0.4,
      fontSize: 18,
      bold: true,
      color: COLORS.navy,
      fontFace: 'Arial',
    })
    slide.addText(card[1], {
      x: x + 0.3,
      y: y + 0.85,
      w: 5.3,
      h: 0.9,
      fontSize: 13,
      color: COLORS.muted,
      fontFace: 'Arial',
    })
  })
  addFooter(slide, 2, TOTAL)
}

// 3. Color palette
{
  const slide = pptx.addSlide()
  slide.addShape(pptx.shapes.RECTANGLE, {
    x: 0,
    y: 0,
    w: 13.333,
    h: 7.5,
    fill: { color: COLORS.surface },
  })
  sectionTitle(slide, 'Color palette', 'Tokens from @theme in app/globals.css')

  const swatches = [
    ['Primary Blue', '#004EF6', COLORS.primary, 'CTAs, links, blue sections'],
    ['Navy', '#0A0F2E', COLORS.navy, 'Text, footer, deep surfaces'],
    ['Accent Yellow', '#FFD600', COLORS.accent, 'Highlights, badges, dots'],
    ['Accent Dark', '#190B5E', COLORS.accentDark, 'Text on yellow CTAs'],
    ['Surface', '#FFFFFF', COLORS.surface, 'Page & card backgrounds'],
    ['BG Light', '#EEF3FF', COLORS.bgLight, 'Soft blue fills'],
    ['BG Grey', '#F5F5F5', COLORS.bgGrey, 'Listing / form fields'],
    ['Muted', '#636363', COLORS.muted, 'Secondary copy'],
    ['Border', '#E0E0E0', COLORS.border, 'Hairlines & cards'],
    ['Avatar BG', '#ECEEFF', COLORS.bgAvatar, 'Count chips, slots'],
  ]

  swatches.forEach((s, i) => {
    const col = i % 5
    const row = Math.floor(i / 5)
    const x = 0.5 + col * 2.5
    const y = 1.45 + row * 2.6
    slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
      x,
      y,
      w: 2.3,
      h: 1.2,
      fill: { color: s[2] },
      line: s[2] === COLORS.surface ? { color: COLORS.border, width: 1 } : undefined,
      rectRadius: 0.1,
    })
    slide.addText(s[0], {
      x,
      y: y + 1.3,
      w: 2.3,
      h: 0.3,
      fontSize: 12,
      bold: true,
      color: COLORS.navy,
      fontFace: 'Arial',
    })
    slide.addText(s[1], {
      x,
      y: y + 1.55,
      w: 2.3,
      h: 0.25,
      fontSize: 11,
      color: COLORS.primary,
      fontFace: 'Consolas',
    })
    slide.addText(s[3], {
      x,
      y: y + 1.8,
      w: 2.3,
      h: 0.4,
      fontSize: 10,
      color: COLORS.muted,
      fontFace: 'Arial',
    })
  })
  addFooter(slide, 3, TOTAL)
}

// 4. Typography
{
  const slide = pptx.addSlide()
  slide.addShape(pptx.shapes.RECTANGLE, {
    x: 0,
    y: 0,
    w: 13.333,
    h: 7.5,
    fill: { color: COLORS.surface },
  })
  sectionTitle(slide, 'Typography', 'Font: Poppins (400, 500, 600, 700, 800)')

  const rows = [
    ['Hero', '2rem / 32px', 'LH 1.2 · tracking -0.03em', 'Homepage & page heroes'],
    ['Heading LG', '1.5rem / 24px', 'LH 1.2 · weight 700–800', 'Section titles'],
    ['Heading MD', '1.25rem / 20px', 'LH 1.4', 'Sub-sections, cards'],
    ['Body (desktop)', '16px+', 'LH 1.6 · weight 400', 'Descriptions, paragraphs'],
    ['Body (mobile)', '14px', 'LH 1.55', '.text-description base'],
    ['Label / Overline', '0.75rem / 12px', 'Uppercase · tracking wide', 'Eyebrows, form labels'],
  ]

  slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
    x: 0.5,
    y: 1.35,
    w: 12.3,
    h: 5.3,
    fill: { color: COLORS.bgGrey },
    rectRadius: 0.12,
  })

  rows.forEach((r, i) => {
    const y = 1.55 + i * 0.8
    slide.addText(r[0], {
      x: 0.75,
      y,
      w: 2.8,
      h: 0.55,
      fontSize: 14,
      bold: true,
      color: COLORS.navy,
      fontFace: 'Arial',
      valign: 'middle',
    })
    slide.addText(r[1], {
      x: 3.6,
      y,
      w: 2.5,
      h: 0.55,
      fontSize: 13,
      color: COLORS.primary,
      fontFace: 'Consolas',
      valign: 'middle',
    })
    slide.addText(r[2], {
      x: 6.2,
      y,
      w: 3.2,
      h: 0.55,
      fontSize: 12,
      color: COLORS.muted,
      fontFace: 'Arial',
      valign: 'middle',
    })
    slide.addText(r[3], {
      x: 9.5,
      y,
      w: 3,
      h: 0.55,
      fontSize: 12,
      color: COLORS.muted,
      fontFace: 'Arial',
      valign: 'middle',
    })
  })
  addFooter(slide, 4, TOTAL)
}

// 5. Spacing & layout
{
  const slide = pptx.addSlide()
  slide.addShape(pptx.shapes.RECTANGLE, {
    x: 0,
    y: 0,
    w: 13.333,
    h: 7.5,
    fill: { color: COLORS.surface },
  })
  sectionTitle(slide, 'Spacing & layout', 'Edge tokens + content rhythm')

  const tokens = [
    ['--edge-max-w', '~1224px', 'Content column max width'],
    ['--edge-gutter', '16–48px', 'Shared horizontal inset'],
    ['--edge-section', '48 / 60 / 64px', 'Section vertical padding'],
    ['--space-block', '24 → 32px', 'Between major blocks'],
    ['--space-body-cta', '24px', 'Copy → CTA gap'],
    ['--space-hero-item', '12px', 'Hero stack rhythm'],
    ['Breakpoints', '768 / 1024 / 1200', 'Tablet · desktop floor · desktop'],
    ['Radius', '16–28px', 'Cards, media, shells'],
  ]

  tokens.forEach((t, i) => {
    const y = 1.4 + i * 0.65
    slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
      x: 0.5,
      y,
      w: 12.3,
      h: 0.55,
      fill: { color: i % 2 === 0 ? COLORS.bgLight : COLORS.bgGrey },
      rectRadius: 0.08,
    })
    slide.addText(t[0], {
      x: 0.7,
      y,
      w: 3.5,
      h: 0.55,
      fontSize: 13,
      bold: true,
      color: COLORS.navy,
      fontFace: 'Consolas',
      valign: 'middle',
    })
    slide.addText(t[1], {
      x: 4.3,
      y,
      w: 3.2,
      h: 0.55,
      fontSize: 13,
      color: COLORS.primary,
      fontFace: 'Arial',
      valign: 'middle',
    })
    slide.addText(t[2], {
      x: 7.6,
      y,
      w: 4.9,
      h: 0.55,
      fontSize: 13,
      color: COLORS.muted,
      fontFace: 'Arial',
      valign: 'middle',
    })
  })
  addFooter(slide, 5, TOTAL)
}

// 6. Components
{
  const slide = pptx.addSlide()
  slide.addShape(pptx.shapes.RECTANGLE, {
    x: 0,
    y: 0,
    w: 13.333,
    h: 7.5,
    fill: { color: COLORS.surface },
  })
  sectionTitle(slide, 'Core components', 'Patterns used across the site')

  // CTA pill
  slide.addText('Primary CTA (pill)', {
    x: 0.5,
    y: 1.35,
    w: 4,
    h: 0.3,
    fontSize: 12,
    bold: true,
    color: COLORS.muted,
    fontFace: 'Arial',
  })
  slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
    x: 0.5,
    y: 1.75,
    w: 3.2,
    h: 0.55,
    fill: { color: COLORS.accent },
    rectRadius: 0.3,
  })
  slide.addText('ENROLL NOW', {
    x: 0.5,
    y: 1.75,
    w: 3.2,
    h: 0.55,
    fontSize: 12,
    bold: true,
    color: COLORS.accentDark,
    fontFace: 'Arial',
    align: 'center',
    valign: 'middle',
  })

  // Filter chips
  slide.addText('Filter chips', {
    x: 4.2,
    y: 1.35,
    w: 4,
    h: 0.3,
    fontSize: 12,
    bold: true,
    color: COLORS.muted,
    fontFace: 'Arial',
  })
  slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
    x: 4.2,
    y: 1.75,
    w: 1.8,
    h: 0.45,
    fill: { color: COLORS.primary },
    rectRadius: 0.25,
  })
  slide.addText('All courses', {
    x: 4.2,
    y: 1.75,
    w: 1.8,
    h: 0.45,
    fontSize: 11,
    color: COLORS.surface,
    fontFace: 'Arial',
    align: 'center',
    valign: 'middle',
  })
  slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
    x: 6.15,
    y: 1.75,
    w: 2.2,
    h: 0.45,
    fill: { color: COLORS.surface },
    line: { color: COLORS.borderAlt, width: 1 },
    rectRadius: 0.25,
  })
  slide.addText('Aviation  6', {
    x: 6.15,
    y: 1.75,
    w: 2.2,
    h: 0.45,
    fontSize: 11,
    color: COLORS.navy,
    fontFace: 'Arial',
    align: 'center',
    valign: 'middle',
  })

  // Course card mock
  slide.addText('Course card', {
    x: 0.5,
    y: 2.7,
    w: 4,
    h: 0.3,
    fontSize: 12,
    bold: true,
    color: COLORS.muted,
    fontFace: 'Arial',
  })
  slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
    x: 0.5,
    y: 3.1,
    w: 3.4,
    h: 3.4,
    fill: { color: COLORS.surface },
    line: { color: '0F172A', width: 0.5, transparency: 90 },
    shadow: { type: 'outer', color: '0A0F2E', blur: 12, opacity: 0.12, offset: 3 },
    rectRadius: 0.18,
  })
  slide.addShape(pptx.shapes.RECTANGLE, {
    x: 0.5,
    y: 3.1,
    w: 3.4,
    h: 1.9,
    fill: { color: COLORS.primary },
  })
  slide.addText('Aviation, Hospitality &\nTravel Management', {
    x: 0.7,
    y: 5.15,
    w: 3,
    h: 0.6,
    fontSize: 12,
    bold: true,
    color: COLORS.navy,
    fontFace: 'Arial',
  })
  slide.addText('(AHTM)', {
    x: 0.7,
    y: 5.75,
    w: 1.5,
    h: 0.25,
    fontSize: 11,
    color: COLORS.muted,
    fontFace: 'Arial',
  })
  slide.addText('14 Months', {
    x: 2.3,
    y: 6.15,
    w: 1.4,
    h: 0.25,
    fontSize: 11,
    color: COLORS.primary,
    fontFace: 'Arial',
    align: 'right',
  })

  // Accordion + footer notes
  const notes = [
    ['Accordion', 'Curriculum / FAQ — measured height panels, 16px titles, badge pills'],
    ['Lead modal', 'Name / phone / email capture for brochure & Fast Track PDF'],
    ['Footer', '3-col desktop · compact mobile · social icon buttons'],
    ['Grids', 'Desktop: courses & blogs 4-up · tablet 2-up · mobile 2-up'],
  ]
  notes.forEach((n, i) => {
    const y = 2.7 + i * 0.95
    slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
      x: 4.3,
      y,
      w: 8.5,
      h: 0.85,
      fill: { color: COLORS.bgLight },
      rectRadius: 0.1,
    })
    slide.addText(n[0], {
      x: 4.55,
      y: y + 0.12,
      w: 8,
      h: 0.3,
      fontSize: 14,
      bold: true,
      color: COLORS.navy,
      fontFace: 'Arial',
    })
    slide.addText(n[1], {
      x: 4.55,
      y: y + 0.42,
      w: 8,
      h: 0.3,
      fontSize: 12,
      color: COLORS.muted,
      fontFace: 'Arial',
    })
  })
  addFooter(slide, 6, TOTAL)
}

// 7. Motion & interaction
{
  const slide = pptx.addSlide()
  slide.addShape(pptx.shapes.RECTANGLE, {
    x: 0,
    y: 0,
    w: 13.333,
    h: 7.5,
    fill: { color: COLORS.surface },
  })
  sectionTitle(slide, 'Motion & interaction', 'Presence without noise')

  const items = [
    ['Card hover', 'Lift ~2px + soft shadow · no child transforms'],
    ['Marquees', 'Partners, placements, alumni — pause on hover'],
    ['Accordions', '~360ms height ease · chevron rotate'],
    ['Header', 'Hide on scroll down / reveal on scroll up'],
    ['Forms', 'Focus ring primary · 48px min tap targets'],
    ['Reduced motion', 'Animations disabled via prefers-reduced-motion'],
  ]
  items.forEach((item, i) => {
    const col = i % 2
    const row = Math.floor(i / 2)
    const x = 0.5 + col * 6.3
    const y = 1.5 + row * 1.7
    slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
      x,
      y,
      w: 6,
      h: 1.45,
      fill: { color: row % 2 === 0 ? COLORS.bgGrey : COLORS.bgLight },
      rectRadius: 0.12,
    })
    slide.addShape(pptx.shapes.OVAL, {
      x: x + 0.3,
      y: y + 0.5,
      w: 0.35,
      h: 0.35,
      fill: { color: COLORS.accent },
    })
    slide.addText(item[0], {
      x: x + 0.9,
      y: y + 0.3,
      w: 4.8,
      h: 0.4,
      fontSize: 16,
      bold: true,
      color: COLORS.navy,
      fontFace: 'Arial',
    })
    slide.addText(item[1], {
      x: x + 0.9,
      y: y + 0.75,
      w: 4.8,
      h: 0.45,
      fontSize: 13,
      color: COLORS.muted,
      fontFace: 'Arial',
    })
  })
  addFooter(slide, 7, TOTAL)
}

// 8. Do / Don't
{
  const slide = pptx.addSlide()
  slide.addShape(pptx.shapes.RECTANGLE, {
    x: 0,
    y: 0,
    w: 13.333,
    h: 7.5,
    fill: { color: COLORS.surface },
  })
  sectionTitle(slide, 'Design rules', 'Keep the system coherent')

  slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
    x: 0.5,
    y: 1.4,
    w: 6,
    h: 5.2,
    fill: { color: 'EAF8EF' },
    rectRadius: 0.12,
  })
  slide.addText('Do', {
    x: 0.8,
    y: 1.65,
    w: 5.4,
    h: 0.4,
    fontSize: 20,
    bold: true,
    color: '1B7A3D',
    fontFace: 'Arial',
  })
  const dos = [
    'Use Primary #004EF6 for interactive actions',
    'Keep desktop body copy ≥ 16px',
    'Align cards in equal-height grids',
    'Prefer tokens over one-off hex values',
    'Full-bleed blue sections; content in column',
    'Yellow accent for emphasis, not large fills',
  ]
  dos.forEach((d, i) => {
    slide.addText(`•  ${d}`, {
      x: 0.85,
      y: 2.25 + i * 0.6,
      w: 5.3,
      h: 0.5,
      fontSize: 13,
      color: COLORS.navy,
      fontFace: 'Arial',
    })
  })

  slide.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
    x: 6.8,
    y: 1.4,
    w: 6,
    h: 5.2,
    fill: { color: 'FDEBEC' },
    rectRadius: 0.12,
  })
  slide.addText("Don't", {
    x: 7.1,
    y: 1.65,
    w: 5.4,
    h: 0.4,
    fontSize: 20,
    bold: true,
    color: 'B42318',
    fontFace: 'Arial',
  })
  const donts = [
    'Stack more !important on legacy CSS',
    'Use Inter / system fonts for brand UI',
    'Purple gradients or glow aesthetics',
    'Tiny 10–11px body text on desktop',
    'Misaligned durations across course cards',
    'Cards-in-hero or cluttered first viewport',
  ]
  donts.forEach((d, i) => {
    slide.addText(`•  ${d}`, {
      x: 7.15,
      y: 2.25 + i * 0.6,
      w: 5.3,
      h: 0.5,
      fontSize: 13,
      color: COLORS.navy,
      fontFace: 'Arial',
    })
  })
  addFooter(slide, 8, TOTAL)
}

// 9. Source map
{
  const slide = pptx.addSlide()
  slide.addShape(pptx.shapes.RECTANGLE, {
    x: 0,
    y: 0,
    w: 13.333,
    h: 7.5,
    fill: { color: COLORS.surface },
  })
  sectionTitle(slide, 'Where to find it in code', 'Single sources of truth')

  const sources = [
    ['Tokens & theme', 'app/globals.css → @theme { … }'],
    ['Spacing system', 'app/globals.css → --space-* / --edge-*'],
    ['Font loading', 'app/layout.tsx → next/font Poppins'],
    ['Course / category data', 'data/content.ts'],
    ['Lead-capture copy', 'data/modalConfig.ts'],
    ['Assets', 'data/assets.ts + public/assets/'],
    ['Components', 'components/ui/* · components/layout/*'],
    ['Page compositions', 'views/*'],
  ]
  sources.forEach((s, i) => {
    const y = 1.4 + i * 0.65
    slide.addText(s[0], {
      x: 0.6,
      y,
      w: 3.8,
      h: 0.5,
      fontSize: 14,
      bold: true,
      color: COLORS.navy,
      fontFace: 'Arial',
      valign: 'middle',
    })
    slide.addText(s[1], {
      x: 4.5,
      y,
      w: 8.2,
      h: 0.5,
      fontSize: 13,
      color: COLORS.primary,
      fontFace: 'Consolas',
      valign: 'middle',
    })
  })
  addFooter(slide, 9, TOTAL)
}

mkdirSync(dirname(outPath), { recursive: true })
await pptx.writeFile({ fileName: outPath })
console.log(`Wrote ${outPath}`)
