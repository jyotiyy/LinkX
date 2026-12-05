
import { Search } from "lucide-react";

interface UrlFiltersProps {
  search: string;
  status: string;
  sortBy: string;
  order: string;

  onSearchChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onSortChange: (value: string) => void;
  onOrderChange: (value: string) => void;
}

function UrlFilters({
  search,
  status,
  sortBy,
  order,
  onSearchChange,
  onStatusChange,
  onSortChange,
  onOrderChange
}: UrlFiltersProps) {
  return (
    <div className="mb-5 grid gap-3 md:grid-cols-4">

      {/* Search */}
      <div className="relative md:col-span-2">

        <Search
          size={18}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
        />

        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search URLs or short codes..."
          className="w-full rounded-lg border border-slate-700 bg-slate-900 py-3 pl-10 pr-4 text-sm text-white outline-none focus:border-blue-500"
        />

      </div>

      {/* Status filter */}
      <select
        value={status}
        onChange={(e) => onStatusChange(e.target.value)}
        className="rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
      >
        <option value="all">All statuses</option>
        <option value="true">Active</option>
        <option value="false">Inactive</option>
      </select>

      {/* Sort */}
      <div className="flex gap-2">

        <select
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value)}
          className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-3 text-sm text-white outline-none focus:border-blue-500"
        >
          <option value="createdAt">Date</option>
          <option value="clickCount">Clicks</option>
        </select>

        <select
          value={order}
          onChange={(e) => onOrderChange(e.target.value)}
          className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-3 text-sm text-white outline-none focus:border-blue-500"
          aria-label="Sort order"
        >
          <option value="desc">Desc</option>
          <option value="asc">Asc</option>
        </select>

      </div>

    </div>
  );
}

export default UrlFilters;
