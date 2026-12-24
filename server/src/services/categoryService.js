import Category from "../models/Category.js";
import Product from "../models/Product.js";
import ApiError from "../utils/ApiError.js";
import pick from "../utils/pick.js";
import { makeSlug } from "../utils/slug.js";

const ALLOWED_FIELDS = ["name", "description", "image", "parent", "isActive"];

const ensureParentIsValid = async (parentId, selfId = null) => {
  if (!parentId) return;
  if (selfId && String(parentId) === String(selfId)) {
    throw new ApiError(400, "A category cannot be its own parent");
  }
  const parent = await Category.exists({ _id: parentId });
  if (!parent) throw new ApiError(400, "Parent category does not exist");
};

export const listCategories = () =>
  Category.find({ isActive: true })
    .populate("parent", "name slug")
    .sort("name");

export const createCategory = async (body) => {
  const data = pick(body, ALLOWED_FIELDS);
  const slug = makeSlug(data.name);

  if (await Category.exists({ slug })) {
    throw new ApiError(409, "A category with this name already exists");
  }
  await ensureParentIsValid(data.parent);

  return Category.create({ ...data, slug });
};

export const updateCategory = async (id, body) => {
  const category = await Category.findById(id);
  if (!category) throw new ApiError(404, "Category not found");

  const data = pick(body, ALLOWED_FIELDS);

  if (data.name && data.name !== category.name) {
    const slug = makeSlug(data.name);
    if (await Category.exists({ slug, _id: { $ne: id } })) {
      throw new ApiError(409, "A category with this name already exists");
    }
    category.slug = slug;
  }
  if (data.parent) await ensureParentIsValid(data.parent, id);

  Object.assign(category, data);
  await category.save();
  return category;
};

export const deleteCategory = async (id) => {
  const category = await Category.findById(id);
  if (!category) throw new ApiError(404, "Category not found");

  if (await Product.exists({ category: id })) {
    throw new ApiError(400, "Cannot delete a category that has products");
  }
  if (await Category.exists({ parent: id })) {
    throw new ApiError(400, "Cannot delete a category that has sub-categories");
  }

  await category.deleteOne();
};
