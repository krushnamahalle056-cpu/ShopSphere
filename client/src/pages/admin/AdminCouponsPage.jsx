import { useState } from "react";
import toast from "react-hot-toast";
import { Plus, Ticket } from "lucide-react";
import useFetch from "../../hooks/useFetch.js";
import useDocumentTitle from "../../hooks/useDocumentTitle.js";
import {
  fetchAdminCoupons,
  createAdminCoupon,
  updateAdminCoupon,
  deleteAdminCoupon,
} from "../../services/adminService.js";
import { fieldErrorsFrom } from "../../utils/validators.js";
import formatPrice from "../../utils/formatPrice.js";
import formatDate from "../../utils/formatDate.js";
import Input from "../../components/ui/Input.jsx";
import Button from "../../components/ui/Button.jsx";
import Alert from "../../components/ui/Alert.jsx";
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

const IST = "Asia/Kolkata";
// "2027-03-31" (the format a date box understands), in India time
const toDateInput = (iso) =>
  iso ? new Date(iso).toLocaleDateString("en-CA", { timeZone: IST }) : "";
const todayInput = () =>
  new Date().toLocaleDateString("en-CA", { timeZone: IST });

const describeDiscount = (coupon) =>
  coupon.discountType === "percentage"
    ? `${coupon.discountValue}% off${coupon.maxDiscount ? `, up to ${formatPrice(coupon.maxDiscount)}` : ""}`
    : `${formatPrice(coupon.discountValue)} off`;

const getStatus = (coupon) => {
  if (!coupon.isActive) return ["Inactive", "bg-slate-200 text-slate-600"];
  if (coupon.expiresAt && new Date(coupon.expiresAt) <= new Date())
    return ["Expired", "bg-red-100 text-red-700"];
  if (coupon.usageLimit != null && coupon.usedCount >= coupon.usageLimit)
    return ["Fully used", "bg-amber-100 text-amber-700"];
  return ["Active", "bg-green-100 text-green-700"];
};

const selectClass =
  "block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30";

