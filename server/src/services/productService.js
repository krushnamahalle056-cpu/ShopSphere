import Product from "../models/Product.js";
import Category from "../models/Category.js";
import ApiError from "../utils/ApiError.js";
import pick from "../utils/pick.js";
import escapeRegex from "../utils/escapeRegex.js";
import { generateUniqueSlug } from "../utils/slug.js";

// Admin can set only these. Rating, soldCount, finalPrice and slug are never taken from the request.
const ALLOWED_FIELDS = [
  "name",
  "description",
  "price",
  "discountPercentage",
  "category",
  "brand",
  "stock",
  "images",
  "isFeatured",
  "isActive",
];

// The client sends a name, we map it to a real sort. Anything else is ignored.
const SORT_OPTIONS = {
  newest: { createdAt: -1 },
  price_asc: { finalPrice: 1 },
  price_desc: { finalPrice: -1 },
  rating: { avgRating: -1, numReviews: -1 },
  popular: { soldCount: -1 },
};

const buildPagination = (total, page, limit) => ({
  total,
  page,
  limit,
  totalPages: Math.ceil(total / limit),
  hasNextPage: page * limit < total,
  hasPrevPage: page > 1,
});

export const listProducts = async (query) => {
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || 12, 1), 50);

  const filter = { isActive: true };

  // Search by name or brand (partial match, case-insensitive)
  if (typeof query.search === "string" && query.search.trim()) {
    const regex = new RegExp(escapeRegex(query.search.trim()), "i");
    filter.$or = [{ name: regex }, { brand: regex }];
  }

  // Filter by category slug (includes its sub-categories)
  if (typeof query.category === "string" && query.category) {
    const category = await Category.findOne({
      slug: query.category,
      isActive: true,
    });
    if (!category) {
      return { products: [], pagination: buildPagination(0, page, limit) };
    }
    const children = await Category.find({ parent: category._id }).select(
      "_id",
    );
    filter.category = { $in: [category._id, ...children.map((c) => c._id)] };
  }

  // Price range uses finalPrice (price after discount)
  const priceFilter = {};
  if (query.minPrice !== undefined && !Number.isNaN(Number(query.minPrice))) {
    priceFilter.$gte = Number(query.minPrice);
  }
  if (query.maxPrice !== undefined && !Number.isNaN(Number(query.maxPrice))) {
    priceFilter.$lte = Number(query.maxPrice);
  }
  if (Object.keys(priceFilter).length) filter.finalPrice = priceFilter;

  if (typeof query.brand === "string" && query.brand) {
    filter.brand = new RegExp(`^${escapeRegex(query.brand)}$`, "i");
  }
  if (query.featured === "true") filter.isFeatured = true;
  if (query.inStock === "true") filter.stock = { $gt: 0 };

  // _id is added so pages stay stable when many products have the same value
  const sort = {
    ...(SORT_OPTIONS[query.sort] || SORT_OPTIONS.newest),
    _id: -1,
  };

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate("category", "name slug")
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit),
    Product.countDocuments(filter),
  ]);

  return { products, pagination: buildPagination(total, page, limit) };
};

// Works with either a product id or a slug
export const getProduct = async (idOrSlug) => {
  const isObjectId = /^[0-9a-fA-F]{24}$/.test(idOrSlug);
  const filter = isObjectId ? { _id: idOrSlug } : { slug: idOrSlug };

  const product = await Product.findOne({ ...filter, isActive: true }).populate(
    "category",
    "name slug",
  );
  if (!product) throw new ApiError(404, "Product not found");
  return product;
};

const ensureCategoryExists = async (categoryId) => {
  const category = await Category.exists({ _id: categoryId, isActive: true });
  if (!category)
    throw new ApiError(400, "Category does not exist or is inactive");
};

export const createProduct = async (body) => {
  const data = pick(body, ALLOWED_FIELDS);
  await ensureCategoryExists(data.category);

  const slug = await generateUniqueSlug(Product, data.name);
  return Product.create({ ...data, slug });
};

export const updateProduct = async (id, body) => {
  const product = await Product.findById(id);
  if (!product) throw new ApiError(404, "Product not found");

  const data = pick(body, ALLOWED_FIELDS);
  if (data.category) await ensureCategoryExists(data.category);

  // The slug is not changed on rename, so existing links keep working.
  // save() runs the model hook that recalculates finalPrice.
  Object.assign(product, data);
  await product.save();
  return product;
};

// Soft delete: the product is hidden, not removed. Old orders stay intact.
export const deleteProduct = async (id) => {
  const product = await Product.findById(id);
  if (!product) throw new ApiError(404, "Product not found");

  product.isActive = false;
  await product.save();
};
