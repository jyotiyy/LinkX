
import { useEffect, useMemo, useState } from "react";

import {
  Link2,
  MousePointerClick,
  QrCode
} from "lucide-react";

import Alert from "../components/ui/Alert";
import Loading from "../components/ui/Loading";
import Navbar from "../components/layout/Navbar";
import UrlForm from "../components/urls/UrlForm";
import UrlTable from "../components/urls/UrlTable";
import UrlFilters from "../components/urls/UrlFilters";
import Pagination from "../components/urls/Pagination";
import StatCard from "../components/ui/StatCard";

import {
  getAllUrls,
  createUrl,
  deleteUrl,
  updateUrlStatus,
  updateOriginalUrl
} from "../services/url.service";

import type { Url } from "../types/url.types";

function Dashboard() {
  // ========================================
  // 1. STATE
  // ========================================

  const [urls, setUrls] = useState<Url[]>([]);

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const [apiError, setApiError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [sortBy, setSortBy] = useState("createdAt");
  const [order, setOrder] = useState("desc");

  const [currentPage, setCurrentPage] = useState(1);

  const pageSize = 5;

  // ========================================
  // 2. HELPER FUNCTIONS
  // ========================================

  const clearMessages = () => {
    setApiError("");
    setSuccessMessage("");
  };

  const getErrorMessage = (error: unknown, fallback: string) => {
    if (error instanceof Error && error.message) {
      return error.message;
    }

    return fallback;
  };

  // ========================================
  // 3. FETCH URLS FROM BACKEND
  // ========================================

  const loadUrls = async () => {
    const data = await getAllUrls();
    setUrls(data);
  };

  useEffect(() => {
    const initializeDashboard = async () => {
      try {
        setLoading(true);
        await loadUrls();
      } catch (error) {
        console.error("Failed to fetch URLs:", error);
        setApiError(
          getErrorMessage(
            error,
            "Could not load URLs. Check whether your backend is running."
          )
        );
      } finally {
        setLoading(false);
      }
    };

    initializeDashboard();
  }, []);

  // ========================================
  // 4. SEARCH, FILTER AND SORT
  // ========================================

  const filteredUrls = useMemo(() => {
    let result = [...urls];

    // Search
    if (search.trim()) {
      const query = search.toLowerCase().trim();

      result = result.filter(
        (url) =>
          url.originalUrl.toLowerCase().includes(query) ||
          url.shortCode.toLowerCase().includes(query)
      );
    }

    // Status filter
    if (status !== "all") {
      const isActive = status === "true";

      result = result.filter(
        (url) => url.isActive === isActive
      );
    }

    // Sorting
    result.sort((a, b) => {
      let comparison = 0;

      if (sortBy === "clickCount") {
        comparison = a.clickCount - b.clickCount;
      } else {
        comparison =
          new Date(a.createdAt).getTime() -
          new Date(b.createdAt).getTime();
      }

      return order === "asc" ? comparison : -comparison;
    });

    return result;
  }, [urls, search, status, sortBy, order]);

  // ========================================
  // 5. PAGINATION
  // ========================================

  const totalPages = Math.max(
    1,
    Math.ceil(filteredUrls.length / pageSize)
  );

  const safePage = Math.min(currentPage, totalPages);

  const paginatedUrls = filteredUrls.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  // ========================================
  // 6. FILTER HANDLERS
  // ========================================

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
    clearMessages();
  };

  const handleStatusChange = (value: string) => {
    setStatus(value);
    setCurrentPage(1);
    clearMessages();
  };

  const handleSortChange = (value: string) => {
    setSortBy(value);
    setCurrentPage(1);
    clearMessages();
  };

  const handleOrderChange = (value: string) => {
    setOrder(value);
    setCurrentPage(1);
    clearMessages();
  };

  // ========================================
  // 7. REFRESH AFTER A SUCCESSFUL ACTION
  // ========================================

  const refreshAfterAction = async (action: string) => {
    try {
      await loadUrls();
    } catch (error) {
      console.error("Failed to refresh URLs:", error);

      setApiError(
        `${action} successfully, but the URL list could not be refreshed.`
      );
    }
  };

  // ========================================
  // 8. CREATE URL
  // ========================================

  const handleCreate = async (
    originalUrl: string,
    customCode?: string
  ) => {
    try {
      clearMessages();

      await createUrl({
        originalUrl,
        customCode
      });

      setSuccessMessage("URL created successfully.");

      setSearch("");
      setStatus("all");
      setCurrentPage(1);

      await refreshAfterAction("URL created");
    } catch (error) {
      console.error("URL creation failed:", error);

      throw new Error(
        getErrorMessage(error, "Could not create URL.")
      );
    }
  };

  // ========================================
  // 9. TOGGLE URL STATUS
  // ========================================

  const handleToggleStatus = async (id: string) => {
    if (actionLoading) return;

    const url = urls.find((item) => item.id === id);

    if (!url) return;

    try {
      setActionLoading(true);
      clearMessages();

      await updateUrlStatus(
        url.shortCode,
        !url.isActive
      );

      setSuccessMessage(
        `URL ${url.isActive ? "deactivated" : "activated"} successfully.`
      );

      await refreshAfterAction("URL status updated");
    } catch (error) {
      console.error("Status update failed:", error);

      setApiError(
        getErrorMessage(error, "Could not update URL status.")
      );
    } finally {
      setActionLoading(false);
    }
  };

  // ========================================
  // 10. DELETE URL
  // ========================================

  const handleDelete = async (id: string) => {
    if (actionLoading) return;

    const url = urls.find((item) => item.id === id);

    if (!url) return;

    try {
      setActionLoading(true);
      clearMessages();

      await deleteUrl(url.shortCode);

      setSuccessMessage("URL deleted successfully.");

      await refreshAfterAction("URL deleted");
    } catch (error) {
      console.error("URL deletion failed:", error);

      setApiError(
        getErrorMessage(error, "Could not delete URL.")
      );
    } finally {
      setActionLoading(false);
    }
  };

  // ========================================
  // 11. EDIT DESTINATION
  // ========================================

  const handleEditDestination = async (
    id: string,
    originalUrl: string
  ) => {
    if (actionLoading) return;

    const url = urls.find((item) => item.id === id);

    if (!url) return;

    try {
      setActionLoading(true);
      clearMessages();

      await updateOriginalUrl(
        url.shortCode,
        originalUrl
      );

      setSuccessMessage("Destination updated successfully.");

      await refreshAfterAction("Destination updated");
    } catch (error) {
      console.error("Destination update failed:", error);

      setApiError(
        getErrorMessage(error, "Could not update destination URL.")
      );
    } finally {
      setActionLoading(false);
    }
  };

  // ========================================
  // 12. DASHBOARD STATISTICS
  // ========================================

  const totalClicks = urls.reduce(
    (total, url) => total + url.clickCount,
    0
  );

  // ========================================
  // 13. UI
  // ========================================

  return (
    <div className="min-h-screen bg-slate-950">

      <Navbar />

      <main
  id="dashboard"
  className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-10"
>

        {/* Dashboard heading */}

        <div className="mb-10">
          <h1 className="text-3xl font-bold text-white">
            Dashboard
          </h1>

          <p className="mt-2 text-slate-400">
            Create, manage and track your shortened URLs.
          </p>
        </div>

        {/* Statistics */}

        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

          <StatCard
            title="Total URLs"
            value={String(urls.length)}
            description="Total shortened links"
            icon={Link2}
          />

          <StatCard
            title="Total Clicks"
            value={String(totalClicks)}
            description="Clicks across all links"
            icon={MousePointerClick}
          />

          <StatCard
  title="QR Available"
  value={String(urls.length)}
  description="URLs that can generate QR codes"
  icon={QrCode}
/>

        </div>

        {/* URL creation form */}

        <div className="mb-12 max-w-3xl">
          <UrlForm onCreate={handleCreate} />
        </div>

        {/* URL management */}

        <section id="urls">

          <div className="mb-5">
            <h2 className="text-xl font-semibold text-white">
              Your URLs
            </h2>

            <p className="mt-2 text-sm text-slate-400">
              View and manage your shortened links.
            </p>
          </div>

          {/* Feedback messages */}

          {apiError && (
            <Alert
              type="error"
              message={apiError}
              onClose={() => setApiError("")}
            />
          )}

          {successMessage && (
            <Alert
              type="success"
              message={successMessage}
              onClose={() => setSuccessMessage("")}
            />
          )}

          {/* Filters */}

          <UrlFilters
            search={search}
            status={status}
            sortBy={sortBy}
            order={order}
            onSearchChange={handleSearchChange}
            onStatusChange={handleStatusChange}
            onSortChange={handleSortChange}
            onOrderChange={handleOrderChange}
          />

          {/* Loading */}

          {loading && (
            <Loading message="Loading your URLs..." />
          )}

          {/* URL table */}

          {!loading && (
            <UrlTable
              urls={paginatedUrls}
              onToggleStatus={handleToggleStatus}
              onDelete={handleDelete}
              onEditDestination={handleEditDestination}
            />
          )}

          {/* Pagination */}

          {!loading && (
            <Pagination
              currentPage={safePage}
              totalPages={totalPages}
              totalItems={filteredUrls.length}
              pageSize={pageSize}
              onPageChange={setCurrentPage}
            />
          )}

        </section>

      </main>
    </div>
  );
}

export default Dashboard;
