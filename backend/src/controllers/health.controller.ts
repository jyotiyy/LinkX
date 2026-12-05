
import type { Context } from "hono";
import { prisma } from "../config/db.js";

// Basic application health check
export const healthController = (c: Context) => {
  return c.json(
    {
      success: true,
      message: "URL Shortener API is healthy",
      timestamp: new Date().toISOString(),
      uptime: process.uptime()
    },
    200
  );
};

// Database connectivity health check
export const databaseHealthController = async (c: Context) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    return c.json(
      {
        success: true,
        message: "Database connection is healthy",
        database: "connected",
        timestamp: new Date().toISOString()
      },
      200
    );
  } catch (error) {
    console.error("Database health check failed:", error);

    return c.json(
      {
        success: false,
        message: "Database connection failed",
        database: "disconnected",
        timestamp: new Date().toISOString()
      },
      503
    );
  }
};
