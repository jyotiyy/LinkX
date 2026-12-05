
import type { Context } from "hono";
import { z } from "zod";
import { HTTPException } from "hono/http-exception";

import {
  createUrl,
  getUrlByShortCode,
  getAllUrls,
  incrementClickCount,
  deleteUrl,
  updateUrlStatus,
  updateOriginalUrl,
  updateUrlExpiration
} from "../services/url.service.js";

import {
  originalUrlSchema,
  normalizeUrl
} from "../utils/url-validator.js";

// ==================================
// SHORT CODE VALIDATION HELPER
// ==================================

const getShortCode = (c: Context): string => {
  const shortCode = c.req.param("shortCode");

  if (!shortCode) {
    throw new HTTPException(400, {
      message: "Short code is required"
    });
  }

  return shortCode;
};

// ==================================
// REQUEST BODY VALIDATION
// ==================================

const createUrlSchema = z.object({
  originalUrl: originalUrlSchema,

  customCode: z
    .string()
    .trim()
    .min(3, "Short code must have at least 3 characters")
    .max(16, "Short code cannot exceed 16 characters")
    .regex(
      /^[a-zA-Z0-9_-]+$/,
      "Short code can contain only letters, numbers, hyphens and underscores"
    )
    .optional()
    .refine(
      (code) =>
        !code ||
        !["api", "health"].includes(code.toLowerCase()),
      {
        message: "This short code is reserved"
      }
    )
});

// ==================================
// CREATE URL
// ==================================

export const createUrlController = async (c: Context) => {
  const body = await c.req.json();

  const result = createUrlSchema.safeParse(body);

  if (!result.success) {
    return c.json(
      {
        success: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "Invalid request body",
          details: result.error.issues.map((issue) => ({
            field: issue.path.join("."),
            message: issue.message
          }))
        }
      },
      400
    );
  }

  const { originalUrl, customCode } = result.data;

  // Normalize URL before saving
  const normalizedUrl = normalizeUrl(originalUrl);

  const url = await createUrl(
    normalizedUrl,
    customCode
  );

  const shortUrl = `${new URL(c.req.url).origin}/${url.shortCode}`;

  return c.json(
    {
      success: true,
      message: "URL created successfully",
      data: {
        originalUrl: url.originalUrl,
        shortCode: url.shortCode,
        shortUrl
      }
    },
    201
  );
};

// ==================================
// GET URL
// ==================================

export const getUrlController = async (c: Context) => {
  const shortCode = getShortCode(c);

  const url = await getUrlByShortCode(shortCode);

  if (!url) {
    throw new HTTPException(404, {
      message: "URL not found"
    });
  }

  return c.json({
    success: true,
    data: url
  });
};

// ==================================
// INCREMENT CLICK COUNT
// ==================================

export const incrementClickController = async (c: Context) => {
  const shortCode = getShortCode(c);

  const result = await incrementClickCount(shortCode);

  if (result.count === 0) {
    throw new HTTPException(404, {
      message: "URL not found or inactive"
    });
  }

  return c.json({
    success: true,
    message: "Click count updated successfully"
  });
};

// ==================================
// DELETE URL
// ==================================

export const deleteUrlController = async (c: Context) => {
  const shortCode = getShortCode(c);

  const result = await deleteUrl(shortCode);

  if (result.count === 0) {
    throw new HTTPException(404, {
      message: "URL not found"
    });
  }

  return c.json({
    success: true,
    message: "URL deleted successfully"
  });
};

// ==================================
// GET ALL URLS
// ==================================

export const getAllUrlsController = async (c: Context) => {

  // Pagination
  const page = Math.max(
    1,
    Number(c.req.query("page")) || 1
  );

  const limit = Math.min(
    100,
    Math.max(1, Number(c.req.query("limit")) || 10)
  );

  // Search
  const search = c.req.query("search")?.trim();

  // Active status
  const activeParam = c.req.query("isActive");

  let isActive: boolean | undefined;

  if (activeParam === "true") {
    isActive = true;
  } else if (activeParam === "false") {
    isActive = false;
  }

  // Sorting
  const sortParam = c.req.query("sortBy");

  const sortBy =
    sortParam === "clickCount"
      ? "clickCount"
      : "createdAt";

  const orderParam = c.req.query("order");

  const order =
    orderParam === "asc"
      ? "asc"
      : "desc";

  const result = await getAllUrls(
    page,
    limit,
    search,
    isActive,
    sortBy,
    order
  );

  return c.json({
    success: true,
    data: result
  });
};

// ==================================
// UPDATE URL STATUS
// ==================================

const updateStatusSchema = z.object({
  isActive: z.boolean()
});

export const updateUrlStatusController = async (c: Context) => {
  const shortCode = getShortCode(c);

  const body = await c.req.json();

  const result = updateStatusSchema.safeParse(body);

  if (!result.success) {
    return c.json(
      {
        success: false,
        message: "isActive must be a boolean"
      },
      400
    );
  }

  const updated = await updateUrlStatus(
    shortCode,
    result.data.isActive
  );

  if (updated.count === 0) {
    throw new HTTPException(404, {
      message: "URL not found"
    });
  }

  return c.json({
    success: true,
    message: result.data.isActive
      ? "URL activated successfully"
      : "URL deactivated successfully"
  });
};

// ==================================
// UPDATE ORIGINAL URL
// ==================================

const updateOriginalUrlSchema = z.object({
  originalUrl: originalUrlSchema
});

export const updateOriginalUrlController = async (c: Context) => {
  const shortCode = getShortCode(c);

  const body = await c.req.json();

  const result = updateOriginalUrlSchema.safeParse(body);

  if (!result.success) {
    return c.json(
      {
        success: false,
        message: "Invalid original URL",
        errors: result.error.flatten()
      },
      400
    );
  }

  // Normalize validated URL
  const normalizedUrl = normalizeUrl(
    result.data.originalUrl
  );

  const updated = await updateOriginalUrl(
    shortCode,
    normalizedUrl
  );

  if (updated.count === 0) {
    throw new HTTPException(404, {
      message: "URL not found"
    });
  }

  return c.json({
    success: true,
    message: "Original URL updated successfully"
  });
};

// ==================================
// UPDATE URL EXPIRATION
// ==================================

const updateExpirationSchema = z.object({
  expiresAt: z.string().datetime().nullable()
});

export const updateUrlExpirationController = async (c: Context) => {
  const shortCode = getShortCode(c);

  const body = await c.req.json();

  const result = updateExpirationSchema.safeParse(body);

  if (!result.success) {
    return c.json(
      {
        success: false,
        message: "expiresAt must be a valid ISO date or null"
      },
      400
    );
  }

  const expiresAt = result.data.expiresAt
    ? new Date(result.data.expiresAt)
    : null;

  const updated = await updateUrlExpiration(
    shortCode,
    expiresAt
  );

  if (updated.count === 0) {
    throw new HTTPException(404, {
      message: "URL not found"
    });
  }

  return c.json({
    success: true,
    message: "Expiration date updated successfully"
  });
};
