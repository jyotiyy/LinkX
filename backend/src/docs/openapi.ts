
export const openApiDocument = {
  openapi: "3.0.3",

  info: {
    title: "URL Shortener API",
    version: "1.0.0",
    description:
      "API documentation for the URL Shortener backend."
  },

  servers: [
    {
      url: "http://localhost:3000",
      description: "Local development server"
    }
  ],

  tags: [
    { name: "URLs", description: "URL management operations" },
    { name: "Redirect", description: "Short URL redirection" },
    { name: "QR Codes", description: "QR code generation" },
    { name: "Analytics", description: "URL analytics" }
  ],

  paths: {
    "/api/urls": {
      post: {
        tags: ["URLs"],
        summary: "Create a shortened URL",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["originalUrl"],
                properties: {
                  originalUrl: {
                    type: "string",
                    format: "uri",
                    example: "https://github.com"
                  },
                  customCode: {
                    type: "string",
                    example: "github"
                  }
                }
              }
            }
          }
        },
        responses: {
          "201": {
            description: "URL created successfully"
          },
          "400": {
            description: "Invalid request"
          },
          "409": {
            description: "Custom short code already exists"
          },
          "429": {
            description: "Rate limit exceeded"
          }
        }
      },

      get: {
        tags: ["URLs"],
        summary: "Get all shortened URLs",
        parameters: [
          {
            name: "page",
            in: "query",
            schema: { type: "integer", default: 1 }
          },
          {
            name: "limit",
            in: "query",
            schema: { type: "integer", default: 10 }
          },
          {
            name: "search",
            in: "query",
            schema: { type: "string" }
          },
          {
            name: "isActive",
            in: "query",
            schema: { type: "boolean" }
          },
          {
            name: "sortBy",
            in: "query",
            schema: {
              type: "string",
              enum: ["createdAt", "clickCount"]
            }
          },
          {
            name: "order",
            in: "query",
            schema: {
              type: "string",
              enum: ["asc", "desc"]
            }
          }
        ],
        responses: {
          "200": {
            description: "URLs retrieved successfully"
          }
        }
      }
    },

    "/api/urls/{shortCode}": {
      get: {
        tags: ["URLs"],
        summary: "Get a URL by short code",
        parameters: [
          {
            name: "shortCode",
            in: "path",
            required: true,
            schema: { type: "string" }
          }
        ],
        responses: {
          "200": { description: "URL found" },
          "404": { description: "URL not found" }
        }
      },

      delete: {
        tags: ["URLs"],
        summary: "Delete a shortened URL",
        parameters: [
          {
            name: "shortCode",
            in: "path",
            required: true,
            schema: { type: "string" }
          }
        ],
        responses: {
          "200": { description: "URL deleted" },
          "404": { description: "URL not found" }
        }
      }
    },

    "/api/urls/{shortCode}/click": {
      patch: {
        tags: ["URLs"],
        summary: "Increment URL click count",
        parameters: [
          {
            name: "shortCode",
            in: "path",
            required: true,
            schema: { type: "string" }
          }
        ],
        responses: {
          "200": { description: "Click count updated" },
          "404": { description: "URL not found or inactive" }
        }
      }
    },

    "/api/urls/{shortCode}/status": {
      patch: {
        tags: ["URLs"],
        summary: "Activate or deactivate a URL",
        parameters: [
          {
            name: "shortCode",
            in: "path",
            required: true,
            schema: { type: "string" }
          }
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["isActive"],
                properties: {
                  isActive: {
                    type: "boolean",
                    example: false
                  }
                }
              }
            }
          }
        },
        responses: {
          "200": { description: "URL status updated" },
          "404": { description: "URL not found" }
        }
      }
    },

    "/api/urls/{shortCode}/destination": {
      patch: {
        tags: ["URLs"],
        summary: "Update the destination URL",
        parameters: [
          {
            name: "shortCode",
            in: "path",
            required: true,
            schema: { type: "string" }
          }
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["originalUrl"],
                properties: {
                  originalUrl: {
                    type: "string",
                    format: "uri",
                    example: "https://example.com"
                  }
                }
              }
            }
          }
        },
        responses: {
          "200": { description: "Destination updated" },
          "400": { description: "Invalid URL" },
          "404": { description: "URL not found" }
        }
      }
    },

    "/api/urls/{shortCode}/expiration": {
      patch: {
        tags: ["URLs"],
        summary: "Update URL expiration",
        parameters: [
          {
            name: "shortCode",
            in: "path",
            required: true,
            schema: { type: "string" }
          }
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  expiresAt: {
                    type: "string",
                    format: "date-time",
                    nullable: true,
                    example: "2027-01-01T00:00:00.000Z"
                  }
                }
              }
            }
          }
        },
        responses: {
          "200": { description: "Expiration updated" },
          "404": { description: "URL not found" }
        }
      }
    },

    "/api/qr/{shortCode}": {
      get: {
        tags: ["QR Codes"],
        summary: "Generate a QR code",
        parameters: [
          {
            name: "shortCode",
            in: "path",
            required: true,
            schema: { type: "string" }
          }
        ],
        responses: {
          "200": {
            description: "QR code generated successfully"
          },
          "404": {
            description: "URL not found"
          }
        }
      }
    },

    "/{shortCode}": {
      get: {
        tags: ["Redirect"],
        summary: "Redirect to the original URL",
        parameters: [
          {
            name: "shortCode",
            in: "path",
            required: true,
            schema: { type: "string" }
          }
        ],
        responses: {
          "302": {
            description: "Redirect successful"
          },
          "404": {
            description: "URL not found, inactive, or expired"
          }
        }
      }
    }
  }
};
