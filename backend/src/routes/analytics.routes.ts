import { Hono } from "hono";

import {
  overviewController,
  topUrlsController,
  recentUrlsController,
  urlStatsController
} from "../controllers/analytics.controller.js";

const analyticsRoutes = new Hono();

analyticsRoutes.get("/overview", overviewController);

analyticsRoutes.get("/top-urls", topUrlsController);

analyticsRoutes.get("/recent-urls", recentUrlsController);

analyticsRoutes.get("/:shortCode", urlStatsController);

export default analyticsRoutes;