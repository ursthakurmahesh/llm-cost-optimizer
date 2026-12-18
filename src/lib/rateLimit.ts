/**
 * A fixed-window limiter, in memory. Good enough for a single-instance deploy
 * and for local dev, which is what this app has today: the brief asks for a
 * limit per IP, and the honest note is that on a multi-instance host each
 * instance counts separately. The interface is small so swapping in a shared
 * store later touches one file.
 */
export interface RateLimitDecision {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export interface RateLimiter {
  check(key: string): RateLimitDecision;
}

interface Options {
  limit: number;
  windowMs: number;
  now?: () => number;
}

interface Entry {
  count: number;
  resetAt: number;
}

const MAX_TRACKED_KEYS = 10_000;

export function createRateLimiter({ limit, windowMs, now = Date.now }: Options): RateLimiter {
  const hits = new Map<string, Entry>();

  function prune(t: number) {
    if (hits.size <= MAX_TRACKED_KEYS) return;
    for (const [key, entry] of hits) {
      if (entry.resetAt <= t) hits.delete(key);
    }
  }

  return {
    check(key: string): RateLimitDecision {
      const t = now();
      const entry = hits.get(key);

      if (!entry || entry.resetAt <= t) {
        prune(t);
        hits.set(key, { count: 1, resetAt: t + windowMs });
        return { allowed: true, remaining: limit - 1, retryAfterSeconds: 0 };
      }

      if (entry.count >= limit) {
        return {
          allowed: false,
          remaining: 0,
          retryAfterSeconds: Math.max(1, Math.ceil((entry.resetAt - t) / 1000)),
        };
      }

      entry.count += 1;
      return { allowed: true, remaining: limit - entry.count, retryAfterSeconds: 0 };
    },
  };
}

/** The client address as the hosting platform reports it, with a local fallback. */
export function clientKey(headers: Headers): string {
  const forwarded = headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return headers.get('x-real-ip') ?? 'unknown';
}
