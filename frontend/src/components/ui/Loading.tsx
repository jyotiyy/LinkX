
import { LoaderCircle } from "lucide-react";

interface LoadingProps {
  message?: string;
}

function Loading({ message = "Loading..." }: LoadingProps) {
  return (
    <div className="flex items-center justify-center gap-3 py-10 text-slate-400">
      <LoaderCircle size={20} className="animate-spin" />
      <span className="text-sm">{message}</span>
    </div>
  );
}

export default Loading;
