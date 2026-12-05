
import { useEffect, useState } from "react";
import { Download, X, QrCode, LoaderCircle } from "lucide-react";
import { generateQRCode } from "../../services/qr.service";

interface QRCodeModalProps {
  shortCode: string;
  onClose: () => void;
}

function QRCodeModal({
  shortCode,
  onClose
}: QRCodeModalProps) {
  const [qrCode, setQrCode] = useState("");
  const [shortUrl, setShortUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchQRCode = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await generateQRCode(shortCode);

        setQrCode(response.data.qrCode);
        setShortUrl(response.data.shortUrl);
      } catch (err) {
        console.error("QR generation failed:", err);

        setError(
          err instanceof Error
            ? err.message
            : "Could not generate QR code."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchQRCode();
  }, [shortCode]);

  const handleDownload = () => {
    if (!qrCode) return;

    const link = document.createElement("a");

    link.href = qrCode;
    link.download = `shortify-${shortCode}-qr.png`;

    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="qr-modal-title"
        className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <QrCode className="text-indigo-400" size={22} />

            <h2
              id="qr-modal-title"
              className="text-lg font-semibold text-white"
            >
              QR Code
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close QR code modal"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X size={20} />
          </button>
        </div>

        {loading && (
          <div className="flex flex-col items-center gap-3 py-12 text-slate-400">
            <LoaderCircle size={28} className="animate-spin" />
            <p className="text-sm">Generating QR code...</p>
          </div>
        )}

        {!loading && error && (
          <div className="rounded-lg bg-red-500/10 p-4 text-center text-sm text-red-400">
            {error}
          </div>
        )}

        {!loading && !error && qrCode && (
          <div className="flex flex-col items-center">
            <div className="rounded-xl bg-white p-4">
              <img
                src={qrCode}
                alt={`QR code for ${shortUrl}`}
                className="h-64 w-64"
              />
            </div>

            <p className="mt-5 break-all text-center text-sm text-slate-300">
              {shortUrl}
            </p>

            <button
              type="button"
              onClick={handleDownload}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-3 font-medium text-white transition hover:bg-indigo-500"
            >
              <Download size={18} />
              Download PNG
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default QRCodeModal;
