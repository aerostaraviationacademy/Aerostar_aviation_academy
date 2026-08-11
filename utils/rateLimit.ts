/**
 * In-memory IP rate limiter for `POST /api/leads`.
 *
 * The endpoint is public and unauthenticated, so without this it can be flooded
 * with junk leads or used to hammer the CRM webhook. This is the backstop; the
 * honeypot (see `components/ui/HoneypotField`) is the cheap first line.
 *
 * State lives in module memory, so the counter is **per server instance**. On a
 * single instance that is the whole story. If this ever scales out, each
 * serverless instance keeps its own map and the effective limit multiplies by
 * the instance count — move `hitsByKey` to a shared store (Upstash/Redis) at
 * that point; `checkRateLimit` keeps the same signature.
 */

const WINDOW_MS = 10 * 60 * 1000

/**
 * Deliberately generous. Indian mobile carriers put many subscribers behind one
 * public IP (CGNAT), so a whole Jio/Airtel egress can share this budget — and a
 * rate limiter that rejects genuine paid-traffic leads is worse than no limiter
 * at all. This still stops a flood cold; it just does not punish a busy IP.
 */
const MAX_SUBMISSIONS = 15

/** Only worth scanning the whole map once it has grown this far. */
const SWEEP_THRESHOLD = 1000

const hitsByKey = new Map<string, number[]>()

export type RateLimitResult = {
  allowed: boolean
  /** Seconds until the oldest hit ages out — feeds the `Retry-After` header. */
  retryAfter: number
}

function recentHits(timestamps: number[] | undefined, now: number): number[] {
  return timestamps ? timestamps.filter((at) => now - at < WINDOW_MS) : []
}

/** Drops keys whose hits have all expired, so the map cannot grow unbounded. */
function sweep(now: number) {
  for (const [key, timestamps] of hitsByKey) {
    const recent = recentHits(timestamps, now)
    if (recent.length === 0) hitsByKey.delete(key)
    else hitsByKey.set(key, recent)
  }
}

/**
 * Sliding window, read-only. Checking and recording are **separate** so that
 * submissions rejected as spam or invalid do not burn a real visitor's budget:
 * behind CGNAT a bot and a genuine customer share one address, and counting the
 * bot's junk would lock the customer out of a form they are entitled to use.
 * Only submissions that actually reach the CRM are recorded.
 */
export function checkRateLimit(key: string | null): RateLimitResult {
  // No usable client address — see `clientIpFrom`. Fail open.
  if (key === null) return { allowed: true, retryAfter: 0 }

  const now = Date.now()

  if (hitsByKey.size > SWEEP_THRESHOLD) sweep(now)

  const recent = recentHits(hitsByKey.get(key), now)
  hitsByKey.set(key, recent)

  if (recent.length >= MAX_SUBMISSIONS) {
    const retryAfter = Math.ceil((WINDOW_MS - (now - recent[0])) / 1000)
    return { allowed: false, retryAfter: Math.max(retryAfter, 1) }
  }

  return { allowed: true, retryAfter: 0 }
}

/** Counts one accepted submission against the window. */
export function recordSubmission(key: string | null): void {
  if (key === null) return

  const now = Date.now()
  const recent = recentHits(hitsByKey.get(key), now)
  recent.push(now)
  hitsByKey.set(key, recent)
}

/**
 * On Vercel the platform sets `x-forwarded-for`, so its first entry is the real
 * client.
 *
 * Returns `null` when no forwarding header is present, and the caller then
 * skips limiting entirely. Bucketing those together under a shared `unknown`
 * key would be far worse than not limiting: on any deployment that does not set
 * the header — a self-hosted `next start`, a misconfigured proxy — every
 * visitor on the site would share one budget and the whole form would stop
 * accepting leads after a handful of submissions.
 */
export function clientIpFrom(headers: Headers): string | null {
  const forwarded = headers.get('x-forwarded-for')
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim()
    if (first) return first
  }
  return headers.get('x-real-ip')?.trim() || null
}
