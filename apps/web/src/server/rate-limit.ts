/**
 * Fixed-window in-memory limiter. Good for a single instance and for
 * defence-in-depth; on Vercel (many instances) use Upstash/Vercel KV —
 * documented in docs/SECURITY.md. Better Auth has its own limiter for auth routes.
 */
const hits = new Map<string, { n: number; reset: number }>();

export function rateLimit(key: string, max: number, windowMs: number, now = Date.now()): boolean {
  const h = hits.get(key);
  if (!h || now >= h.reset) {
    hits.set(key, { n: 1, reset: now + windowMs });
    if (hits.size > 10_000) for (const [k, v] of hits) if (v.reset < now) hits.delete(k);
    return true;
  }
  h.n += 1;
  return h.n <= max;
}
