
import type { Context } from "hono";
import { HTTPException } from "hono/http-exception";

import { getUrlByShortCode } from "../services/url.service.js";
import { generateQRCode } from "../utils/qr-code.js";

export const generateQRCodeController = async (c: Context) => {

  const shortCode = c.req.param("shortCode");

  if (!shortCode) {
    throw new HTTPException(400, {
      message: "Short code is required"
    });
  }

  // Find the URL
  const url = await getUrlByShortCode(shortCode);

  if (!url) {
    throw new HTTPException(404, {
      message: "URL not found"
    });
  }

  // Build the short URL
  const shortUrl = `${new URL(c.req.url).origin}/${url.shortCode}`;

  // Generate QR code
  const qrCode = await generateQRCode(shortUrl);

  return c.json({
    success: true,
    message: "QR code generated successfully",
    data: {
      shortCode: url.shortCode,
      shortUrl,
      qrCode
    }
  });
};
