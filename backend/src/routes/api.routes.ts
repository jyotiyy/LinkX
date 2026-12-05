
import { Hono } from "hono";

import {
  createUrlController,
  getUrlController,
  incrementClickController,
  deleteUrlController,
  getAllUrlsController,
  updateUrlStatusController,
  updateOriginalUrlController,
  updateUrlExpirationController
} from "../controllers/url.controller.js";

import {
  createUrlRateLimiter
} from "../middleware/rate-limit.middleware.js";
const apiRoutes = new Hono();

// Create URL
apiRoutes.post(
  "/urls",
  createUrlRateLimiter,
  createUrlController
);

// Get URL
apiRoutes.get("/urls/:shortCode", getUrlController);

// Increment click count
apiRoutes.patch(
  "/urls/:shortCode/click",
  incrementClickController
);

// Delete URL
apiRoutes.delete(
  "/urls/:shortCode",
  deleteUrlController
);
apiRoutes.get("/urls", getAllUrlsController);
apiRoutes.patch(
  "/urls/:shortCode/status",
  updateUrlStatusController
);

apiRoutes.patch(
  "/urls/:shortCode/destination",
  updateOriginalUrlController
);

apiRoutes.patch(
  "/urls/:shortCode/expiration",
  updateUrlExpirationController
);
export default apiRoutes;
