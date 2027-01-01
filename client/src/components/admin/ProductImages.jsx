import { useId, useState } from "react";
import toast from "react-hot-toast";
import { ImagePlus, Trash2 } from "lucide-react";
import {
  uploadProductImages,
  deleteProductImage,
  updateProduct,
} from "../../services/adminCatalogService.js";
import Button from "../ui/Button.jsx";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE = 5 * 1024 * 1024; // 5 MB
const MAX_IMAGES = 8;
const MAX_AT_ONCE = 5;

const ProductImages = ({ product, onChange }) => {
  const inputId = useId();
  const images = product.images ?? [];

  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [confirmUrl, setConfirmUrl] = useState(null);
  const [busyUrl, setBusyUrl] = useState(null);

  const handleFiles = async (e) => {
    const files = Array.from(e.target.files);
    e.target.value = ""; // lets the same file be chosen again later
    if (files.length === 0) return;
    setError("");

    // Quick checks here. The server checks everything again.
    if (files.length > MAX_AT_ONCE) {
      setError(`You can upload at most ${MAX_AT_ONCE} images at a time.`);
      return;
    }
    if (images.length + files.length > MAX_IMAGES) {
      setError(
        `A product can have at most ${MAX_IMAGES} images. It has ${images.length} now.`,
      );
      return;
    }
    const badType = files.find((file) => !ALLOWED_TYPES.includes(file.type));
    if (badType) {
      setError(`"${badType.name}" is not a JPG, PNG or WEBP image.`);
      return;
    }
    const tooBig = files.find((file) => file.size > MAX_SIZE);
    if (tooBig) {
      setError(`"${tooBig.name}" is bigger than 5 MB.`);
      return;
    }

    setUploading(true);
    try {
      const res = await uploadProductImages(product._id, files);
      onChange(res.data.product);
      toast.success(files.length > 1 ? "Images uploaded" : "Image uploaded");
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (image) => {
    setBusyUrl(image.url);
    setError("");
    try {
      let updated;
      if (image.publicId) {
        // Uploaded to Cloudinary: remove it there and from the product
        const res = await deleteProductImage(product._id, image.publicId);
        updated = res.data.product;
      } else {
        // A sample (placeholder) image: it only needs to leave the product's list
        const remaining = images.filter((item) => item.url !== image.url);
        const res = await updateProduct(product._id, { images: remaining });
        updated = res.data.product;
      }
      onChange(updated);
      toast.success("Image removed");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyUrl(null);
      setConfirmUrl(null);
    }
  };

  return (
    <section
      className="rounded-xl border border-slate-200 bg-white p-5"
      aria-labelledby="images-heading"
    >
      <h2 id="images-heading" className="font-semibold">
        Images{" "}
        <span className="text-sm font-normal text-slate-500">
          ({images.length}/{MAX_IMAGES})
        </span>
      </h2>
      <p className="mt-1 text-xs text-slate-500">
        JPG, PNG or WEBP, up to 5 MB each. The first image is the main one.
      </p>

      {error && (
        <p
          role="alert"
          className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      {images.length === 0 ? (
        <p className="mt-4 rounded-lg border border-dashed border-slate-300 py-8 text-center text-sm text-slate-500">
          No images yet.
        </p>
      ) : (
        <ul className="mt-4 grid grid-cols-2 gap-3">
          {images.map((image, index) => (
            <li key={image.url} className="space-y-2">
              <div className="relative aspect-square overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                <img
                  src={image.url}
                  alt={`Product image ${index + 1}`}
                  className="h-full w-full object-cover"
                />
                {index === 0 && (
                  <span className="absolute left-2 top-2 rounded-full bg-slate-900/80 px-2 py-0.5 text-[11px] font-semibold text-white">
                    Main
                  </span>
                )}
              </div>

              {confirmUrl === image.url ? (
                <div className="flex gap-2">
                  <Button
                    variant="danger"
                    size="sm"
                    className="flex-1"
                    loading={busyUrl === image.url}
                    onClick={() => handleDelete(image)}
                  >
                    Delete
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={busyUrl === image.url}
                    onClick={() => setConfirmUrl(null)}
                  >
                    No
                  </Button>
                </div>
              ) : (
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full"
                  onClick={() => setConfirmUrl(image.url)}
                  aria-label={`Delete image ${index + 1}`}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  Remove
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-4">
        <input
          id={inputId}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFiles}
          disabled={uploading || images.length >= MAX_IMAGES}
          className="peer sr-only"
        />
        <label
          htmlFor={inputId}
          className={`inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-brand-500 ${
            uploading || images.length >= MAX_IMAGES
              ? "cursor-not-allowed opacity-60"
              : "cursor-pointer hover:bg-slate-50"
          }`}
        >
          <ImagePlus className="h-4 w-4" aria-hidden="true" />
          {uploading ? "Uploading..." : "Upload images"}
        </label>
      </div>
    </section>
  );
};

export default ProductImages;
