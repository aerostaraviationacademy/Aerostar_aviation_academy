'use client'

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { usePathname } from 'next/navigation'
import LeadCaptureModal from '../components/ui/LeadCaptureModal'
import { leadCaptureConfig, type LeadCaptureEntryId } from '../data/modalConfig'
import { submitLead, type LeadCourseContext } from '../utils/leads'

type LeadCaptureFormData = {
  name: string
  phone: string
  email: string
}

type LeadCaptureStatus = 'idle' | 'submitting' | 'error'

type ModalContextValue = {
  /** `context` carries the course when opened from a Fast Track detail page. */
  openLeadCapture: (entryId: LeadCaptureEntryId, context?: LeadCourseContext) => void
  closeLeadCapture: () => void
  submitLeadCapture: (data: LeadCaptureFormData) => void
  activeEntryId: LeadCaptureEntryId | null
  thankYouEntryId: LeadCaptureEntryId | null
}

const ModalContext = createContext<ModalContextValue | null>(null)

export function ModalProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const [activeEntryId, setActiveEntryId] = useState<LeadCaptureEntryId | null>(null)
  const [activeCourse, setActiveCourse] = useState<LeadCourseContext | null>(null)
  const [thankYouEntryId, setThankYouEntryId] = useState<LeadCaptureEntryId | null>(null)
  const [status, setStatus] = useState<LeadCaptureStatus>('idle')

  const openLeadCapture = useCallback(
    (entryId: LeadCaptureEntryId, context?: LeadCourseContext) => {
      setThankYouEntryId(null)
      setStatus('idle')
      setActiveCourse(context ?? null)
      setActiveEntryId(entryId)
    },
    [],
  )

  const closeLeadCapture = useCallback(() => {
    setActiveEntryId(null)
    setActiveCourse(null)
    setStatus('idle')
  }, [])

  const submitLeadCapture = useCallback(
    (data: LeadCaptureFormData) => {
      if (!activeEntryId) return
      const submittedEntry = activeEntryId
      setStatus('submitting')

      submitLead({
        entryId: submittedEntry,
        formType: 'modal',
        name: data.name,
        phone: data.phone,
        email: data.email,
        pagePath: pathname,
        courseId: activeCourse?.courseId,
        courseTitle: activeCourse?.courseTitle,
      })
        .then(() => {
          setActiveEntryId(null)
          setActiveCourse(null)
          setStatus('idle')
          setThankYouEntryId(submittedEntry)
        })
        .catch(() => {
          // Keep the modal open with the details intact so the lead can retry.
          setStatus('error')
        })
    },
    [activeEntryId, activeCourse, pathname],
  )

  const value = useMemo(
    () => ({
      openLeadCapture,
      closeLeadCapture,
      submitLeadCapture,
      activeEntryId,
      thankYouEntryId,
    }),
    [openLeadCapture, closeLeadCapture, submitLeadCapture, activeEntryId, thankYouEntryId],
  )

  const activeConfig = activeEntryId ? leadCaptureConfig[activeEntryId] : null

  return (
    <ModalContext.Provider value={value}>
      {children}
      {activeConfig && activeEntryId ? (
        <LeadCaptureModal
          title={activeConfig.modalTitle}
          description={activeConfig.modalDescription}
          submitting={status === 'submitting'}
          error={status === 'error'}
          onClose={closeLeadCapture}
          onSubmit={submitLeadCapture}
        />
      ) : null}
    </ModalContext.Provider>
  )
}

export function useLeadCaptureModal() {
  const context = useContext(ModalContext)
  if (!context) {
    throw new Error('useLeadCaptureModal must be used within ModalProvider')
  }
  return context
}
