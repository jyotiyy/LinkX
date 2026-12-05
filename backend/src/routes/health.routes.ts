
import { Hono } from "hono";

import {
  healthController,
  databaseHealthController
} from "../controllers/health.controller.js";

const healthRoutes = new Hono();

healthRoutes.get("/", healthController);

healthRoutes.get("/db", databaseHealthController);

export default healthRoutes;
