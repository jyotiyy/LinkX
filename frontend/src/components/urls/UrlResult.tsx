
import { useState } from "react";
import { Copy, Check, ExternalLink } from "lucide-react";

interface UrlResultProps {
  originalUrl: string;
  shortUrl: string;
}

function UrlResult({ originalUrl, shortUrl }: UrlResultProps) {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState("");

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shortUrl);

      setCopied(true);
      setCopyError("");

      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      setCopyError("Unable to copy. Please copy the URL manually.");
      setCopied(false);
    }
  };

  return (
    <div className="mt-6 rounded-xl border border-slate-700 bg-slate-950 p-5">

      <div className="mb-4">
        <p className="text-sm text-slate-400">
          Original URL
        </p>

        <p className="mt-1 break-all text-sm text-slate-300">
          {originalUrl}
        </p>
      </div>

      <div className="mb-4">
        <p className="text-sm text-slate-400">
          Your shortened URL
        </p>

        <p className="mt-1 break-all text-lg font-semibold text-blue-400">
          {shortUrl}
        </p>
      </div>

      <div className="flex flex-wrap gap-3">

        <button
          type="button"
          onClick={handleCopy}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          {copied ? <Check size={17} /> : <Copy size={17} />}
          {copied ? "Copied!" : "Copy URL"}
        </button>

        <a
          href={shortUrl}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800"
        >
          <ExternalLink size={17} />
          Open URL
        </a>

      </div>

      {copyError && (
        <p className="mt-3 text-sm text-red-400">
          {copyError}
        </p>
      )}

    </div>
  );
}

export default UrlResult;
