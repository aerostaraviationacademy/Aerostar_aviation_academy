import { LEAD_HONEYPOT_FIELD } from '../../utils/leads'

/**
 * Spam trap for every lead form. Bots fill each input they find; a real visitor
 * never sees this one, so any value in it means the submission is automated and
 * `/api/leads` drops it.
 *
 * Hidden by off-screen positioning rather than `display: none`, because the
 * simplest scrapers skip fields that are not rendered. `position: absolute`
 * also keeps it out of flow, so it never becomes a cell in the forms that lay
 * out on a grid.
 *
 * `tabIndex={-1}` keeps it off the keyboard path and `autoComplete="off"` stops
 * a browser from autofilling it — a filled trap on a genuine visitor would
 * silently discard their lead.
 */
export default function HoneypotField() {
  return (
    <div
      aria-hidden="true"
      style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, overflow: 'hidden' }}
    >
      <input
        type="text"
        name={LEAD_HONEYPOT_FIELD}
        defaultValue=""
        tabIndex={-1}
        autoComplete="off"
      />
    </div>
  )
}
