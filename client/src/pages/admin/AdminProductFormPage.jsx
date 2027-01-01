import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { PackageSearch } from "lucide-react";
import useFetch from "../../hooks/useFetch.js";
import useDocumentTitle from "../../hooks/useDocumentTitle.js";
import {
  fetchAdminProduct,
  fetchAdminCategories,
  createProduct,
  updateProduct,
} from "../../services/adminCatalogService.js";
import { fieldErrorsFrom } from "../../utils/validators.js";
import formatPrice from "../../utils/formatPrice.js";
import Input from "../../components/ui/Input.jsx";
import Button from "../../components/ui/Button.jsx";
import Alert from "../../components/ui/Alert.jsx";
import Spinner from "../../components/ui/Spinner.jsx";
import ErrorState from "../../components/ui/ErrorState.jsx";
import EmptyState from "../../components/ui/EmptyState.jsx";
import ProductImages from "../../components/admin/ProductImages.jsx";

const MAX_DESCRIPTION = 2000;

const EMPTY_FORM = {
  name: "",
  description: "",
  price: "",
  discountPercentage: "0",
  category: "",
  brand: "",
  stock: "0",
  isFeatured: false,
  isActive: true,
};

const toFormValues = (product) => ({
  name: product.name,
  description: product.description,
  price: String(product.price),
  discountPercentage: String(product.discountPercentage ?? 0),
  category: product.category?._id ?? product.category ?? "",
  brand: product.brand ?? "",
  stock: String(product.stock),
  isFeatured: product.isFeatured,
  isActive: product.isActive,
});

