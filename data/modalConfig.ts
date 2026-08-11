export type LeadCaptureEntryId = 'hero_brochure' | 'courses_placement' | 'placements_placement'

/**
 * The file handed over once a lead submits. `null` means the funnel is
 * fulfilled by the team out-of-band (email) with nothing to download.
 */
export type LeadFulfilment = {
  /** Path under `public/`. */
  url: string
  /** Filename the visitor's browser saves it as. */
  fileName: string
  linkLabel: string
}

export type LeadCaptureConfig = {
  buttonLabel: string
  modalTitle: string
  modalDescription: string
  fulfilment: LeadFulfilment | null
}

export const leadCaptureConfig: Record<LeadCaptureEntryId, LeadCaptureConfig> = {
  hero_brochure: {
    buttonLabel: 'Download Course Brochure',
    modalTitle: 'Download Course Brochure',
    modalDescription:
      'Enter your details and the full Aerostar course brochure will download right away.',
    // The 11-page certificate brochure. Kept deliberately separate from the
    // Fast Track PDF below — the two funnels must never hand over each other's
    // file.
    fulfilment: {
      url: '/course-brochure.pdf',
      fileName: 'Aerostar-Course-Brochure.pdf',
      linkLabel: 'Download Course Brochure',
    },
  },
  courses_placement: {
    buttonLabel: 'Fast Track Courses',
    modalTitle: 'Fast Track Courses',
    modalDescription:
      'Enter your details and the Fast Track Courses details PDF will download right away.',
    // Fast Track funnel fulfilment — deliberately NOT the certificate brochure.
    // Supplied asset: replace the file at this path to update it.
    fulfilment: {
      url: '/fast-track-courses.pdf',
      fileName: 'Aerostar-Fast-Track-Courses.pdf',
      linkLabel: 'Download Fast Track Courses PDF',
    },
  },
  placements_placement: {
    buttonLabel: 'Placement Performance 2025–26',
    modalTitle: 'Placement Performance 2025–26',
    modalDescription:
      'Enter your details to request our latest placement performance report for the 2025–26 academic year.',
    fulfilment: null,
  },
}
