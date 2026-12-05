
import { describe, it, expect } from "vitest";
import { Hono } from "hono";

import {
  createRateLimiter
} from "../../src/middleware/rate-limit.middleware.js";

describe("Rate Limiter", () => {

  it("should allow requests within the limit", async () => {

    const app = new Hono();

    app.use(
      "*",
      createRateLimiter({
        limit: 2,
        windowMs: 60000,
        keyGenerator: () => "test-client"
      })
    );

    app.get("/", (c) => {
      return c.json({ success: true });
    });

    const response = await app.request("/");

    expect(response.status).toBe(200);

    const body = await response.json();

    expect(body.success).toBe(true);

    expect(
      response.headers.get("X-RateLimit-Remaining")
    ).toBe("1");

  });

  it("should reject requests exceeding the limit", async () => {

    const app = new Hono();

    app.use(
      "*",
      createRateLimiter({
        limit: 1,
        windowMs: 60000,
        keyGenerator: () => "test-client"
      })
    );

    app.get("/", (c) => {
      return c.json({ success: true });
    });

    const first = await app.request("/");
    const second = await app.request("/");

    expect(first.status).toBe(200);

    expect(second.status).toBe(429);

    const body = await second.json();

    expect(body.success).toBe(false);

    expect(
      second.headers.get("Retry-After")
    ).not.toBeNull();

  });

});
