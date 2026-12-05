
import {
  describe,
  it,
  expect,
  beforeAll,
  afterAll
} from "vitest";

import app from "../../src/app.js";
import { prisma } from "../../src/config/db.js";

const databaseUrl = process.env.DATABASE_URL ?? "";

if (!databaseUrl.includes("url_shortener_test")) {
  throw new Error(
    "Unsafe test database! DATABASE_URL must point to url_shortener_test."
  );
}

const TEST_PREFIX = "it-";

const createdCodes = new Set<string>();

const generateTestCode = () => {
  return `${TEST_PREFIX}${Date.now().toString(36)}${Math.random()
    .toString(36)
    .slice(2, 5)}`;
};

beforeAll(async () => {
  await prisma.$connect();
});

afterAll(async () => {
  if (createdCodes.size > 0) {
    await prisma.url.deleteMany({
      where: {
        shortCode: {
          in: [...createdCodes]
        }
      }
    });
  }

  await prisma.$disconnect();
});

describe("URL API Integration Tests", () => {
  it("should connect to the test database", async () => {
    const count = await prisma.url.count();

    expect(count).toBeGreaterThanOrEqual(0);
  });

  it("should create a URL with a custom short code", async () => {
    const customCode = generateTestCode();

    const response = await app.request("/api/urls", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        originalUrl: "https://example.com",
        customCode
      })
    });

    expect(response.status).toBe(201);

    const body = await response.json();

    expect(body.success).toBe(true);
    expect(body.message).toBe("URL created successfully");
    expect(body.data.shortCode).toBe(customCode);
    expect(body.data.originalUrl).toBe("https://example.com/");

    createdCodes.add(customCode);

    const savedUrl = await prisma.url.findUnique({
      where: {
        shortCode: customCode
      }
    });

    expect(savedUrl).not.toBeNull();
    expect(savedUrl?.originalUrl).toBe("https://example.com/");
  });

  it("should retrieve an existing URL", async () => {
    const shortCode = generateTestCode();

    const created = await prisma.url.create({
      data: {
        originalUrl: "https://example.org/",
        shortCode
      }
    });

    createdCodes.add(shortCode);

    const response = await app.request(
      `/api/urls/${shortCode}`
    );

    expect(response.status).toBe(200);

    const body = await response.json();

    expect(body.success).toBe(true);
    expect(body.data.shortCode).toBe(created.shortCode);
    expect(body.data.originalUrl).toBe(created.originalUrl);
  });

  it("should update the original URL", async () => {
    const shortCode = generateTestCode();

    await prisma.url.create({
      data: {
        originalUrl: "https://old-example.com/",
        shortCode
      }
    });

    createdCodes.add(shortCode);

    const response = await app.request(
      `/api/urls/${shortCode}/destination`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          originalUrl: "https://new-example.com"
        })
      }
    );

    expect(response.status).toBe(200);

    const body = await response.json();

    expect(body.success).toBe(true);

    const updatedUrl = await prisma.url.findUnique({
      where: {
        shortCode
      }
    });

    expect(updatedUrl?.originalUrl).toBe(
      "https://new-example.com/"
    );
  });

  it("should deactivate a URL", async () => {
    const shortCode = generateTestCode();

    await prisma.url.create({
      data: {
        originalUrl: "https://example.com/",
        shortCode
      }
    });

    createdCodes.add(shortCode);

    const response = await app.request(
      `/api/urls/${shortCode}/status`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          isActive: false
        })
      }
    );

    expect(response.status).toBe(200);

    const updatedUrl = await prisma.url.findUnique({
      where: {
        shortCode
      }
    });

    expect(updatedUrl?.isActive).toBe(false);
  });

  it("should update URL expiration", async () => {
    const shortCode = generateTestCode();

    await prisma.url.create({
      data: {
        originalUrl: "https://example.com/",
        shortCode
      }
    });

    createdCodes.add(shortCode);

    const expiration = new Date(
      Date.now() + 24 * 60 * 60 * 1000
    ).toISOString();

    const response = await app.request(
      `/api/urls/${shortCode}/expiration`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          expiresAt: expiration
        })
      }
    );

    expect(response.status).toBe(200);

    const updatedUrl = await prisma.url.findUnique({
      where: {
        shortCode
      }
    });

    expect(updatedUrl?.expiresAt?.toISOString()).toBe(
      expiration
    );
  });

  it("should increment click count", async () => {
    const shortCode = generateTestCode();

    await prisma.url.create({
      data: {
        originalUrl: "https://example.com/",
        shortCode,
        clickCount: 0
      }
    });

    createdCodes.add(shortCode);

    const response = await app.request(
      `/api/urls/${shortCode}/click`,
      {
        method: "PATCH"
      }
    );

    expect(response.status).toBe(200);

    const updatedUrl = await prisma.url.findUnique({
      where: {
        shortCode
      }
    });

    expect(updatedUrl?.clickCount).toBe(1);
  });

  it("should delete an existing URL", async () => {
    const shortCode = generateTestCode();

    await prisma.url.create({
      data: {
        originalUrl: "https://example.com/",
        shortCode
      }
    });

    createdCodes.add(shortCode);

    const response = await app.request(
      `/api/urls/${shortCode}`,
      {
        method: "DELETE"
      }
    );

    expect(response.status).toBe(200);

    const body = await response.json();

    expect(body.success).toBe(true);

    const deletedUrl = await prisma.url.findUnique({
      where: {
        shortCode
      }
    });

    expect(deletedUrl).toBeNull();

    createdCodes.delete(shortCode);
  });

  it("should reject a duplicate custom short code", async () => {
    const shortCode = generateTestCode();

    await prisma.url.create({
      data: {
        originalUrl: "https://first-example.com/",
        shortCode
      }
    });

    createdCodes.add(shortCode);

    const response = await app.request("/api/urls", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        originalUrl: "https://second-example.com",
        customCode: shortCode
      })
    });

    expect(response.status).toBe(409);

    const count = await prisma.url.count({
      where: { shortCode }
    });

    expect(count).toBe(1);
  });

  it("should reject an invalid original URL", async () => {
    const response = await app.request("/api/urls", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        originalUrl: "not-a-valid-url"
      })
    });

    expect(response.status).toBe(400);

    const body = await response.json();

    expect(body.success).toBe(false);
    expect(body.error.code).toBe("VALIDATION_ERROR");
  });

  it("should reject a reserved custom short code", async () => {
    const response = await app.request("/api/urls", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        originalUrl: "https://example.com",
        customCode: "api"
      })
    });

    expect(response.status).toBe(400);
  });

  it("should reject an invalid custom short code", async () => {
    const response = await app.request("/api/urls", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        originalUrl: "https://example.com",
        customCode: "ab"
      })
    });

    expect(response.status).toBe(400);
  });

  it("should return 404 for a nonexistent URL", async () => {
    const response = await app.request(
      `/api/urls/${generateTestCode()}`
    );

    expect(response.status).toBe(404);
  });

  it("should reject a non-boolean active status", async () => {
    const shortCode = generateTestCode();

    await prisma.url.create({
      data: {
        originalUrl: "https://example.com/",
        shortCode
      }
    });

    createdCodes.add(shortCode);

    const response = await app.request(
      `/api/urls/${shortCode}/status`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          isActive: "false"
        })
      }
    );

    expect(response.status).toBe(400);
  });

  it("should return paginated URL results", async () => {
    const response = await app.request(
      "/api/urls?page=1&limit=5"
    );

    expect(response.status).toBe(200);

    const body = await response.json();

    expect(body.success).toBe(true);
    expect(body.data.pagination.page).toBe(1);
    expect(body.data.pagination.limit).toBe(5);
    expect(Array.isArray(body.data.urls)).toBe(true);
  });

  it("should filter active URLs", async () => {
    const shortCode = generateTestCode();

    await prisma.url.create({
      data: {
        originalUrl: "https://example.com/",
        shortCode,
        isActive: false
      }
    });

    createdCodes.add(shortCode);

    const response = await app.request(
      "/api/urls?isActive=true"
    );

    expect(response.status).toBe(200);

    const body = await response.json();

    expect(body.success).toBe(true);

    const returnedCodes = body.data.urls.map(
      (url: { shortCode: string }) => url.shortCode
    );

    expect(returnedCodes).not.toContain(shortCode);
  });

  it("should redirect a valid short code", async () => {
    const shortCode = generateTestCode();

    await prisma.url.create({
      data: {
        originalUrl: "https://example.com/",
        shortCode,
        isActive: true,
        clickCount: 0
      }
    });

    createdCodes.add(shortCode);

    const response = await app.request(`/${shortCode}`, {
      redirect: "manual"
    });

    expect(response.status).toBe(302);
    expect(response.headers.get("Location")).toBe(
      "https://example.com/"
    );
  });

  it("should increment click count after redirect", async () => {
    const shortCode = generateTestCode();

    await prisma.url.create({
      data: {
        originalUrl: "https://example.com/",
        shortCode,
        isActive: true,
        clickCount: 0
      }
    });

    createdCodes.add(shortCode);

    await app.request(`/${shortCode}`, {
      redirect: "manual"
    });

    const updatedUrl = await prisma.url.findUnique({
      where: { shortCode }
    });

    expect(updatedUrl?.clickCount).toBe(1);
  });

  it("should not redirect an inactive URL", async () => {
    const shortCode = generateTestCode();

    await prisma.url.create({
      data: {
        originalUrl: "https://example.com/",
        shortCode,
        isActive: false
      }
    });

    createdCodes.add(shortCode);

    const response = await app.request(`/${shortCode}`, {
      redirect: "manual"
    });

    expect(response.status).toBe(404);
  });

  it("should not redirect an expired URL", async () => {
    const shortCode = generateTestCode();

    await prisma.url.create({
      data: {
        originalUrl: "https://example.com/",
        shortCode,
        isActive: true,
        expiresAt: new Date(Date.now() - 60_000)
      }
    });

    createdCodes.add(shortCode);

    const response = await app.request(`/${shortCode}`, {
      redirect: "manual"
    });

    expect(response.status).toBe(404);
  });

  it("should return 404 for a nonexistent redirect code", async () => {
    const response = await app.request(
      `/${generateTestCode()}`,
      { redirect: "manual" }
    );

    expect(response.status).toBe(404);
  });

  it("should increment click count for multiple redirects", async () => {
    const shortCode = generateTestCode();

    await prisma.url.create({
      data: {
        originalUrl: "https://example.com/",
        shortCode,
        isActive: true,
        clickCount: 0
      }
    });

    createdCodes.add(shortCode);

    for (let i = 0; i < 3; i++) {
      const response = await app.request(`/${shortCode}`, {
        redirect: "manual"
      });

      expect(response.status).toBe(302);
    }

    const updatedUrl = await prisma.url.findUnique({
      where: { shortCode }
    });

    expect(updatedUrl?.clickCount).toBe(3);
  });

  it("should correctly count concurrent redirects", async () => {
    const shortCode = generateTestCode();
    const totalRequests = 20;

    await prisma.url.create({
      data: {
        originalUrl: "https://example.com/",
        shortCode,
        isActive: true,
        clickCount: 0
      }
    });

    createdCodes.add(shortCode);

    const responses = await Promise.all(
      Array.from({ length: totalRequests }, () =>
        app.request(`/${shortCode}`, {
          redirect: "manual"
        })
      )
    );

    for (const response of responses) {
      expect(response.status).toBe(302);
    }

    const updatedUrl = await prisma.url.findUnique({
      where: { shortCode }
    });

    expect(updatedUrl?.clickCount).toBe(totalRequests);
  });

  it("should preserve all concurrent click count updates", async () => {
    const shortCode = generateTestCode();
    const totalUpdates = 50;

    await prisma.url.create({
      data: {
        originalUrl: "https://example.com/",
        shortCode,
        isActive: true,
        clickCount: 0
      }
    });

    createdCodes.add(shortCode);

    await Promise.all(
      Array.from({ length: totalUpdates }, () =>
        prisma.url.update({
          where: { shortCode },
          data: {
            clickCount: {
              increment: 1
            }
          }
        })
      )
    );

    const updatedUrl = await prisma.url.findUnique({
      where: { shortCode }
    });

    expect(updatedUrl?.clickCount).toBe(totalUpdates);
  });
});
