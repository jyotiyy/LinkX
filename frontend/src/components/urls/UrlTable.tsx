
import { useState } from "react";

import {
  ExternalLink,
  Power,
  Trash2,
  Pencil,
  Check,
  X,
  QrCode
} from "lucide-react";

import type { Url } from "../../types/url.types";
import QRCodeModal from "./QRCodeModal";

interface UrlTableProps {
  urls: Url[];
  onToggleStatus: (id: string) => void;
  onDelete: (id: string) => void;
  onEditDestination: (id: string, originalUrl: string) => void;
}

function UrlTable({
  urls,
  onToggleStatus,
  onDelete,
  onEditDestination
}: UrlTableProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editedUrl, setEditedUrl] = useState("");
  const [selectedQRCode, setSelectedQRCode] = useState<string | null>(null);

  const startEditing = (url: Url) => {
    setEditingId(url.id);
    setEditedUrl(url.originalUrl);
  };

  const saveEdit = (id: string) => {
    const trimmedUrl = editedUrl.trim();

    try {
      const parsedUrl = new URL(trimmedUrl);

      if (!["http:", "https:"].includes(parsedUrl.protocol)) {
        alert("Only HTTP and HTTPS URLs are allowed.");
        return;
      }

      onEditDestination(id, trimmedUrl);
      setEditingId(null);
      setEditedUrl("");
    } catch {
      alert("Please enter a valid URL.");
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditedUrl("");
  };

  const handleDelete = (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this shortened URL?"
    );

    if (confirmed) {
      onDelete(id);
    }
  };

  if (urls.length === 0) {
    return (
      <div className="rounded-xl border border-slate-800 bg-slate-900 p-10 text-center">
        <p className="text-slate-400">
          No URLs found.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900">
        <table className="w-full min-w-[900px] text-left">

          <thead className="border-b border-slate-800 bg-slate-950">
            <tr className="text-sm text-slate-400">
              <th className="px-5 py-4">Original URL</th>
              <th className="px-5 py-4">Short Code</th>
              <th className="px-5 py-4">Clicks</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4">Actions</th>
            </tr>
          </thead>

          <tbody>
            {urls.map((url) => (
              <tr
                key={url.id}
                className="border-b border-slate-800 last:border-0"
              >

                {/* Original URL */}
                <td className="max-w-xs px-5 py-4">
                  {editingId === url.id ? (
                    <input
                      type="url"
                      value={editedUrl}
                      onChange={(e) => setEditedUrl(e.target.value)}
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-blue-500"
                    />
                  ) : (
                    <p className="truncate text-sm text-slate-300">
                      {url.originalUrl}
                    </p>
                  )}
                </td>

                {/* Short code */}
                <td className="px-5 py-4">
                  <span className="rounded-md bg-slate-800 px-2 py-1 text-sm text-blue-400">
                    {url.shortCode}
                  </span>
                </td>

                {/* Click count */}
                <td className="px-5 py-4 text-sm text-slate-300">
                  {url.clickCount}
                </td>

                {/* Status */}
                <td className="px-5 py-4">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      url.isActive
                        ? "bg-green-500/10 text-green-400"
                        : "bg-red-500/10 text-red-400"
                    }`}
                  >
                    {url.isActive ? "Active" : "Inactive"}
                  </span>
                </td>

                {/* Actions */}
                <td className="px-5 py-4">
                  <div className="flex items-center gap-2">

                    {editingId === url.id ? (
                      <>
                        <button
                          type="button"
                          onClick={() => saveEdit(url.id)}
                          title="Save destination"
                          className="rounded-lg p-2 text-green-400 hover:bg-slate-800"
                        >
                          <Check size={17} />
                        </button>

                        <button
                          type="button"
                          onClick={cancelEdit}
                          title="Cancel editing"
                          className="rounded-lg p-2 text-slate-400 hover:bg-slate-800"
                        >
                          <X size={17} />
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => startEditing(url)}
                          title="Edit destination"
                          className="rounded-lg p-2 text-blue-400 hover:bg-slate-800"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          type="button"
                          onClick={() => onToggleStatus(url.id)}
                          title="Toggle status"
                          className="rounded-lg p-2 text-yellow-400 hover:bg-slate-800"
                        >
                          <Power size={17} />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(url.id)}
                          title="Delete URL"
                          className="rounded-lg p-2 text-red-400 hover:bg-slate-800"
                        >
                          <Trash2 size={17} />
                        </button>

                        <button
                          type="button"
                          onClick={() => setSelectedQRCode(url.shortCode)}
                          title="Generate QR code"
                          className="rounded-lg p-2 text-indigo-400 hover:bg-slate-800"
                        >
                          <QrCode size={17} />
                        </button>

                        <a
  href={`${import.meta.env.VITE_SHORT_URL_BASE}/${url.shortCode}`}
  target="_blank"
  rel="noreferrer"
  title="Open shortened URL"
  className="rounded-lg p-2 text-slate-400 hover:bg-slate-800"
>
  <ExternalLink size={17} />
</a>
                      </>
                    )}

                  </div>
                </td>
              </tr>
            ))}
          </tbody>

        </table>
      </div>

      {/* QR Code Modal */}
      {selectedQRCode && (
        <QRCodeModal
          shortCode={selectedQRCode}
          onClose={() => setSelectedQRCode(null)}
        />
      )}
    </>
  );
}

export default UrlTable;
