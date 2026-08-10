import { leadCaptureConfig, type LeadCaptureEntryId } from '../../data/modalConfig'
import { useLeadCaptureModal } from '../../context/ModalProvider'
import type { LeadCourseContext } from '../../utils/leads'
import { EnrollCtaButton, enrollCtaClassName } from './EnrollCtaButton'

type LeadCaptureButtonProps = {
  entryId: LeadCaptureEntryId
  className?: string
  /** Pass on course detail pages so the lead records which programme it came from. */
  course?: LeadCourseContext
}

export default function LeadCaptureButton({
  entryId,
  className = '',
  course,
}: LeadCaptureButtonProps) {
  const { openLeadCapture, thankYouEntryId } = useLeadCaptureModal()
  const config = leadCaptureConfig[entryId]
  const showThankYou = thankYouEntryId === entryId

  return (
    <div className={`lead-capture-button-wrap ${className}`.trim()}>
      {showThankYou ? (
        <div className="lead-capture-button__thank-you-wrap">
          <p className="lead-capture-button__thank-you form-success-celebrate" role="status">
            Thank you! We&apos;ll be in touch shortly.
          </p>
          {config.fulfilment ? (
            /* A real anchor, not a scripted download: the submit is async, so a
               programmatic click lands outside the user-gesture window and gets
               blocked. */
            <a
              href={config.fulfilment.url}
              download={config.fulfilment.fileName}
              className={`${enrollCtaClassName} lead-capture-button__download`}
            >
              {config.fulfilment.linkLabel}
            </a>
          ) : null}
        </div>
      ) : (
        <EnrollCtaButton onClick={() => openLeadCapture(entryId, course)}>
          {config.buttonLabel}
        </EnrollCtaButton>
      )}
    </div>
  )
}
