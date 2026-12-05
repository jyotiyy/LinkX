import type { MiddlewareHandler } from "hono";

export const bodyLimitMiddleware: MiddlewareHandler =
  async (c, next) => {

    const contentLength = c.req.header("Content-Length");

    if (
      contentLength &&
      Number(contentLength) > 10 * 1024
    ) {
      return c.json(
        {
          success: false,
          message: "Request body is too large"
        },
        413
      );
    }

    await next();
  };