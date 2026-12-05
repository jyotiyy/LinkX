
import api from "./api";

export interface QRCodeResponse {
  success: boolean;
  message: string;
  data: {
    shortCode: string;
    shortUrl: string;
    qrCode: string;
  };
}

export const generateQRCode = async (
  shortCode: string
): Promise<QRCodeResponse> => {
  const response = await api.get<QRCodeResponse>(
    `/api/qr/${encodeURIComponent(shortCode)}`
  );

  return response.data;
};
