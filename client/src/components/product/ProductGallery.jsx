import { useState } from "react";

const ProductGallery = ({ images = [], name }) => {
  const [selected, setSelected] = useState(0);
  const current = images[selected];

  return (
    <div>
      <div className="aspect-square overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
        {current ? (
          <img
            src={current.url}
            alt={name}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-slate-400">
            No image
          </div>
        )}
      </div>

      {images.length > 1 && (
        <ul
          className="mt-4 flex gap-3 overflow-x-auto pb-1"
          aria-label="Product images"
        >
          {images.map((image, index) => (
            <li key={image.publicId || image.url}>
              <button
                type="button"
                onClick={() => setSelected(index)}
                aria-label={`Show image ${index + 1}`}
                aria-pressed={index === selected}
                className={`h-20 w-20 shrink-0 overflow-hidden rounded-lg border-2 ${
                  index === selected
                    ? "border-brand-600"
                    : "border-transparent hover:border-slate-300"
                }`}
              >
                <img
                  src={image.url}
                  alt=""
                  className="h-full w-full object-cover"
                />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default ProductGallery;
