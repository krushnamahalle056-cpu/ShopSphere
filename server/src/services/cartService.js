import Cart from "../models/Cart.js";
import Product from "../models/Product.js";
import ApiError from "../utils/ApiError.js";

const MAX_PER_ITEM = 10;
const PRODUCT_FIELDS =
  "name slug brand images price discountPercentage finalPrice stock isActive";

const round2 = (number) => Math.round(number * 100) / 100;

// Turns a cart document into what the frontend needs, including all the totals
const buildCartResponse = (cart) => {
  const items = (cart?.items ?? [])
    .filter((item) => item.product) // product no longer exists
    .map((item) => {
      const product = item.product;
      const available = product.isActive && product.stock >= item.quantity;

      let issue = null;
      if (!product.isActive) issue = "This product is no longer available";
      else if (product.stock === 0) issue = "Out of stock";
      else if (product.stock < item.quantity)
        issue = `Only ${product.stock} left in stock`;

      return {
        product: {
          _id: product._id,
          name: product.name,
          slug: product.slug,
          brand: product.brand,
          image: product.images?.[0]?.url ?? null,
          discountPercentage: product.discountPercentage,
          stock: product.stock,
        },
        quantity: item.quantity,
        unitPrice: product.finalPrice,
        mrp: product.price,
        lineTotal: round2(product.finalPrice * item.quantity),
        available,
        maxQuantity: Math.min(MAX_PER_ITEM, product.stock),
        issue,
      };
    });

  // Only items that can really be bought are counted in the money totals
  const payable = items.filter((item) => item.available);
  const subtotal = round2(
    payable.reduce((sum, item) => sum + item.mrp * item.quantity, 0),
  );
  const total = round2(payable.reduce((sum, item) => sum + item.lineTotal, 0));

  return {
    items,
    summary: {
      itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
      subtotal,
      discount: round2(subtotal - total),
      total,
    },
  };
};

export const getCart = async (userId) => {
  const cart = await Cart.findOne({ user: userId }).populate(
    "items.product",
    PRODUCT_FIELDS,
  );
  return buildCartResponse(cart);
};

const getOrCreateCart = (userId) =>
  Cart.findOneAndUpdate(
    { user: userId },
    { $setOnInsert: { user: userId, items: [] } },
    { upsert: true, new: true },
  );

const findActiveProduct = async (productId) => {
  const product = await Product.findOne({ _id: productId, isActive: true });
  if (!product) throw new ApiError(404, "Product not found");
  return product;
};

const validateQuantity = (product, quantity) => {
  if (product.stock === 0)
    throw new ApiError(400, "This product is out of stock");
  if (quantity > MAX_PER_ITEM) {
    throw new ApiError(
      400,
      `You can buy at most ${MAX_PER_ITEM} of one product`,
    );
  }
  if (quantity > product.stock) {
    throw new ApiError(400, `Only ${product.stock} left in stock`);
  }
};

export const addItem = async (userId, productId, quantity = 1) => {
  const product = await findActiveProduct(productId);
  const cart = await getOrCreateCart(userId);

  const existing = cart.items.find(
    (item) => String(item.product) === String(productId),
  );
  const newQuantity = (existing?.quantity ?? 0) + quantity;
  validateQuantity(product, newQuantity);

  if (existing) existing.quantity = newQuantity;
  else cart.items.push({ product: productId, quantity: newQuantity });

  await cart.save();
  return getCart(userId);
};

export const updateItem = async (userId, productId, quantity) => {
  const product = await findActiveProduct(productId);
  const cart = await getOrCreateCart(userId);

  const existing = cart.items.find(
    (item) => String(item.product) === String(productId),
  );
  if (!existing) throw new ApiError(404, "This product is not in your cart");

  validateQuantity(product, quantity);
  existing.quantity = quantity;

  await cart.save();
  return getCart(userId);
};

export const removeItem = async (userId, productId) => {
  await Cart.updateOne(
    { user: userId },
    { $pull: { items: { product: productId } } },
  );
  return getCart(userId);
};

export const clearCart = async (userId) => {
  await Cart.updateOne({ user: userId }, { $set: { items: [] } });
  return getCart(userId);
};
