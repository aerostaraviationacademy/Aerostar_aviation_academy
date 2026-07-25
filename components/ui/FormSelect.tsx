import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type SyntheticEvent,
} from 'react'

export type FormSelectOption = {
  value: string
  label: string
}

type FormSelectProps = {
  options: FormSelectOption[]
  defaultValue?: string
  placeholder?: string
  name?: string
  required?: boolean
}

const PANEL_GAP = 12
const PANEL_MAX_HEIGHT = 220

function getPanelMaxHeight(trigger: HTMLButtonElement) {
  const rect = trigger.getBoundingClientRect()
  let limitBottom = window.innerHeight - PANEL_GAP

  const ctaBanner = document.querySelector('.cta-banner')
  if (ctaBanner) {
    const ctaRect = ctaBanner.getBoundingClientRect()
    if (ctaRect.top > rect.bottom) {
      limitBottom = Math.min(limitBottom, ctaRect.top - PANEL_GAP)
    }
  }

  const spaceBelow = limitBottom - rect.bottom - 4
  return Math.min(PANEL_MAX_HEIGHT, Math.max(48, spaceBelow))
}

export default function FormSelect({
  options,
  defaultValue = '',
  placeholder,
  name,
  required,
}: FormSelectProps) {
  const [open, setOpen] = useState(false)
  const [value, setValue] = useState(defaultValue)
  const [panelMaxHeight, setPanelMaxHeight] = useState(PANEL_MAX_HEIGHT)
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const ignoreToggleUntilRef = useRef(0)
  const listboxId = useId()

  const selectedOption = options.find((option) => option.value === value)
  const displayLabel = selectedOption?.label ?? placeholder ?? ''
  const isPlaceholder = !selectedOption && Boolean(placeholder)

  const updatePanelLayout = useCallback(() => {
    const trigger = triggerRef.current
    if (!trigger) return

    setPanelMaxHeight(getPanelMaxHeight(trigger))
  }, [])

  useEffect(() => {
    if (!open) return

    updatePanelLayout()

    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false)
      }
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
      }
    }

    const onLayoutChange = () => {
      updatePanelLayout()
    }

    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    window.addEventListener('resize', onLayoutChange)
    window.addEventListener('scroll', onLayoutChange, true)

    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('resize', onLayoutChange)
      window.removeEventListener('scroll', onLayoutChange, true)
    }
  }, [open, updatePanelLayout])

  const selectOption = (
    event: SyntheticEvent,
    optionValue: string,
    isPlaceholderOption: boolean,
  ) => {
    // Options sit inside <label> wrappers on forms — stop the label from
    // re-activating the trigger (which would reopen the panel on mobile).
    event.preventDefault()
    event.stopPropagation()
    if (isPlaceholderOption) return
    setValue(optionValue)
    setOpen(false)
    // Ignore the delayed ghost click that can hit the trigger after close.
    ignoreToggleUntilRef.current = Date.now() + 450
  }

  return (
    <div ref={rootRef} className={`form-select${open ? ' form-select--open' : ''}`}>
      <button
        ref={triggerRef}
        type="button"
        className={`form-select__trigger${isPlaceholder ? ' form-select__trigger--placeholder' : ''}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        onClick={(event) => {
          event.preventDefault()
          event.stopPropagation()
          if (Date.now() < ignoreToggleUntilRef.current) return
          setOpen((previous) => {
            const next = !previous
            if (next) {
              requestAnimationFrame(updatePanelLayout)
            }
            return next
          })
        }}
      >
        <span className="form-select__value">{displayLabel}</span>
        <span className="form-select__chevron" aria-hidden="true" />
      </button>

      {open ? (
        <ul
          id={listboxId}
          className="form-select__panel"
          role="listbox"
          style={{ maxHeight: panelMaxHeight }}
          onMouseDown={(event) => {
            // Keep focus on trigger; block <label> default activation.
            event.preventDefault()
            event.stopPropagation()
          }}
          onClick={(event) => {
            event.stopPropagation()
          }}
        >
          {placeholder ? (
            <li
              role="option"
              aria-selected={value === ''}
              aria-disabled="true"
              className="form-select__option form-select__option--placeholder"
            >
              {placeholder}
            </li>
          ) : null}
          {options.map((option) => (
            <li
              key={option.value}
              role="option"
              aria-selected={value === option.value}
              className={`form-select__option${value === option.value ? ' form-select__option--selected' : ''}`}
              onPointerUp={(event) => {
                if (event.pointerType === 'touch' || event.pointerType === 'pen') {
                  selectOption(event, option.value, false)
                }
              }}
              onClick={(event) => selectOption(event, option.value, false)}
            >
              {option.label}
            </li>
          ))}
        </ul>
      ) : null}

      {name ? (
        <select
          name={name}
          required={required}
          value={value}
          onChange={() => undefined}
          className="form-select__native"
          tabIndex={-1}
          aria-hidden="true"
        >
          {placeholder ? <option value="">{placeholder}</option> : null}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ) : null}
    </div>
  )
}