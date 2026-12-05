
import type { MiddlewareHandler } from "hono";

export const responseMiddleware: MiddlewareHandler = async (
  c,
  next
) => {
  const start = Date.now();

  await next();

  const duration = Date.now() - start;

  c.header("X-Response-Time", `${duration}ms`);
};
