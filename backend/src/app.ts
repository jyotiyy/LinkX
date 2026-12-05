
import { Hono } from "hono";
import { swaggerUI } from "@hono/swagger-ui";

import { openApiDocument } from "./docs/openapi.js";
import routes from "./routes/index.js";

import { bodyLimitMiddleware } from "./middleware/body-limit.middleware.js";
import { loggerMiddleware } from "./middleware/logger.middleware.js";
import { responseMiddleware } from "./middleware/response.middleware.js";

import { errorHandler } from "./errors/error-handler.js";
import { securityMiddleware } from "./middleware/security.middleware.js";
import { corsMiddleware } from "./middleware/cors.middleware.js";
const app = new Hono();

app.onError(errorHandler);

app.use("*", securityMiddleware);
app.use("*", corsMiddleware);

app.use("*", loggerMiddleware);
app.use("*", responseMiddleware);
app.use("/api/*", bodyLimitMiddleware);

// ========================================
// 3. ROOT ROUTE
// ========================================

app.get("/", (c) => {
  return c.text("URL Shortener Backend is Running!");
});

// ========================================
// 4. OPENAPI DOCUMENTATION
// ========================================

app.get("/openapi.json", (c) => {
  return c.json(openApiDocument);
});

// ========================================
// 5. SWAGGER UI
// ========================================

app.get(
  "/docs",
  swaggerUI({
    url: "/openapi.json"
  })
);

// ========================================
// 6. APPLICATION ROUTES
// ========================================

app.route("/", routes);

// ========================================
// 7. NOT FOUND HANDLER
// ========================================

app.notFound((c) => {
  return c.json(
    {
      success: false,
      error: {
        message: "Route not found"
      }
    },
    404
  );
});

// Export app for server and tests
export default app;
