
import { Hono } from "hono";

import apiRoutes from "./api.routes.js";
import analyticsRoutes from "./analytics.routes.js";
import healthRoutes from "./health.routes.js";
import qrRoutes from "./qr.routes.js";

import {
  redirectController
} from "../controllers/redirect.controller.js";

const routes = new Hono();

// API routes
routes.route("/api", apiRoutes);

// Analytics routes
routes.route("/api/analytics", analyticsRoutes);

// QR code routes
routes.route("/api/qr", qrRoutes);

// Health routes
routes.route("/health", healthRoutes);

// Dynamic redirect route MUST be last
routes.get("/:shortCode", redirectController);

export default routes;
