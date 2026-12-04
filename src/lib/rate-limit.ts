/**
 * Small in-memory sliding-window rate limiter.
 * Good for a single App Service instance; if you scale out, move this to Redis or similar.
 */
type Bucket = number[];
const buckets = new Map<string, Bucket>();

export function rateLimit(key: string, limit: number, windowMs: number): { ok: boolean; retryAfter: number } {
  const now = Date.now();
  const hits = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
  if (hits.length >= limit) {
    buckets.set(key, hits);
    return { ok: false, retryAfter: Math.ceil((windowMs - (now - hits[0])) / 1000) };
  }
  hits.push(now);
  buckets.set(key, hits);
  if (buckets.size > 5000) {
    for (const [k, v] of buckets) if (!v.some((t) => now - t < windowMs)) buckets.delete(k);
  }
  return { ok: true, retryAfter: 0 };
}

/**
 * The client address as seen by the nearest proxy. The right-most X-Forwarded-For entry is the one
 * appended by our own front end (Azure / Next.js server); left-most entries can be forged by the client.
 */
export function clientIp(headers: Headers): string {
  const fwd = headers.get("x-forwarded-for");
  if (fwd) {
    const last = fwd.split(",").map((s) => s.trim()).filter(Boolean).pop() ?? "";
    // strip a port from IPv4 "1.2.3.4:5678" (Azure adds one) but keep IPv6 intact
    return /^\d+\.\d+\.\d+\.\d+:\d+$/.test(last) ? last.replace(/:\d+$/, "") : last || "unknown";
  }
  return headers.get("x-real-ip") || "unknown";
}
