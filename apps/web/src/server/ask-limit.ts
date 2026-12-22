// Small in-memory limiter (per server instance): enough to stop casual abuse of the API key.
const hits = new Map<string, number[]>();
const WINDOW = 10 * 60_000, MAX = 20;
export function limited(ip: string, now = Date.now()) {
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < WINDOW)) hits.delete(k);
  return recent.length > MAX;
}
export const resetLimiter = () => hits.clear();
