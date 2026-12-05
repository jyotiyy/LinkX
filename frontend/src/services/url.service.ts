
import api from "./api";
import type { Url } from "../types/url.types";

export interface CreateUrlPayload {
  originalUrl: string;
  customCode?: string;
}

export interface CreateUrlResponse {
  success: boolean;
  message: string;
  data: {
    originalUrl: string;
    shortCode: string;
    shortUrl: string;
  };
}

// GET all URLs
export const getAllUrls = async (): Promise<Url[]> => {
  const response = await api.get("/api/urls", {
    params: {
      page: 1,
      limit: 100,
      sortBy: "createdAt",
      order: "desc"
    }
  });

  const payload = response.data;

  // Support common response shapes from the backend.
  const records = Array.isArray(payload.data)
    ? payload.data
    : Array.isArray(payload.data?.urls)
      ? payload.data.urls
      : Array.isArray(payload.urls)
        ? payload.urls
        : null;

  if (!records) {
    throw new Error("Unexpected URL list response from backend.");
  }

  return records;
};

// CREATE URL
export const createUrl = async (
  data: CreateUrlPayload
): Promise<CreateUrlResponse> => {
  const response = await api.post("/api/urls", data);
  return response.data;
};

// DELETE URL
export const deleteUrl = async (shortCode: string) => {
  const response = await api.delete(`/api/urls/${encodeURIComponent(shortCode)}`);
  return response.data;
};

// ACTIVATE / DEACTIVATE URL
export const updateUrlStatus = async (
  shortCode: string,
  isActive: boolean
) => {
  const response = await api.patch(
    `/api/urls/${encodeURIComponent(shortCode)}/status`,
    { isActive }
  );

  return response.data;
};

// UPDATE destination URL
export const updateOriginalUrl = async (
  shortCode: string,
  originalUrl: string
) => {
  const response = await api.patch(
    `/api/urls/${encodeURIComponent(shortCode)}/destination`,
    { originalUrl }
  );

  return response.data;
};
