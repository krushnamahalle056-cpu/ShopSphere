import { useState } from "react";
import toast from "react-hot-toast";
import { FolderTree, Plus } from "lucide-react";
import useFetch from "../../hooks/useFetch.js";
import useDocumentTitle from "../../hooks/useDocumentTitle.js";
import {
  fetchAdminCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../../services/adminCatalogService.js";
import { fieldErrorsFrom } from "../../utils/validators.js";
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

const CategoryForm = ({ category, categories, onSaved, onCancel }) => {
  const isEdit = Boolean(category);
  const [form, setForm] = useState({
    name: category?.name ?? "",
    description: category?.description ?? "",
    parent: category?.parent?._id ?? "",
    isActive: category?.isActive ?? true,
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Only top-level categories can be a parent. A category with sub-categories cannot get a parent.
  const hasChildren =
    isEdit && categories.some((c) => c.parent?._id === category._id);
  const parentOptions = categories.filter(
    (c) => !c.parent && c._id !== category?._id,
  );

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

    const name = form.name.trim();
    if (name.length < 2 || name.length > 50) {
      setErrors({ name: "Name must be 2 to 50 characters" });
      return;
    }
    if (form.description.length > 300) {
      setErrors({ description: "Description cannot exceed 300 characters" });
      return;
    }

    const payload = {
      name,
      description: form.description.trim(),
      parent: form.parent || null,
      isActive: form.isActive,
    };

    setSubmitting(true);
    try {
      if (isEdit) await updateCategory(category._id, payload);
      else await createCategory(payload);
      toast.success(isEdit ? "Category updated" : "Category created");
      onSaved();
    } catch (err) {
      const fieldErrors = fieldErrorsFrom(err);
      if (Object.keys(fieldErrors).length > 0) setErrors(fieldErrors);
      else setFormError(err.message);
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
        {isEdit ? "Edit category" : "Add a category"}
      </h2>
      {formError && <Alert>{formError}</Alert>}

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Name"
          name="name"
          value={form.name}
          onChange={handleChange}
          error={errors.name}
        />

        <div>
          <label
            htmlFor="parent"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Parent category{" "}
            <span className="font-normal text-slate-400">(optional)</span>
          </label>
          <select
            id="parent"
            name="parent"
            value={form.parent}
            onChange={handleChange}
            disabled={hasChildren}
            className="block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30 disabled:bg-slate-100"
          >
            <option value="">None (top-level)</option>
            {parentOptions.map((item) => (
              <option key={item._id} value={item._id}>
                {item.name}
              </option>
            ))}
          </select>
          {hasChildren && (
            <p className="mt-1.5 text-xs text-slate-500">
              This category has sub-categories, so it cannot become a
              sub-category itself.
            </p>
          )}
        </div>
      </div>

      <div>
        <label
          htmlFor="cat-description"
          className="mb-1.5 block text-sm font-medium text-slate-700"
        >
          Description{" "}
          <span className="font-normal text-slate-400">(optional)</span>
        </label>
        <textarea
          id="cat-description"
          name="description"
          rows={2}
          value={form.description}
          onChange={handleChange}
          className="block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
        />
        {errors.description && (
          <p className="mt-1 text-xs text-red-600">{errors.description}</p>
        )}
      </div>

      <label className="flex items-center gap-2 text-sm text-slate-700">
        <input
          type="checkbox"
          name="isActive"
          checked={form.isActive}
          onChange={handleChange}
          className="h-4 w-4 rounded border-slate-300 accent-brand-600"
        />
        Visible in the store
      </label>

      <div className="flex gap-3">
        <Button type="submit" loading={submitting}>
          {isEdit ? "Save changes" : "Create category"}
        </Button>
        <Button variant="ghost" onClick={onCancel} disabled={submitting}>
          Cancel
        </Button>
      </div>
    </form>
  );
};

const AdminCategoriesPage = () => {
  useDocumentTitle("Admin: Categories");
  const { data, loading, error, reload } = useFetch(() =>
    fetchAdminCategories(),
  );
  const categories = data?.data?.categories ?? [];

  const [editing, setEditing] = useState(null); // null, "new", or the category being edited
  const [confirmId, setConfirmId] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const handleSaved = () => {
    setEditing(null);
    reload();
  };

  const handleDelete = async (category) => {
    setBusyId(category._id);
    try {
      await deleteCategory(category._id);
      toast.success("Category deleted");
      reload();
    } catch (err) {
      // For example: "Cannot delete a category that has products"
      toast.error(err.message);
    } finally {
      setBusyId(null);
      setConfirmId(null);
    }
  };

  // Top-level categories first, each followed by its sub-categories
  const ordered = [
    ...categories
      .filter((c) => !c.parent)
      .flatMap((parent) => [
        parent,
        ...categories.filter((c) => c.parent?._id === parent._id),
      ]),
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Categories</h1>
        {!editing && (
          <Button onClick={() => setEditing("new")}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add category
          </Button>
        )}
      </div>

      {editing && (
        <CategoryForm
          key={editing === "new" ? "new" : editing._id}
          category={editing === "new" ? null : editing}
          categories={categories}
          onSaved={handleSaved}
          onCancel={() => setEditing(null)}
        />
      )}

      <div aria-busy={loading}>
        {loading && !data && <Spinner label="Loading categories" />}
        {error && <ErrorState message={error} onRetry={reload} />}

        {!error && data && categories.length === 0 && (
          <EmptyState
            icon={FolderTree}
            title="No categories yet"
            message="Add your first category."
          />
        )}

        {!error && ordered.length > 0 && (
          <div className={tableWrap}>
            <table className={table}>
              <thead className={thead}>
                <tr>
                  <th scope="col" className={th}>
                    Name
                  </th>
                  <th scope="col" className={th}>
                    Slug
                  </th>
                  <th scope="col" className={th}>
                    Products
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
                {ordered.map((category) => (
                  <tr key={category._id}>
                    <td className={`${td} font-medium`}>
                      {category.parent ? (
                        <span className="pl-5 text-slate-700">
                          <span aria-hidden="true">&#8627; </span>
                          {category.name}
                          <span className="sr-only">
                            {" "}
                            (in {category.parent.name})
                          </span>
                        </span>
                      ) : (
                        category.name
                      )}
                    </td>
                    <td className={`${td} text-slate-500`}>{category.slug}</td>
                    <td className={td}>{category.productCount}</td>
                    <td className={td}>
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                          category.isActive
                            ? "bg-green-100 text-green-700"
                            : "bg-slate-200 text-slate-600"
                        }`}
                      >
                        {category.isActive ? "Active" : "Hidden"}
                      </span>
                    </td>
                    <td className={`${td} whitespace-nowrap text-right`}>
                      <span className="inline-flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setEditing(category)}
                        >
                          Edit
                        </Button>
                        {confirmId === category._id ? (
                          <>
                            <span className="text-xs text-slate-600">
                              Delete?
                            </span>
                            <Button
                              variant="danger"
                              size="sm"
                              loading={busyId === category._id}
                              onClick={() => handleDelete(category)}
                            >
                              Yes
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              disabled={busyId === category._id}
                              onClick={() => setConfirmId(null)}
                            >
                              No
                            </Button>
                          </>
                        ) : (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setConfirmId(category._id)}
                          >
                            Delete
                          </Button>
                        )}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminCategoriesPage;
