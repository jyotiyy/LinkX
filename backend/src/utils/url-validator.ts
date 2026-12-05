
import { z } from "zod";

export const validateOriginalUrl = (value: string): boolean => {
  try {
    const parsedUrl = new URL(value);

    if (
      parsedUrl.protocol !== "http:" &&
      parsedUrl.protocol !== "https:"
    ) {
      return false;
    }

    if (!parsedUrl.hostname) {
      return false;
    }

    if (
      parsedUrl.username ||
      parsedUrl.password
    ) {
      return false;
    }

    return true;

  } catch {
    return false;
  }
};

export const originalUrlSchema = z
  .string()
  .trim()
  .max(2048, "URL cannot exceed 2048 characters")
  .url("Please provide a valid URL")
  .refine(
    validateOriginalUrl,
    "Only HTTP and HTTPS URLs are allowed"
  );

export const normalizeUrl = (value: string): string => {
  return new URL(value).toString();
};
