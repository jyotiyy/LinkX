
import { secureHeaders } from "hono/secure-headers";

export const securityMiddleware = secureHeaders({
  xFrameOptions: "DENY",
  xContentTypeOptions: "nosniff",
  referrerPolicy: "strict-origin-when-cross-origin"
});
