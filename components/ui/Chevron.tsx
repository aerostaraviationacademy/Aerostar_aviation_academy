type ChevronProps = {
  className?: string
  direction?: 'left' | 'right'
}

// Soft, rounded chevron used site-wide in place of the old sharp arrows for a
// friendlier feel. Sizes with the surrounding text (1em) and inherits its color.
export default function Chevron({ className = '', direction = 'right' }: ChevronProps) {
  return (
    <svg
      className={`chevron-icon ${className}`.trim()}
      width="1em"
      height="1em"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.25}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      style={direction === 'left' ? { transform: 'scaleX(-1)' } : undefined}
    >
      <path d="M9 5.5 15.5 12 9 18.5" />
    </svg>
  )
}
