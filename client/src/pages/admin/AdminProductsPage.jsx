import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { Plus, Search, ShoppingBag } from "lucide-react";
import useFetch from "../../hooks/useFetch.js";
import useDocumentTitle from "../../hooks/useDocumentTitle.js";
import {
  fetchAdminProducts,
  fetchAdminCategories,
  updateProduct,
} from "../../services/adminCatalogService.js";
import cleanParams from "../../utils/cleanParams.js";
import formatPrice from "../../utils/formatPrice.js";
import Button from "../../components/ui/Button.jsx";
import Pagination from "../../components/ui/Pagination.jsx";
import Spinner from "../../components/ui/Spinner.jsx";
import ErrorState from "../../components/ui/ErrorState.jsx";
import EmptyState from "../../components/ui/EmptyState.jsx";
import StockBadge from "../../components/admin/StockBadge.jsx";
import {
  tableWrap,
  table,
  thead,
  th,
  td,
} from "../../components/admin/tableStyles.js";

const PAGE_SIZE = 10;
const selectClass =
  "rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30";

const AdminProductsPage = () => {
  useDocumentTitle("Admin: Products");
  const [searchParams, setSearchParams] = useSearchParams();

  const search = searchParams.get("search") || "";
  const rawStatus = searchParams.get("status") || "";
  const status = ["active", "inactive"].includes(rawStatus) ? rawStatus : "";
  const rawStock = searchParams.get("stock") || "";
  const stock = ["low", "out"].includes(rawStock) ? rawStock : "";
  const rawCategory = searchParams.get("category") || "";
  const category = /^[0-9a-fA-F]{24}$/.test(rawCategory) ? rawCategory : "";
  const page = Math.max(parseInt(searchParams.get("page"), 10) || 1, 1);

  const [searchInput, setSearchInput] = useState(search);
  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  const [confirmId, setConfirmId] = useState(null); // product we are about to hide
  const [busyId, setBusyId] = useState(null);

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

  const { data, loading, error, reload } = useFetch(
    () =>
      fetchAdminProducts(
        cleanParams({
          search,
          status,
          stock,
          category,
          page,
          limit: PAGE_SIZE,
        }),
      ),
    [searchParams.toString()],
  );
  const { data: categoryData } = useFetch(() => fetchAdminCategories());

  const products = data?.data?.products ?? [];
  const pagination = data?.pagination;
  const categories = categoryData?.data?.categories ?? [];
  const hasFilters = Boolean(search || status || stock || category);

  const changeActive = async (product, isActive) => {
    setBusyId(product._id);
    try {
      await updateProduct(product._id, { isActive });
      toast.success(
        isActive ? "Product is visible again" : "Product hidden from the store",
      );
      setConfirmId(null);
      reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Products</h1>
        <Link
          to="/admin/products/new"
          className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add product
        </Link>
      </div>

      <div className="flex flex-wrap items-center gap-3">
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

        <select
          aria-label="Filter by status"
          value={status}
          onChange={(e) => updateParams({ status: e.target.value })}
          className={selectClass}
        >
          <option value="">All products</option>
          <option value="active">Active</option>
          <option value="inactive">Hidden</option>
        </select>

        <select
          aria-label="Filter by stock"
          value={stock}
          onChange={(e) => updateParams({ stock: e.target.value })}
          className={selectClass}
        >
          <option value="">Any stock</option>
          <option value="low">Low stock</option>
          <option value="out">Out of stock</option>
        </select>

        <select
          aria-label="Filter by category"
          value={category}
          onChange={(e) => updateParams({ category: e.target.value })}
          className={selectClass}
        >
          <option value="">All categories</option>
          {categories.map((item) => (
            <option key={item._id} value={item._id}>
              {item.parent ? `- ${item.name}` : item.name}
            </option>
          ))}
        </select>

        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={() => setSearchParams({})}>
            Clear filters
          </Button>
        )}
      </div>

      <div aria-busy={loading}>
        {loading && !data && <Spinner label="Loading products" />}
        {error && <ErrorState message={error} onRetry={reload} />}

        {!error && data && products.length === 0 && (
          <EmptyState
            icon={ShoppingBag}
            title="No products found"
            message="Try different filters, or add a new product."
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
                      Category
                    </th>
                    <th scope="col" className={th}>
                      Price
                    </th>
                    <th scope="col" className={th}>
                      Stock
                    </th>
                    <th scope="col" className={th}>
                      Status
                    </th>
                    <th scope="col" className={th}>
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {products.map((product) => (
                    <tr key={product._id}>
                      <td className={td}>
                        <div className="flex items-center gap-3">
                          <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                            {product.images?.[0]?.url && (
                              <img
                                src={product.images[0].url}
                                alt=""
                                className="h-full w-full object-cover"
                              />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="max-w-xs truncate font-medium">
                              {product.name}
                            </p>
                            {product.brand && (
                              <p className="text-xs text-slate-500">
                                {product.brand}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className={td}>{product.category?.name ?? "-"}</td>
                      <td className={`${td} whitespace-nowrap`}>
                        <p className="font-medium">
                          {formatPrice(product.finalPrice, 2)}
                        </p>
                        {product.discountPercentage > 0 && (
                          <p className="text-xs text-slate-400 line-through">
                            {formatPrice(product.price, 2)}
                          </p>
                        )}
                      </td>
                      <td className={td}>
                        <StockBadge stock={product.stock} />
                      </td>
                      <td className={td}>
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                            product.isActive
                              ? "bg-green-100 text-green-700"
                              : "bg-slate-200 text-slate-600"
                          }`}
                        >
                          {product.isActive ? "Active" : "Hidden"}
                        </span>
                      </td>
                      <td className={`${td} whitespace-nowrap text-right`}>
                        <span className="inline-flex items-center gap-2">
                          <Link
                            to={`/admin/products/${product._id}/edit`}
                            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            Edit
                          </Link>

                          {!product.isActive ? (
                            <Button
                              variant="outline"
                              size="sm"
                              loading={busyId === product._id}
                              onClick={() => changeActive(product, true)}
                            >
                              Restore
                            </Button>
                          ) : confirmId === product._id ? (
                            <>
                              <span className="text-xs text-slate-600">
                                Hide from store?
                              </span>
                              <Button
                                variant="danger"
                                size="sm"
                                loading={busyId === product._id}
                                onClick={() => changeActive(product, false)}
                              >
                                Yes
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                disabled={busyId === product._id}
                                onClick={() => setConfirmId(null)}
                              >
                                No
                              </Button>
                            </>
                          ) : (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setConfirmId(product._id)}
                            >
                              Hide
                            </Button>
                          )}
                        </span>
                      </td>
                    </tr>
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

export default AdminProductsPage;
