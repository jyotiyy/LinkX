import type { Context } from "hono";
import { HTTPException } from "hono/http-exception";

import {
  getOverviewStats,
  getTopUrls,
  getRecentUrls,
  getUrlStats
} from "../services/analytics.service.js";

// ==========================================
// OVERVIEW
// ==========================================

export const overviewController = async (c: Context) => {
  const stats = await getOverviewStats();

  return c.json({
    success: true,
    data: stats
  });
};

// ==========================================
// TOP URLS
// ==========================================

export const topUrlsController = async (c: Context) => {
  const requestedLimit = Number(c.req.query("limit")) || 5;

  const limit = Math.min(
    100,
    Math.max(1, requestedLimit)
  );

  const urls = await getTopUrls(limit);

  return c.json({
    success: true,
    count: urls.length,
    data: urls
  });
};

// ==========================================
// RECENT URLS
// ==========================================

export const recentUrlsController = async (c: Context) => {
  const requestedLimit = Number(c.req.query("limit")) || 5;

  const limit = Math.min(
    100,
    Math.max(1, requestedLimit)
  );

  const urls = await getRecentUrls(limit);

  return c.json({
    success: true,
    count: urls.length,
    data: urls
  });
};

// ==========================================
// INDIVIDUAL URL STATISTICS
// ==========================================

export const urlStatsController = async (c: Context) => {
  const shortCode = c.req.param("shortCode");

  if (!shortCode) {
    throw new HTTPException(400, {
      message: "Short code is required"
    });
  }

  const stats = await getUrlStats(shortCode);

  if (!stats) {
    throw new HTTPException(404, {
      message: "URL not found"
    });
  }

  return c.json({
    success: true,
    data: stats
  });
};