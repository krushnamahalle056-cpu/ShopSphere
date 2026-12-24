import slugify from "slugify";
import crypto from "node:crypto";

export const makeSlug = (text) =>
  slugify(text, { lower: true, strict: true, trim: true });

// Returns a slug that no other document in this model is using
export const generateUniqueSlug = async (Model, text, excludeId = null) => {
  const base = makeSlug(text) || "item";
  let slug = base;

  while (
    await Model.exists({
      slug,
      ...(excludeId && { _id: { $ne: excludeId } }),
    })
  ) {
    slug = `${base}-${crypto.randomBytes(2).toString("hex")}`;
  }
  return slug;
};
