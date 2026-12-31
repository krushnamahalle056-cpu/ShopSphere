import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { Search, Users } from "lucide-react";
import useFetch from "../../hooks/useFetch.js";
import useDocumentTitle from "../../hooks/useDocumentTitle.js";
import {
  fetchAdminCustomers,
  setCustomerActive,
} from "../../services/adminService.js";
import cleanParams from "../../utils/cleanParams.js";
import formatPrice from "../../utils/formatPrice.js";
import formatDate from "../../utils/formatDate.js";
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

const AdminCustomersPage = () => {
  useDocumentTitle("Admin: Customers");
  const [searchParams, setSearchParams] = useSearchParams();

  const search = searchParams.get("search") || "";
  const page = Math.max(parseInt(searchParams.get("page"), 10) || 1, 1);

  const [searchInput, setSearchInput] = useState(search);
  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  const [confirmId, setConfirmId] = useState(null); // customer we are about to block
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
    () => fetchAdminCustomers(cleanParams({ search, page, limit: PAGE_SIZE })),
    [searchParams.toString()],
  );
  const customers = data?.data?.customers ?? [];
  const pagination = data?.pagination;

  const handleSearch = (e) => {
    e.preventDefault();
    updateParams({ search: searchInput.trim() });
  };

  const changeStatus = async (customer, isActive) => {
    setBusyId(customer._id);
    try {
      await setCustomerActive(customer._id, isActive);
      toast.success(isActive ? "Customer unblocked" : "Customer blocked");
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
        <h1 className="text-2xl font-bold">Customers</h1>

        <form onSubmit={handleSearch} role="search" className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search name or email"
            aria-label="Search customers"
            className="w-64 rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
          />
        </form>
      </div>

      <div aria-busy={loading}>
        {loading && !data && <Spinner label="Loading customers" />}
        {error && <ErrorState message={error} onRetry={reload} />}

        {!error && data && customers.length === 0 && (
          <EmptyState
            icon={Users}
            title="No customers found"
            message="Try a different search."
          />
        )}

        {!error && customers.length > 0 && (
          <>
            <div className={tableWrap}>
              <table className={table}>
                <thead className={thead}>
                  <tr>
                    <th scope="col" className={th}>
                      Customer
                    </th>
                    <th scope="col" className={th}>
                      Phone
                    </th>
                    <th scope="col" className={th}>
                      Joined
                    </th>
                    <th scope="col" className={th}>
                      Orders
                    </th>
                    <th scope="col" className={th}>
                      Total spent
                    </th>
                    <th scope="col" className={th}>
                      Status
                    </th>
                    <th scope="col" className={th}>
                      <span className="sr-only">Action</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {customers.map((customer) => (
                    <tr key={customer._id}>
                      <td className={td}>
                        <p className="font-medium">{customer.name}</p>
                        <p className="text-xs text-slate-500">
                          {customer.email}
                        </p>
                      </td>
                      <td className={td}>{customer.phone || "-"}</td>
                      <td className={`${td} whitespace-nowrap`}>
                        {formatDate(customer.createdAt)}
                      </td>
                      <td className={td}>{customer.ordersCount}</td>
                      <td className={`${td} whitespace-nowrap font-medium`}>
                        {formatPrice(customer.totalSpent, 2)}
                      </td>
                      <td className={td}>
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                            customer.isActive
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {customer.isActive ? "Active" : "Blocked"}
                        </span>
                      </td>
                      <td className={`${td} whitespace-nowrap text-right`}>
                        {!customer.isActive ? (
                          <Button
                            variant="outline"
                            size="sm"
                            loading={busyId === customer._id}
                            onClick={() => changeStatus(customer, true)}
                          >
                            Unblock
                          </Button>
                        ) : confirmId === customer._id ? (
                          <span className="inline-flex items-center gap-2">
                            <span className="text-xs text-slate-600">
                              Block this customer?
                            </span>
                            <Button
                              variant="danger"
                              size="sm"
                              loading={busyId === customer._id}
                              onClick={() => changeStatus(customer, false)}
                            >
                              Yes
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              disabled={busyId === customer._id}
                              onClick={() => setConfirmId(null)}
                            >
                              No
                            </Button>
                          </span>
                        ) : (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setConfirmId(customer._id)}
                          >
                            Block
                          </Button>
                        )}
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

export default AdminCustomersPage;
