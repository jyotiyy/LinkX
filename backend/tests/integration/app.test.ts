
import { describe, it, expect } from "vitest";

import app from "../../src/app.js";

describe("Application Integration Tests", () => {

  it("should respond to the root endpoint", async () => {

    const response = await app.request("/");

    expect(response.status).toBe(200);

    const body = await response.text();

    expect(body).toBe(
      "URL Shortener Backend is Running!"
    );

  });

  it("should serve the OpenAPI document", async () => {

    const response = await app.request("/openapi.json");

    expect(response.status).toBe(200);

    expect(response.headers.get("content-type"))
      .toContain("application/json");

    const body = await response.json();

    expect(body.openapi).toBeDefined();

    expect(body.info.title).toBe(
      "URL Shortener API"
    );

  });

  it("should serve Swagger UI", async () => {

    const response = await app.request("/docs");

    expect(response.status).toBe(200);

    expect(response.headers.get("content-type"))
      .toContain("text/html");

  });

  
it("should return 404 for unmatched routes", async () => {
  const response = await app.request(
    "/this-route/does-not-exist"
  );

  expect(response.status).toBe(404);

  const body = await response.json();

  expect(body.success).toBe(false);
  expect(body.error.message).toBe("Route not found");
});

it("should return 404 for an unknown short code", async () => {
  const response = await app.request(
    "/nonexistentcode123"
  );

  expect(response.status).toBe(404);

  const body = await response.json();

  expect(body.success).toBe(false);
  expect(body.message).toBe(
    "URL not found, inactive, or expired"
  );
});
it("should include security headers", async () => {
  const response = await app.request("/");

  expect(
    response.headers.get("X-Content-Type-Options")
  ).toBe("nosniff");

  expect(
    response.headers.get("X-Frame-Options")
  ).toBe("DENY");

  expect(
    response.headers.get("Referrer-Policy")
  ).toBe("strict-origin-when-cross-origin");
});


});
