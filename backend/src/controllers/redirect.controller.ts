import type { Context } from "hono";

import {
  getActiveUrlByShortCode,
  incrementClickCount
} from "../services/url.service.js";

export const redirectController = async (c: Context) => {
  const shortCode = c.req.param("shortCode");

  // Validate shortCode
  if (!shortCode) {
    return c.json(
      {
        success: false,
        message: "Short code is required"
      },
      400
    );
  }

  const url = await getActiveUrlByShortCode(shortCode);

  if (!url) {
    return c.json(
      {
        success: false,
        message: "URL not found, inactive, or expired"
      },
      404
    );
  }

  const result = await incrementClickCount(shortCode);

  if (result.count === 0) {
    return c.json(
      {
        success: false,
        message: "URL is no longer active"
      },
      404
    );
  }

  return c.redirect(url.originalUrl, 302);
};