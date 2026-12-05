
import type { ErrorHandler } from "hono";
import { HTTPException } from "hono/http-exception";

import { Prisma } from "../generated/prisma/client.js";
import { env } from "../config/env.js";

export const errorHandler: ErrorHandler = (err, c) => {

  // =====================================
  // 1. LOG ERROR
  // =====================================

  console.error("Backend Error:", err);

  // =====================================
  // 2. HANDLE HTTP EXCEPTIONS
  // =====================================

  if (err instanceof HTTPException) {
    return c.json(
      {
        success: false,
        error: {
          code: "HTTP_ERROR",
          message: err.message
        }
      },
      err.status
    );
  }

  // =====================================
  // 3. HANDLE PRISMA ERRORS
  // =====================================

  if (err instanceof Prisma.PrismaClientKnownRequestError) {

    if (err.code === "P2002") {
      return c.json(
        {
          success: false,
          error: {
            code: "DUPLICATE_RECORD",
            message: "A record with this value already exists"
          }
        },
        409
      );
    }

    if (err.code === "P2003") {
      return c.json(
        {
          success: false,
          error: {
            code: "FOREIGN_KEY_ERROR",
            message: "Related record does not exist"
          }
        },
        409
      );
    }

    if (err.code === "P2025") {
      return c.json(
        {
          success: false,
          error: {
            code: "RECORD_NOT_FOUND",
            message: "Requested record was not found"
          }
        },
        404
      );
    }

    if (err.code === "P2024") {
      return c.json(
        {
          success: false,
          error: {
            code: "DATABASE_TIMEOUT",
            message: "Database temporarily unavailable"
          }
        },
        503
      );
    }
  }

  // =====================================
  // 4. HANDLE UNKNOWN ERRORS
  // =====================================

  const message =
    err instanceof Error
      ? err.message
      : "An unexpected error occurred";

  return c.json(
    {
      success: false,
      error: {
        code: "INTERNAL_SERVER_ERROR",
        message:
          env.NODE_ENV === "production"
            ? "Internal Server Error"
            : message
      }
    },
    500
  );
};
