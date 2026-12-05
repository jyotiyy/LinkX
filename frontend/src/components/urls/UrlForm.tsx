
import { useState } from "react";
import { Link2, ArrowRight } from "lucide-react";

interface UrlFormProps {
  onCreate: (
    originalUrl: string,
    customCode?: string
  ) => Promise<void>;
}

function UrlForm({ onCreate }: UrlFormProps) {
  const [originalUrl, setOriginalUrl] = useState("");
  const [customCode, setCustomCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();
    setError("");

    const trimmedCode = customCode.trim();

    if (
      trimmedCode &&
      !/^[a-zA-Z0-9_-]{3,16}$/.test(trimmedCode)
    ) {
      setError(
        "Custom code must be 3-16 characters and contain only letters, numbers, hyphens or underscores."
      );
      return;
    }

    try {
      setLoading(true);

      await onCreate(
        originalUrl.trim(),
        trimmedCode || undefined
      );

      setOriginalUrl("");
      setCustomCode("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not create URL."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">

      <div className="mb-5 flex items-center gap-3">
        <div className="rounded-lg bg-blue-600/20 p-3">
          <Link2 className="text-blue-400" size={22} />
        </div>

        <div>
          <h2 className="text-lg font-semibold text-white">
            Shorten a URL
          </h2>
          <p className="text-sm text-slate-400">
            Paste your long URL below.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">

        <div>
          <label className="mb-2 block text-sm text-slate-300">
            Original URL
          </label>

          <input
            type="url"
            required
            value={originalUrl}
            onChange={(e) => setOriginalUrl(e.target.value)}
            placeholder="https://example.com/your-long-url"
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none placeholder:text-slate-500 focus:border-blue-500"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm text-slate-300">
            Custom short code
            <span className="ml-2 text-slate-500">
              (Optional)
            </span>
          </label>

          <input
            type="text"
            value={customCode}
            onChange={(e) => setCustomCode(e.target.value)}
            placeholder="my-custom-link"
            maxLength={16}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none placeholder:text-slate-500 focus:border-blue-500"
          />

          <p className="mt-2 text-xs text-slate-500">
            3-16 characters. Letters, numbers, - and _ only.
          </p>
        </div>

        {error && (
          <p className="text-sm text-red-400">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Creating..." : "Generate Short URL"}
          {!loading && <ArrowRight size={18} />}
        </button>

      </form>
    </div>
  );
}

export default UrlForm;
