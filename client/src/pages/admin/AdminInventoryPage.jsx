import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { Search, Warehouse } from "lucide-react";
import useFetch from "../../hooks/useFetch.js";
import useDocumentTitle from "../../hooks/useDocumentTitle.js";
import {
  fetchAdminProducts,
  updateProduct,
} from "../../services/adminCatalogService.js";
import cleanParams from "../../utils/cleanParams.js";
import Button from "../../components/ui/Button.jsx";
import Pagination from "../../components/ui/Pagination.jsx";
import Spinner from "../../components/ui/Spinner.jsx";
import ErrorState from "../../components/ui/ErrorState.jsx";
import EmptyState from "../../components/ui/EmptyState.jsx";
import {
  tableWrap,
  table,
  thead,
  th,
  td,
} from "../../components/admin/tableStyles.js";

const PAGE_SIZE = 10;

const STOCK_TABS = [
  ["", "All"],
  ["low", "Low stock"],
  ["out", "Out of stock"],
];

// One product row, with a box to change its stock
const StockRow = ({ product, onSaved }) => {
  const [value, setValue] = useState(String(product.stock));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const changed = value !== String(product.stock);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!/^\d+$/.test(value)) {
      setError("Enter a whole number, 0 or more");
      return;
    }

    setSaving(true);
    setError("");
    try {
      await updateProduct(product._id, { stock: Number(value) });
      toast.success(`Stock updated for ${product.name}`);
      onSaved();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <tr>
      <td className={td}>
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-slate-100">
            {product.images?.[0]?.url && (
              <img
                src={product.images[0].url}
                alt=""
                className="h-full w-full object-cover"
              />
            )}
          </div>
          <div className="min-w-0">
            <p className="max-w-xs truncate font-medium">{product.name}</p>
            <p className="text-xs text-slate-500">{product.category?.name}</p>
          </div>
        </div>
      </td>
      <td className={td}>
        <form onSubmit={handleSave} className="flex items-center gap-2">
          <input
            type="number"
            min="0"
            step="1"
            inputMode="numeric"
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              setError("");
            }}
            aria-label={`Stock for ${product.name}`}
            className="w-24 rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
          />
          <Button type="submit" size="sm" disabled={!changed} loading={saving}>
            Save
          </Button>
        </form>
        {error && (
          <p role="alert" className="mt-1 text-xs text-red-600">
            {error}
          </p>
        )}
      </td>
    </tr>
  );
};

const AdminInventoryPage = () => {
  useDocumentTitle("Admin: Inventory");
  const [searchParams, setSearchParams] = useSearchParams();

  const search = searchParams.get("search") || "";
  const rawStock = searchParams.get("stock") || "";
  const stock = ["low", "out"].includes(rawStock) ? rawStock : "";
  const page = Math.max(parseInt(searchParams.get("page"), 10) || 1, 1);

  const [searchInput, setSearchInput] = useState(search);
  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  const updateParams = (changes, { keepPage = false } = {}) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(changes).forEach(([key, value]) => {
      if (value === "" || value === null || value === undefined)
        next.delete(key);
      else next.set(key, String(value));
    });
    if (!keepPage) next.delete("page");
    setSearchParams(next);
  };

  // Only products that are visible in the store need stock management
  const { data, loading, error, reload } = useFetch(
    () =>
      fetchAdminProducts(
        cleanParams({
          status: "active",
          search,
          stock,
          page,
          limit: PAGE_SIZE,
        }),
      ),
    [searchParams.toString()],
  );
  const products = data?.data?.products ?? [];
  const pagination = data?.pagination;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Inventory</h1>
        <p className="mt-1 text-sm text-slate-500">
          Change the stock of active products. "Low stock" means 5 units or
          fewer.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Filter by stock"
        >
          {STOCK_TABS.map(([value, label]) => (
            <button
              key={label}
              type="button"
              onClick={() => updateParams({ stock: value })}
              aria-pressed={stock === value}
              className={`rounded-full px-3.5 py-1.5 text-sm font-medium ${
                stock === value
                  ? "bg-brand-600 text-white"
                  : "border border-slate-300 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            updateParams({ search: searchInput.trim() });
          }}
          className="relative"
        >
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search name or brand"
            aria-label="Search products"
            className="w-60 rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
          />
        </form>
      </div>

      <div aria-busy={loading}>
        {loading && !data && <Spinner label="Loading inventory" />}
        {error && <ErrorState message={error} onRetry={reload} />}

        {!error && data && products.length === 0 && (
          <EmptyState
            icon={Warehouse}
            title="Nothing to show"
            message="No active products match this filter."
          />
        )}

        {!error && products.length > 0 && (
          <>
            <div className={tableWrap}>
              <table className={table}>
                <thead className={thead}>
                  <tr>
                    <th scope="col" className={th}>
                      Product
                    </th>
                    <th scope="col" className={th}>
                      Stock
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {products.map((product) => (
                    // The key includes the stock, so the box resets after a save
                    <StockRow
                      key={`${product._id}-${product.stock}`}
                      product={product}
                      onSaved={reload}
                    />
                  ))}
                </tbody>
              </table>
            </div>

            {pagination && (
              <Pagination
                page={pagination.page}
                totalPages={pagination.totalPages}
                onChange={(newPage) =>
                  updateParams({ page: newPage }, { keepPage: true })
                }
              />
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default AdminInventoryPage;
