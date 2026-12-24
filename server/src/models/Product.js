import mongoose from "mongoose";

const imageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: String, // used later to delete the image from Cloudinary
  },
  { _id: false },
);

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
      minlength: [2, "Product name must be at least 2 characters"],
      maxlength: [120, "Product name cannot exceed 120 characters"],
    },
    slug: { type: String, required: true, unique: true, lowercase: true },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
      maxlength: [2000, "Description cannot exceed 2000 characters"],
    },
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: [0.01, "Price must be greater than 0"],
    },
    discountPercentage: { type: Number, default: 0, min: 0, max: 90 },
    finalPrice: { type: Number, min: 0 }, // calculated automatically
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "Category is required"],
    },
    brand: { type: String, trim: true, maxlength: 60 },
    stock: {
      type: Number,
      default: 0,
      min: [0, "Stock cannot be negative"],
      validate: {
        validator: Number.isInteger,
        message: "Stock must be a whole number",
      },
    },
    images: {
      type: [imageSchema],
      validate: [(v) => v.length <= 8, "A product can have at most 8 images"],
    },
    avgRating: { type: Number, default: 0, min: 0, max: 5 },
    numReviews: { type: Number, default: 0, min: 0 },
    soldCount: { type: Number, default: 0, min: 0 },
    isFeatured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, toJSON: { virtuals: true } },
);

// finalPrice = price after discount, rounded to 2 decimals
productSchema.pre("validate", function () {
  if (this.price != null) {
    this.finalPrice =
      Math.round(this.price * (100 - this.discountPercentage)) / 100;
  }
});

productSchema.virtual("inStock").get(function () {
  return this.stock > 0;
});

productSchema.set("toJSON", {
  virtuals: true,
  transform: (doc, ret) => {
    delete ret.__v;
    delete ret.id;
    return ret;
  },
});

// Indexes for the filters and sorts used on the product list
productSchema.index({ isActive: 1, createdAt: -1 });
productSchema.index({ category: 1, finalPrice: 1 });
productSchema.index({ soldCount: -1 });
productSchema.index({ avgRating: -1 });

const Product = mongoose.model("Product", productSchema);

export default Product;
