import { useState } from "react";
import Input from "../ui/Input.jsx";
import Button from "../ui/Button.jsx";
import Alert from "../ui/Alert.jsx";
import { fieldErrorsFrom } from "../../utils/validators.js";

const EMPTY = {
  fullName: "",
  phone: "",
  street: "",
  city: "",
  state: "",
  pincode: "",
  isDefault: false,
};

const AddressForm = ({ initial, submitLabel, onSubmit, onCancel }) => {
  const [form, setForm] = useState(
    initial
      ? {
          fullName: initial.fullName,
          phone: initial.phone,
          street: initial.street,
          city: initial.city,
          state: initial.state,
          pincode: initial.pincode,
          isDefault: initial.isDefault,
        }
      : EMPTY,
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

  // Same rules as the backend, so mistakes show up instantly
  const validate = () => {
    const next = {};
    const length = (value) => value.trim().length;

    if (length(form.fullName) < 2 || length(form.fullName) > 60)
      next.fullName = "Full name must be 2 to 60 characters";
    if (!/^[6-9]\d{9}$/.test(form.phone.trim()))
      next.phone = "Enter a valid 10-digit mobile number";
    if (length(form.street) < 5 || length(form.street) > 200)
      next.street = "Address must be 5 to 200 characters";
    if (length(form.city) < 2 || length(form.city) > 60)
      next.city = "City must be 2 to 60 characters";
    if (length(form.state) < 2 || length(form.state) > 60)
      next.state = "State must be 2 to 60 characters";
    if (!/^[1-9]\d{5}$/.test(form.pincode.trim()))
      next.pincode = "Enter a valid 6-digit pincode";

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    if (!validate()) return;

    setSubmitting(true);
    try {
      await onSubmit({
        fullName: form.fullName.trim(),
        phone: form.phone.trim(),
        street: form.street.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        pincode: form.pincode.trim(),
        isDefault: form.isDefault,
      });
    } catch (err) {
      const fieldErrors = fieldErrorsFrom(err);
      if (Object.keys(fieldErrors).length > 0) setErrors(fieldErrors);
      else setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {formError && <Alert>{formError}</Alert>}

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Full name"
          name="fullName"
          autoComplete="name"
          value={form.fullName}
          onChange={handleChange}
          error={errors.fullName}
        />
        <Input
          label="Mobile number"
          name="phone"
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          value={form.phone}
          onChange={handleChange}
          error={errors.phone}
        />
      </div>
      <Input
        label="Address (house no, building, street, area)"
        name="street"
        autoComplete="street-address"
        value={form.street}
        onChange={handleChange}
        error={errors.street}
      />
      <div className="grid gap-4 sm:grid-cols-3">
        <Input
          label="City"
          name="city"
          autoComplete="address-level2"
          value={form.city}
          onChange={handleChange}
          error={errors.city}
        />
        <Input
          label="State"
          name="state"
          autoComplete="address-level1"
          value={form.state}
          onChange={handleChange}
          error={errors.state}
        />
        <Input
          label="Pincode"
          name="pincode"
          inputMode="numeric"
          autoComplete="postal-code"
          value={form.pincode}
          onChange={handleChange}
          error={errors.pincode}
        />
      </div>

      <label className="flex items-center gap-2 text-sm text-slate-700">
        <input
          type="checkbox"
          name="isDefault"
          checked={form.isDefault}
          onChange={handleChange}
          className="h-4 w-4 rounded border-slate-300 accent-brand-600"
        />
        Make this my default address
      </label>

      <div className="flex gap-3">
        <Button type="submit" loading={submitting}>
          {submitLabel}
        </Button>
        {onCancel && (
          <Button variant="ghost" onClick={onCancel} disabled={submitting}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
};

export default AddressForm;
