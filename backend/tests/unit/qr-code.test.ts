
import { describe, it, expect } from "vitest";

import {
  generateQRCode
} from "../../src/utils/qr-code.js";

describe("QR Code Generator", () => {

  it("should generate a PNG data URL", async () => {

    const result = await generateQRCode(
      "http://localhost:3000/github"
    );

    expect(result).toBeTypeOf("string");

    expect(result).toMatch(
      /^data:image\/png;base64,/
    );

  });

  it("should generate non-empty image data", async () => {

    const result = await generateQRCode(
      "https://github.com"
    );

    const base64Data = result.split(",")[1];

    expect(base64Data.length).toBeGreaterThan(0);

  });

});
