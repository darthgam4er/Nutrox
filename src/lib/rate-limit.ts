// Tiny in-memory fixed-window rate limiter. Fine for a single instance / dev.
// On Vercel with multiple instances, swap for @upstash/ratelimit + Redis (same API).

type Bucket = { count: number; resetAt: number };
const buckets = new Map<string, Bucket>();

export function rateLimit(key: string, limit: number, windowMs: number): { ok: boolean; remaining: number } {
  const now = Date.now();
  const b = buckets.get(key);

  if (!b || now > b.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, remaining: limit - 1 };
  }
  if (b.count >= limit) return { ok: false, remaining: 0 };

  b.count += 1;
  return { ok: true, remaining: limit - b.count };
}

/** Best-effort client IP from proxy headers. */
export function clientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0]!.trim();
  return req.headers.get("x-real-ip") ?? "anonymous";
}

// Periodically drop expired buckets so the map doesn't grow unbounded.
if (typeof setInterval !== "undefined") {
  const t = setInterval(() => {
    const now = Date.now();
    for (const [k, v] of buckets) if (now > v.resetAt) buckets.delete(k);
  }, 5 * 60 * 1000);
  // Don't keep the event loop alive just for cleanup.
  (t as unknown as { unref?: () => void }).unref?.();
}