const CouponForm = ({ coupon, onSaved, onCancel }) => {
  const isEdit = Boolean(coupon);
  const [form, setForm] = useState({
    code: coupon?.code ?? "",
    description: coupon?.description ?? "",
    discountType: coupon?.discountType ?? "percentage",
    discountValue: coupon ? String(coupon.discountValue) : "",
    minOrderAmount: coupon ? String(coupon.minOrderAmount ?? 0) : "0",
    maxDiscount: coupon?.maxDiscount ? String(coupon.maxDiscount) : "",
    expiresAt: toDateInput(coupon?.expiresAt),
    usageLimit: coupon?.usageLimit ? String(coupon.usageLimit) : "",
    perUserLimit: coupon ? String(coupon.perUserLimit) : "1",
    isActive: coupon?.isActive ?? true,
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isPercentage = form.discountType === "percentage";

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    const next = {};
    const value = Number(form.discountValue);
    const min = Number(form.minOrderAmount || 0);

    if (!isEdit && !/^[A-Za-z0-9_-]{3,20}$/.test(form.code.trim()))
      next.code = "Code must be 3 to 20 letters, numbers, - or _";
    if (form.discountValue === "" || Number.isNaN(value) || value <= 0)
      next.discountValue = "Enter a discount greater than 0";
    else if (isPercentage && value > 90)
      next.discountValue = "A percentage discount cannot be more than 90";
    if (Number.isNaN(min) || min < 0) next.minOrderAmount = "Enter 0 or more";
    if (
      isPercentage &&
      form.maxDiscount !== "" &&
      (Number.isNaN(Number(form.maxDiscount)) || Number(form.maxDiscount) < 0)
    )
      next.maxDiscount = "Enter 0 or more";
    if (form.usageLimit !== "" && !/^[1-9]\d*$/.test(form.usageLimit))
      next.usageLimit = "Enter a whole number, 1 or more, or leave it empty";
    if (!/^[1-9]\d*$/.test(form.perUserLimit))
      next.perUserLimit = "Enter a whole number, 1 or more";
    if (!isEdit && form.expiresAt && form.expiresAt < todayInput())
      next.expiresAt = "The expiry date cannot be in the past";

    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const payload = {
      ...(isEdit ? {} : { code: form.code.trim() }), // the code cannot be changed later
      description: form.description.trim(),
      discountType: form.discountType,
      discountValue: value,
      minOrderAmount: min,
      maxDiscount:
        isPercentage && Number(form.maxDiscount) > 0
          ? Number(form.maxDiscount)
          : null,
      // The coupon works until the end of that day (India time)
      expiresAt: form.expiresAt
        ? new Date(`${form.expiresAt}T23:59:59+05:30`).toISOString()
        : null,
      usageLimit: form.usageLimit !== "" ? Number(form.usageLimit) : null,
      perUserLimit: Number(form.perUserLimit),
      isActive: form.isActive,
    };

    setSubmitting(true);
    try {
      if (isEdit) await updateAdminCoupon(coupon._id, payload);
      else await createAdminCoupon(payload);
      toast.success(isEdit ? "Coupon updated" : "Coupon created");
      onSaved();
    } catch (err) {
      const fieldErrors = fieldErrorsFrom(err);
      if (Object.keys(fieldErrors).length > 0) setErrors(fieldErrors);
      else setFormError(err.message); // for example "A coupon with this code already exists"
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-4 rounded-xl border border-slate-200 bg-white p-5"
    >
      <h2 className="font-semibold">
        {isEdit ? `Edit ${coupon.code}` : "Add a coupon"}
      </h2>
      {formError && <Alert>{formError}</Alert>}

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Coupon code"
          name="code"
          value={form.code}
          onChange={handleChange}
          error={errors.code}
          disabled={isEdit}
          autoComplete="off"
          hint={
            isEdit
              ? "The code cannot be changed"
              : "Letters, numbers, - or _ (it is saved in capitals)"
          }
        />
        <Input
          label="Description (optional)"
          name="description"
          value={form.description}
          onChange={handleChange}
          error={errors.description}
          hint="Customers see this when they apply the coupon"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label
            htmlFor="discountType"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Discount type
          </label>
          <select
            id="discountType"
            name="discountType"
            value={form.discountType}
            onChange={handleChange}
            className={selectClass}
          >
            <option value="percentage">Percentage (%)</option>
            <option value="flat">Flat amount (₹)</option>
          </select>
        </div>
        <Input
          label={isPercentage ? "Discount (%)" : "Discount (₹)"}
          name="discountValue"
          type="number"
          min="0"
          step="0.01"
          inputMode="decimal"
          value={form.discountValue}
          onChange={handleChange}
          error={errors.discountValue}
        />
        <Input
          label="Minimum order (₹)"
          name="minOrderAmount"
          type="number"
          min="0"
          step="1"
          inputMode="numeric"
          value={form.minOrderAmount}
          onChange={handleChange}
          error={errors.minOrderAmount}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {isPercentage && (
          <Input
            label="Maximum discount (₹)"
            name="maxDiscount"
            type="number"
            min="0"
            step="1"
            inputMode="numeric"
            value={form.maxDiscount}
            onChange={handleChange}
            error={errors.maxDiscount}
            hint="Empty means no limit"
          />
        )}
        <Input
          label="Expires on"
          name="expiresAt"
          type="date"
          min={isEdit ? undefined : todayInput()}
          value={form.expiresAt}
          onChange={handleChange}
          error={errors.expiresAt}
          hint="Empty means never"
        />
        <Input
          label="Total uses allowed"
          name="usageLimit"
          type="number"
          min="1"
          step="1"
          inputMode="numeric"
          value={form.usageLimit}
          onChange={handleChange}
          error={errors.usageLimit}
          hint="Empty means unlimited"
        />
        <Input
          label="Uses per customer"
          name="perUserLimit"
          type="number"
          min="1"
          step="1"
          inputMode="numeric"
          value={form.perUserLimit}
          onChange={handleChange}
          error={errors.perUserLimit}
        />
      </div>

      <label className="flex items-center gap-2 text-sm text-slate-700">
        <input
          type="checkbox"
          name="isActive"
          checked={form.isActive}
          onChange={handleChange}
          className="h-4 w-4 rounded border-slate-300 accent-brand-600"
        />
        Active (customers can use it)
      </label>

      <div className="flex gap-3">
        <Button type="submit" loading={submitting}>
          {isEdit ? "Save changes" : "Create coupon"}
        </Button>
        <Button variant="ghost" onClick={onCancel} disabled={submitting}>
          Cancel
        </Button>
      </div>
    </form>
  );
};

const AdminCouponsPage = () => {
  useDocumentTitle("Admin: Coupons");
  const { data, loading, error, reload } = useFetch(() => fetchAdminCoupons());
  const coupons = data?.data?.coupons ?? [];

  const [editing, setEditing] = useState(null); // null, "new", or the coupon being edited
  const [confirmId, setConfirmId] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const handleSaved = () => {
    setEditing(null);
    reload();
  };

  const toggleActive = async (coupon) => {
    setBusyId(coupon._id);
    try {
      await updateAdminCoupon(coupon._id, { isActive: !coupon.isActive });
      toast.success(
        coupon.isActive ? "Coupon deactivated" : "Coupon activated",
      );
      reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (coupon) => {
    setBusyId(coupon._id);
    try {
      await deleteAdminCoupon(coupon._id);
      toast.success("Coupon deleted");
      reload();
    } catch (err) {
      // For a used coupon: "This coupon has been used. Deactivate it instead of deleting it."
      toast.error(err.message);
    } finally {
      setBusyId(null);
      setConfirmId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Coupons</h1>
        {!editing && (
          <Button onClick={() => setEditing("new")}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add coupon
          </Button>
        )}
      </div>

      {editing && (
        <CouponForm
          key={editing === "new" ? "new" : editing._id}
          coupon={editing === "new" ? null : editing}
          onSaved={handleSaved}
          onCancel={() => setEditing(null)}
        />
      )}

      <div aria-busy={loading}>
        {loading && !data && <Spinner label="Loading coupons" />}
        {error && <ErrorState message={error} onRetry={reload} />}

        {!error && data && coupons.length === 0 && (
          <EmptyState
            icon={Ticket}
            title="No coupons yet"
            message="Add your first coupon."
          />
        )}

        {!error && coupons.length > 0 && (
          <div className={tableWrap}>
            <table className={table}>
              <thead className={thead}>
                <tr>
                  <th scope="col" className={th}>
                    Coupon
                  </th>
                  <th scope="col" className={th}>
                    Discount
                  </th>
                  <th scope="col" className={th}>
                    Min order
                  </th>
                  <th scope="col" className={th}>
                    Used
                  </th>
                  <th scope="col" className={th}>
                    Expires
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
                {coupons.map((coupon) => {
                  const [statusLabel, statusClass] = getStatus(coupon);
                  return (
                    <tr key={coupon._id}>
                      <td className={td}>
                        <p className="font-semibold">{coupon.code}</p>
                        {coupon.description && (
                          <p className="max-w-xs text-xs text-slate-500">
                            {coupon.description}
                          </p>
                        )}
                      </td>
                      <td className={`${td} whitespace-nowrap`}>
                        {describeDiscount(coupon)}
                      </td>
                      <td className={`${td} whitespace-nowrap`}>
                        {coupon.minOrderAmount > 0
                          ? formatPrice(coupon.minOrderAmount)
                          : "None"}
                      </td>
                      <td className={`${td} whitespace-nowrap`}>
                        {coupon.usedCount} / {coupon.usageLimit ?? "unlimited"}
                        <p className="text-xs text-slate-500">
                          {coupon.perUserLimit} per customer
                        </p>
                      </td>
                      <td className={`${td} whitespace-nowrap`}>
                        {coupon.expiresAt
                          ? formatDate(coupon.expiresAt)
                          : "Never"}
                      </td>
                      <td className={td}>
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusClass}`}
                        >
                          {statusLabel}
                        </span>
                      </td>
                      <td className={`${td} whitespace-nowrap text-right`}>
                        <span className="inline-flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setEditing(coupon)}
                          >
                            Edit
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            loading={
                              busyId === coupon._id && confirmId !== coupon._id
                            }
                            onClick={() => toggleActive(coupon)}
                          >
                            {coupon.isActive ? "Deactivate" : "Activate"}
                          </Button>
                          {confirmId === coupon._id ? (
                            <>
                              <span className="text-xs text-slate-600">
                                Delete?
                              </span>
                              <Button
                                variant="danger"
                                size="sm"
                                loading={busyId === coupon._id}
                                onClick={() => handleDelete(coupon)}
                              >
                                Yes
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                disabled={busyId === coupon._id}
                                onClick={() => setConfirmId(null)}
                              >
                                No
                              </Button>
                            </>
                          ) : (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setConfirmId(coupon._id)}
                            >
                              Delete
                            </Button>
                          )}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminCouponsPage;
