
import { CheckCircle, AlertCircle, X } from "lucide-react";

interface AlertProps {
  type: "success" | "error";
  message: string;
  onClose?: () => void;
}

function Alert({ type, message, onClose }: AlertProps) {
  if (!message) return null;

  const isSuccess = type === "success";

  return (
    <div
      role="alert"
      className={`mb-4 flex items-center justify-between gap-3 rounded-lg border p-3 ${
        isSuccess
          ? "border-green-500/20 bg-green-500/10 text-green-400"
          : "border-red-500/20 bg-red-500/10 text-red-400"
      }`}
    >
      <div className="flex items-center gap-2">
        {isSuccess ? (
          <CheckCircle size={18} />
        ) : (
          <AlertCircle size={18} />
        )}

        <p className="text-sm">{message}</p>
      </div>

      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Close notification"
          className="rounded p-1 hover:bg-white/10"
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
}

export default Alert;
