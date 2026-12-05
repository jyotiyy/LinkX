
import { Link2, ExternalLink } from "lucide-react";

function Navbar() {
  return (
    <nav className="border-b border-slate-800 bg-slate-950">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">

        <div className="flex items-center gap-2">
          <div className="rounded-lg bg-blue-600 p-2">
            <Link2 size={22} className="text-white" />
          </div>

          <span className="text-xl font-bold text-white">
            Shortify
          </span>
        </div>

        <div className="flex items-center gap-6">
          <a
            href="#dashboard"
            className="text-sm text-slate-300 hover:text-white"
          >
            Dashboard
          </a>

          <a
            href="#urls"
            className="text-sm text-slate-300 hover:text-white"
          >
            My URLs
          </a>

          <a
            href="https://github.com"
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub"
            className="text-slate-300 hover:text-white"
          >
            <ExternalLink size={20} />
          </a>
        </div>

      </div>
    </nav>
  );
}

export default Navbar;
