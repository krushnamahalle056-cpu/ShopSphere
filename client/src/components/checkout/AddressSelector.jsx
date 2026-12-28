import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Plus } from "lucide-react";
import {
  fetchAddresses,
  createAddress,
  updateAddress,
  deleteAddress,
} from "../../services/addressService.js";
import Button from "../ui/Button.jsx";
import Spinner from "../ui/Spinner.jsx";
import ErrorState from "../ui/ErrorState.jsx";
import AddressForm from "./AddressForm.jsx";

const pickDefault = (list) =>
  (list.find((a) => a.isDefault) ?? list[0])?._id ?? null;

// Shows saved addresses to choose from, and lets the user add, edit or delete them.
// `onSelect` is the parent's setState function for the chosen address id.
const AddressSelector = ({ selectedId, onSelect }) => {
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formMode, setFormMode] = useState(null); // null, "add", or the address being edited
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [busy, setBusy] = useState(false);

  // Saves the new list, and keeps a valid address selected
  const applyList = useCallback(
    (list, preferredId) => {
      setAddresses(list);
      onSelect(
        (current) =>
          preferredId ??
          (list.some((a) => a._id === current) ? current : pickDefault(list)),
      );
    },
    [onSelect],
  );

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetchAddresses();
      applyList(res.data.addresses);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [applyList]);

  useEffect(() => {
    load();
  }, [load]);

  const handleAdd = async (values) => {
    const knownIds = new Set(addresses.map((a) => a._id));
    const res = await createAddress(values);
    const added = res.data.addresses.find((a) => !knownIds.has(a._id));
    applyList(res.data.addresses, added?._id);
    setFormMode(null);
    toast.success("Address saved");
  };

  const handleEdit = async (values) => {
    const res = await updateAddress(formMode._id, values);
    applyList(res.data.addresses);
    setFormMode(null);
    toast.success("Address updated");
  };

  const handleDelete = async (addressId) => {
    setBusy(true);
    try {
      const res = await deleteAddress(addressId);
      applyList(res.data.addresses);
      toast.success("Address deleted");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
      setConfirmDeleteId(null);
    }
  };

  if (loading) return <Spinner label="Loading your addresses" />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  const editing = formMode && formMode !== "add";
  const showForm = formMode !== null || addresses.length === 0;

  if (showForm) {
    return (
      <div>
        <h3 className="mb-4 font-semibold">
          {editing ? "Edit address" : "Add a delivery address"}
        </h3>
        <AddressForm
          key={editing ? formMode._id : "new"}
          initial={editing ? formMode : undefined}
          submitLabel={editing ? "Save changes" : "Save address"}
          onSubmit={editing ? handleEdit : handleAdd}
          onCancel={addresses.length > 0 ? () => setFormMode(null) : undefined}
        />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <fieldset className="space-y-3">
        <legend className="sr-only">Delivery address</legend>
        {addresses.map((address) => {
          const selected = selectedId === address._id;
          return (
            <label
              key={address._id}
              className={`flex cursor-pointer gap-3 rounded-xl border p-4 ${
                selected
                  ? "border-brand-600 bg-brand-50/40"
                  : "border-slate-200 bg-white"
              }`}
            >
              <input
                type="radio"
                name="address"
                checked={selected}
                onChange={() => onSelect(address._id)}
                className="mt-1 accent-brand-600"
              />
              <div className="min-w-0 text-sm">
                <p className="font-semibold text-slate-900">
                  {address.fullName}
                  {address.isDefault && (
                    <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                      Default
                    </span>
                  )}
                </p>
                <p className="mt-1 text-slate-600">
                  {address.street}, {address.city}, {address.state} -{" "}
                  {address.pincode}
                </p>
                <p className="text-slate-500">Phone: {address.phone}</p>

                <div className="mt-2 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => setFormMode(address)}
                    className="font-semibold text-brand-600 hover:underline"
                  >
                    Edit
                  </button>
                  {confirmDeleteId === address._id ? (
                    <span className="flex items-center gap-3">
                      <span className="text-slate-600">
                        Delete this address?
                      </span>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleDelete(address._id)}
                        className="font-semibold text-red-600 hover:underline disabled:opacity-50"
                      >
                        Yes, delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="font-semibold text-slate-600 hover:underline"
                      >
                        Cancel
                      </button>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(address._id)}
                      className="font-semibold text-slate-600 hover:underline"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
            </label>
          );
        })}
      </fieldset>

      {addresses.length < 10 && (
        <Button variant="outline" size="sm" onClick={() => setFormMode("add")}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add a new address
        </Button>
      )}
    </div>
  );
};

export default AddressSelector;
