
import type { Context, MiddlewareHandler } from "hono";
import { getConnInfo } from "@hono/node-server/conninfo";

interface RateLimitOptions {
  limit: number;
  windowMs: number;
  keyGenerator?: (c: Context) => string;
}

interface RateLimitRecord {
  count: number;
  resetAt: number;
}

export const createRateLimiter = ({
  limit,
  windowMs,
  keyGenerator
}: RateLimitOptions): MiddlewareHandler => {
  const requests = new Map<string, RateLimitRecord>();

  return async (c, next) => {
    let ip = "unknown";

    if (keyGenerator) {
      ip = keyGenerator(c);
    } else {
      try {
        ip = getConnInfo(c).remote.address || "unknown";
      } catch {
        // app.request() does not have a real Node HTTP connection.
        // Use a fallback key for in-memory/test requests.
        ip = "unknown";
      }
    }

    const now = Date.now();

    let record = requests.get(ip);

    if (!record || now >= record.resetAt) {
      record = {
        count: 0,
        resetAt: now + windowMs
      };
    }

    if (record.count >= limit) {
      const retryAfter = Math.max(
        1,
        Math.ceil((record.resetAt - now) / 1000)
      );

      c.header("X-RateLimit-Limit", String(limit));
      c.header("X-RateLimit-Remaining", "0");
      c.header(
        "X-RateLimit-Reset",
        String(Math.ceil(record.resetAt / 1000))
      );
      c.header("Retry-After", String(retryAfter));

      requests.set(ip, record);

      return c.json(
        {
          success: false,
          message: "Too many requests. Please try again later.",
          retryAfter
        },
        429
      );
    }

    record.count++;

    requests.set(ip, record);

    c.header("X-RateLimit-Limit", String(limit));
    c.header(
      "X-RateLimit-Remaining",
      String(Math.max(0, limit - record.count))
    );
    c.header(
      "X-RateLimit-Reset",
      String(Math.ceil(record.resetAt / 1000))
    );

    if (requests.size > 10000) {
      for (const [key, value] of requests.entries()) {
        if (now >= value.resetAt) {
          requests.delete(key);
        }
      }
    }

    await next();
  };
};

export const apiRateLimiter = createRateLimiter({
  limit: 100,
  windowMs: 60 * 1000
});

export const createUrlRateLimiter = createRateLimiter({
  limit: 10,
  windowMs: 60 * 1000
});
