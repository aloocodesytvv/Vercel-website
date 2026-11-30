// Best-effort in-memory rate limiting for the public forms.
// Each serverless instance keeps its own counters, so this is a soft limit
// (a bot could spread requests across instances), not a hard guarantee —
// enough to stop one person hammering the board, login, or status lookup.
// Timestamps older than the window are pruned on every check.
const hits = new Map<string, number[]>()

export function recordHit(key: string) {
  const list = hits.get(key) ?? []
  list.push(Date.now())
  hits.set(key, list)
}

export function isOverLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now()
  const list = (hits.get(key) ?? []).filter((time) => now - time < windowMs)
  hits.set(key, list)
  return list.length >= limit
}

export function clientIp(request: Request) {
  const forwarded = request.headers.get('x-forwarded-for')
  return forwarded?.split(',')[0]?.trim() || 'unknown'
}
