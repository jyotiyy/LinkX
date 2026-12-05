
import { describe, it, expect } from "vitest";

import {
  validateOriginalUrl,
  originalUrlSchema,
  normalizeUrl
} from "../../src/utils/url-validator.js";

describe("URL Validator", () => {

  describe("validateOriginalUrl", () => {

    it("should accept HTTPS URLs", () => {
      expect(
        validateOriginalUrl("https://github.com")
      ).toBe(true);
    });

    it("should accept HTTP URLs", () => {
      expect(
        validateOriginalUrl("http://example.com")
      ).toBe(true);
    });

    it("should reject invalid URLs", () => {
      expect(
        validateOriginalUrl("not-a-url")
      ).toBe(false);
    });

    it("should reject FTP URLs", () => {
      expect(
        validateOriginalUrl("ftp://example.com")
      ).toBe(false);
    });

    it("should reject URLs containing credentials", () => {
      expect(
        validateOriginalUrl(
          "https://user:password@example.com"
        )
      ).toBe(false);
    });

  });

  describe("originalUrlSchema", () => {

    it("should accept valid URLs", () => {
      const result = originalUrlSchema.safeParse(
        "https://github.com"
      );

      expect(result.success).toBe(true);
    });

    it("should reject invalid URLs", () => {
      const result = originalUrlSchema.safeParse(
        "invalid-url"
      );

      expect(result.success).toBe(false);
    });

  });

  describe("normalizeUrl", () => {

    it("should normalize URLs", () => {
      const result = normalizeUrl(
        "https://github.com"
      );

      expect(result).toBe("https://github.com/");
    });

  });

});