const ProductForm = ({ product, categories, onSaved }) => {
  const isEdit = Boolean(product);
  const [form, setForm] = useState(
    product ? toFormValues(product) : EMPTY_FORM,
  );
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  // What the customer will pay. The server works out the real value.
  const price = Number(form.price);
  const discount = Number(form.discountPercentage || 0);
  const finalPricePreview =
    form.price !== "" &&
    price > 0 &&
    Number.isInteger(discount) &&
    discount >= 0 &&
    discount <= 90
      ? Math.round(price * (100 - discount)) / 100
      : null;

  const validate = () => {
    const next = {};
    const name = form.name.trim();

    if (name.length < 2 || name.length > 120)
      next.name = "Name must be 2 to 120 characters";
    if (!form.description.trim()) next.description = "Description is required";
    else if (form.description.length > MAX_DESCRIPTION)
      next.description = `Description cannot exceed ${MAX_DESCRIPTION} characters`;
    if (form.price === "" || Number.isNaN(price) || price <= 0)
      next.price = "Enter a price greater than 0";
    if (!/^\d+$/.test(form.discountPercentage) || discount > 90)
      next.discountPercentage = "Discount must be a whole number from 0 to 90";
    if (!form.category) next.category = "Choose a category";
    if (form.brand.trim().length > 60)
      next.brand = "Brand cannot exceed 60 characters";
    if (!/^\d+$/.test(form.stock))
      next.stock = "Stock must be a whole number, 0 or more";

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    if (!validate()) return;

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      price,
      discountPercentage: discount,
      category: form.category,
      brand: form.brand.trim(),
      stock: Number(form.stock),
      isFeatured: form.isFeatured,
      isActive: form.isActive,
    };

    setSubmitting(true);
    try {
      const res = isEdit
        ? await updateProduct(product._id, payload)
        : await createProduct(payload);
      onSaved(res.data.product);
    } catch (err) {
      const fieldErrors = fieldErrorsFrom(err);
      if (Object.keys(fieldErrors).length > 0) setErrors(fieldErrors);
      else setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // Active categories, plus the product's current one even if it was hidden
  const categoryOptions = categories.filter(
    (c) => c.isActive || c._id === form.category,
  );

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-5 rounded-xl border border-slate-200 bg-white p-5"
    >
      {formError && <Alert>{formError}</Alert>}

      <Input
        label="Product name"
        name="name"
        value={form.name}
        onChange={handleChange}
        error={errors.name}
      />

      <div>
        <label
          htmlFor="description"
          className="mb-1.5 block text-sm font-medium text-slate-700"
        >
          Description
        </label>
        <textarea
          id="description"
          name="description"
          rows={5}
          value={form.description}
          onChange={handleChange}
          aria-invalid={Boolean(errors.description)}
          className={`block w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30 ${
            errors.description ? "border-red-400" : "border-slate-300"
          }`}
        />
        <div className="mt-1 flex justify-between text-xs">
          <span className="text-red-600">{errors.description}</span>
          <span
            className={
              form.description.length > MAX_DESCRIPTION
                ? "text-red-600"
                : "text-slate-400"
            }
          >
            {form.description.length}/{MAX_DESCRIPTION}
          </span>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Price (MRP, in ₹)"
          name="price"
          type="number"
          min="0"
          step="0.01"
          inputMode="decimal"
          value={form.price}
          onChange={handleChange}
          error={errors.price}
        />
        <Input
          label="Discount (%)"
          name="discountPercentage"
          type="number"
          min="0"
          max="90"
          step="1"
          inputMode="numeric"
          value={form.discountPercentage}
          onChange={handleChange}
          error={errors.discountPercentage}
          hint={
            finalPricePreview !== null
              ? `Customers will pay ${formatPrice(finalPricePreview, 2)}`
              : "Between 0 and 90"
          }
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="category"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Category
          </label>
          <select
            id="category"
            name="category"
            value={form.category}
            onChange={handleChange}
            aria-invalid={Boolean(errors.category)}
            className={`block w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30 ${
              errors.category ? "border-red-400" : "border-slate-300"
            }`}
          >
            <option value="">Select a category</option>
            {categoryOptions.map((item) => (
              <option key={item._id} value={item._id}>
                {item.parent ? `- ${item.name}` : item.name}
              </option>
            ))}
          </select>
          {errors.category && (
            <p className="mt-1.5 text-xs text-red-600">{errors.category}</p>
          )}
        </div>

        <Input
          label="Brand (optional)"
          name="brand"
          value={form.brand}
          onChange={handleChange}
          error={errors.brand}
        />
      </div>

      <Input
        label="Stock (units available)"
        name="stock"
        type="number"
        min="0"
        step="1"
        inputMode="numeric"
        value={form.stock}
        onChange={handleChange}
        error={errors.stock}
      />

      <div className="space-y-3">
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            name="isFeatured"
            checked={form.isFeatured}
            onChange={handleChange}
            className="h-4 w-4 rounded border-slate-300 accent-brand-600"
          />
          Show in "Featured products" on the homepage
        </label>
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
      </div>

      <div className="flex gap-3 border-t border-slate-100 pt-5">
        <Button type="submit" loading={submitting}>
          {isEdit ? "Save changes" : "Create product"}
        </Button>
        <Link
          to="/admin/products"
          className="inline-flex items-center rounded-lg px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
};

// Holds the product while editing, so the images and the form stay in step
const ProductEditor = ({ initialProduct, categories }) => {
  const navigate = useNavigate();
  const [product, setProduct] = useState(initialProduct);

  const handleSaved = (saved) => {
    if (!product) {
      toast.success("Product created. You can add images now.");
      navigate(`/admin/products/${saved._id}/edit`, { replace: true });
      return;
    }
    setProduct(saved);
    toast.success("Product saved");
  };

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <ProductForm
          product={product}
          categories={categories}
          onSaved={handleSaved}
        />
      </div>

      <div className="lg:self-start">
        {product ? (
          <ProductImages product={product} onChange={setProduct} />
        ) : (
          <section className="rounded-xl border border-dashed border-slate-300 bg-white p-5 text-sm text-slate-600">
            <h2 className="font-semibold text-slate-900">Images</h2>
            <p className="mt-2">
              Save the product first. After that you can upload its images.
            </p>
          </section>
        )}
      </div>
    </div>
  );
};

const AdminProductFormPage = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  useDocumentTitle(isEdit ? "Admin: Edit product" : "Admin: New product");

  const categoriesState = useFetch(() => fetchAdminCategories());
  const productState = useFetch(
    () => (isEdit ? fetchAdminProduct(id) : Promise.resolve(null)),
    [id],
  );

  const header = (
    <div>
      <Link
        to="/admin/products"
        className="text-sm font-medium text-brand-600 hover:underline"
      >
        &larr; All products
      </Link>
      <h1 className="mt-2 text-2xl font-bold">
        {isEdit ? "Edit product" : "Add a product"}
      </h1>
    </div>
  );

  let body;
  if (categoriesState.loading || productState.loading) {
    body = <Spinner label="Loading" />;
  } else if (productState.status === 404) {
    body = (
      <EmptyState
        icon={PackageSearch}
        title="Product not found"
        action={
          <Link
            to="/admin/products"
            className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Back to products
          </Link>
        }
      />
    );
  } else if (categoriesState.error || productState.error) {
    body = (
      <ErrorState
        message={categoriesState.error || productState.error}
        onRetry={() => {
          categoriesState.reload();
          productState.reload();
        }}
      />
    );
  } else {
    body = (
      <ProductEditor
        key={id ?? "new"}
        initialProduct={productState.data?.data?.product ?? null}
        categories={categoriesState.data?.data?.categories ?? []}
      />
    );
  }

  return (
    <div className="space-y-6">
      {header}
      {body}
    </div>
  );
};

export default AdminProductFormPage;
