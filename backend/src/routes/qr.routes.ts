
import { Hono } from "hono";

import {
  generateQRCodeController
} from "../controllers/qr.controller.js";

const qrRoutes = new Hono();

qrRoutes.get(
  "/:shortCode",
  generateQRCodeController
);

export default qrRoutes;
