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
            {config.fulfilment
              ? 'Thank you! Your download has started.'
              : "Thank you! We'll be in touch shortly."}
          </p>
          {config.fulfilment ? (
            /* The download already fired on submit (see ModalProvider). This
               anchor is the fallback for anyone whose browser blocked it —
               a real link, so it always works on a direct click. */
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
