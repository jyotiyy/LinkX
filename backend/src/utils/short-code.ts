
import { randomBytes } from "node:crypto";

const CHARACTERS =
  "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";

export const generateShortCode = (length = 7): string => {
  const bytes = randomBytes(length);

  let shortCode = "";

  for (let i = 0; i < length; i++) {
    shortCode += CHARACTERS[bytes[i]! % CHARACTERS.length];
  }

  return shortCode;
};
