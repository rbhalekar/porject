/**
 * Simple in-memory rate limiter for public POST routes.
 * Replace with Upstash/Redis in multi-instance production.
 */

type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();

function hashKey(parts: string[]): string {
  const salt = process.env.RATE_LIMIT_SALT || "dev-salt";
  const raw = `${salt}:${parts.join(":")}`;
  let h = 0;
  for (let i = 0; i < raw.length; i += 1) {
    h = (h << 5) - h + raw.charCodeAt(i);
    h |= 0;
  }
  return String(h);
}

export function checkRateLimit(options: {
  route: string;
  ip: string;
  limit: number;
  windowMs: number;
  email?: string;
}): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const keys = [hashKey([options.route, "ip", options.ip])];
  if (options.email) {
    keys.push(hashKey([options.route, "email", options.email.toLowerCase()]));
  }

  let retryAfterSec = 0;
  for (const key of keys) {
    const existing = buckets.get(key);
    if (!existing || existing.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + options.windowMs });
      continue;
    }
    if (existing.count >= options.limit) {
      retryAfterSec = Math.max(
        retryAfterSec,
        Math.ceil((existing.resetAt - now) / 1000),
      );
      return { allowed: false, retryAfterSec };
    }
    existing.count += 1;
  }

  return { allowed: true, retryAfterSec: 0 };
}

export function clientIp(request: Request): string {
  const fwd = request.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0]?.trim() || "unknown";
  return request.headers.get("x-real-ip") || "unknown";
}
