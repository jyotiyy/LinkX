
import { cors } from "hono/cors";
import { env } from "../config/env.js";

const allowedOrigins =
  env.NODE_ENV === "production"
    ? ["https://your-frontend-domain.com"]
    : ["http://localhost:5173"];

export const corsMiddleware = cors({
  origin: allowedOrigins,
  allowMethods: [
    "GET",
    "POST",
    "PATCH",
    "DELETE",
    "OPTIONS"
  ],
  allowHeaders: [
    "Content-Type"
  ],
  maxAge: 600
});
