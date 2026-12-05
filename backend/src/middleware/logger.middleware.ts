
import type { Context, Next } from "hono";

export const loggerMiddleware = async (
  c: Context,
  next: Next
) => {
  const start = Date.now();

  console.log(
    `[REQUEST] ${c.req.method} ${c.req.path}`
  );

  await next();

  const duration = Date.now() - start;

  console.log(
    `[RESPONSE] ${c.req.method} ${c.req.path} | ${c.res.status} | ${duration}ms`
  );
};
