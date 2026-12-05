
import QRCode from "qrcode";

export const generateQRCode = async (url: string) => {
  return await QRCode.toDataURL(url, {
    type: "image/png",
    width: 300,
    margin: 2,
    errorCorrectionLevel: "H",
    color: {
      dark: "#000000",
      light: "#FFFFFF"
    }
  });
};
