import "dotenv/config";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import Category from "../models/Category.js";
import Product from "../models/Product.js";
import { makeSlug } from "./slug.js";

const categories = [
  {
    key: "electronics",
    name: "Electronics",
    description: "Phones, laptops and accessories",
    color: "1e3a8a",
  },
  {
    key: "audio",
    name: "Audio",
    description: "Headphones, earbuds and speakers",
    color: "6d28d9",
    parentKey: "electronics",
  },
  {
    key: "fashion",
    name: "Fashion",
    description: "Clothing, footwear and accessories",
    color: "be185d",
  },
  {
    key: "home",
    name: "Home & Kitchen",
    description: "Cookware, appliances and decor",
    color: "047857",
  },
  {
    key: "books",
    name: "Books",
    description: "Technology, self-help and more",
    color: "b45309",
  },
  {
    key: "sports",
    name: "Sports & Fitness",
    description: "Gear for training and outdoor fun",
    color: "c2410c",
  },
];

const products = [
  {
    name: "Aero Slim 14 Laptop",
    brand: "Aero",
    cat: "electronics",
    price: 42999,
    disc: 15,
    stock: 12,
    sold: 120,
    rating: 4.3,
    reviews: 86,
    featured: true,
    desc: "14 inch FHD display, 16GB RAM, 512GB SSD and a lightweight aluminium body.",
  },
  {
    name: "Vertex 4K Smart TV 43 inch",
    brand: "Vertex",
    cat: "electronics",
    price: 28999,
    disc: 20,
    stock: 20,
    sold: 210,
    rating: 4.4,
    reviews: 154,
    featured: true,
    desc: "43 inch 4K Ultra HD smart TV with built-in streaming apps and Dolby sound.",
  },
  {
    name: "Orbit Smartwatch S2",
    brand: "Orbit",
    cat: "electronics",
    price: 4999,
    disc: 40,
    stock: 30,
    sold: 340,
    rating: 4.1,
    reviews: 212,
    featured: true,
    desc: "1.8 inch AMOLED display with heart rate, SpO2 tracking and 7 day battery.",
  },
  {
    name: "Nova Power Bank 20000mAh",
    brand: "Nova",
    cat: "electronics",
    price: 1799,
    disc: 25,
    stock: 60,
    sold: 480,
    rating: 4.2,
    reviews: 301,
    desc: "20000mAh power bank with 22.5W fast charging and dual USB output.",
  },
  {
    name: "Pulse Studio Headphones",
    brand: "Pulse",
    cat: "audio",
    price: 3999,
    disc: 18,
    stock: 25,
    sold: 150,
    rating: 4.5,
    reviews: 97,
    featured: true,
    desc: "Over-ear wireless headphones with deep bass and 30 hour playback.",
  },
  {
    name: "Boom Mini Bluetooth Speaker",
    brand: "Boom",
    cat: "audio",
    price: 1999,
    disc: 30,
    stock: 45,
    sold: 260,
    rating: 4.0,
    reviews: 133,
    desc: "Portable waterproof speaker with 12 hour battery and clear stereo sound.",
  },
  {
    name: "Urban Fit Cotton T-Shirt",
    brand: "UrbanFit",
    cat: "fashion",
    price: 799,
    disc: 35,
    stock: 100,
    sold: 620,
    rating: 4.2,
    reviews: 410,
    desc: "Soft 100% cotton regular fit t-shirt for everyday wear.",
  },
  {
    name: "Denim Co Slim Fit Jeans",
    brand: "DenimCo",
    cat: "fashion",
    price: 1999,
    disc: 30,
    stock: 70,
    sold: 390,
    rating: 4.1,
    reviews: 245,
    featured: true,
    desc: "Stretch denim slim fit jeans with a comfortable mid rise waist.",
  },
  {
    name: "Trail Runner Sneakers",
    brand: "Stride",
    cat: "fashion",
    price: 3499,
    disc: 25,
    stock: 40,
    sold: 280,
    rating: 4.4,
    reviews: 176,
    desc: "Lightweight running shoes with cushioned sole and breathable mesh.",
  },
  {
    name: "Classic Leather Wallet",
    brand: "Heritage",
    cat: "fashion",
    price: 1299,
    disc: 20,
    stock: 55,
    sold: 175,
    rating: 4.3,
    reviews: 88,
    desc: "Genuine leather bi-fold wallet with 6 card slots and a coin pocket.",
  },
  {
    name: "Everyday Backpack 25L",
    brand: "Carry",
    cat: "fashion",
    price: 1599,
    disc: 28,
    stock: 50,
    sold: 330,
    rating: 4.3,
    reviews: 199,
    desc: "Water resistant 25L backpack with laptop sleeve and padded straps.",
  },
  {
    name: "Chef Choice Non-Stick Cookware Set",
    brand: "Kitchenly",
    cat: "home",
    price: 2499,
    disc: 32,
    stock: 35,
    sold: 220,
    rating: 4.2,
    reviews: 142,
    featured: true,
    desc: "3 piece non-stick set with a kadai, frying pan and tawa, induction ready.",
  },
  {
    name: "Brew Master Electric Kettle 1.5L",
    brand: "Kitchenly",
    cat: "home",
    price: 999,
    disc: 22,
    stock: 80,
    sold: 410,
    rating: 4.1,
    reviews: 265,
    desc: "1.5 litre stainless steel kettle with auto shut-off and boil-dry protection.",
  },
  {
    name: "CozyNest Cotton Double Bedsheet",
    brand: "CozyNest",
    cat: "home",
    price: 1199,
    disc: 38,
    stock: 65,
    sold: 305,
    rating: 4.4,
    reviews: 188,
    desc: "Double bedsheet in soft cotton with 2 pillow covers and a fade resistant print.",
  },
  {
    name: "LumiGlow LED Desk Lamp",
    brand: "LumiGlow",
    cat: "home",
    price: 1299,
    disc: 24,
    stock: 45,
    sold: 190,
    rating: 4.3,
    reviews: 104,
    desc: "Dimmable LED lamp with 3 colour modes, flexible neck and USB charging port.",
  },
  {
    name: "Learn JavaScript the Practical Way",
    brand: "CodePress",
    cat: "books",
    price: 599,
    disc: 15,
    stock: 90,
    sold: 270,
    rating: 4.6,
    reviews: 158,
    featured: true,
    desc: "A hands-on guide to JavaScript with small projects from basics to async code.",
  },
  {
    name: "Data Structures Made Simple",
    brand: "CodePress",
    cat: "books",
    price: 499,
    disc: 10,
    stock: 75,
    sold: 235,
    rating: 4.5,
    reviews: 121,
    desc: "Arrays, trees and graphs explained with clear diagrams and interview questions.",
  },
  {
    name: "The Focused Mind",
    brand: "Lumen Books",
    cat: "books",
    price: 399,
    disc: 20,
    stock: 85,
    sold: 160,
    rating: 4.2,
    reviews: 77,
    desc: "Simple habits and routines for deep work, better focus and less distraction.",
  },
  {
    name: "FlexPro Yoga Mat 6mm",
    brand: "FlexPro",
    cat: "sports",
    price: 899,
    disc: 33,
    stock: 70,
    sold: 295,
    rating: 4.3,
    reviews: 163,
    desc: "Anti-slip 6mm thick yoga mat with a carry strap, easy to clean.",
  },
  {
    name: "IronCore Adjustable Dumbbell Set 20kg",
    brand: "IronCore",
    cat: "sports",
    price: 3299,
    disc: 22,
    stock: 25,
    sold: 140,
    rating: 4.4,
    reviews: 92,
    featured: true,
    desc: "Adjustable dumbbell pair totalling 20kg with a secure locking collar.",
  },
  {
    name: "Swift Speed Skipping Rope",
    brand: "Swift",
    cat: "sports",
    price: 299,
    disc: 20,
    stock: 150,
    sold: 520,
    rating: 4.0,
    reviews: 310,
    desc: "Tangle-free adjustable skipping rope with ball bearings and foam grips.",
  },
  {
    name: "Sprint Pro Cricket Bat",
    brand: "Sprint",
    cat: "sports",
    price: 2199,
    disc: 18,
    stock: 18,
    sold: 85,
    rating: 4.2,
    reviews: 54,
    desc: "Kashmir willow cricket bat with a full-length cane handle for leather ball play.",
  },
];

const imageFor = (name, color) =>
  `https://placehold.co/600x600/${color}/ffffff/png?text=${encodeURIComponent(name).replace(/%20/g, "+")}`;

const seedProducts = async () => {
  await connectDB();

  const categoryDocs = {};
  for (const c of categories) {
    const slug = makeSlug(c.name);
    let doc = await Category.findOne({ slug });
    if (!doc) {
      doc = await Category.create({
        name: c.name,
        slug,
        description: c.description,
        parent: c.parentKey ? categoryDocs[c.parentKey]._id : null,
      });
      console.log(`Category created: ${c.name}`);
    }
    categoryDocs[c.key] = doc;
  }

  const colorFor = Object.fromEntries(categories.map((c) => [c.key, c.color]));
  let created = 0;
  let skipped = 0;

  for (const p of products) {
    const slug = makeSlug(p.name);
    if (await Product.exists({ slug })) {
      skipped += 1;
      continue;
    }
    await Product.create({
      name: p.name,
      slug,
      description: p.desc,
      price: p.price,
      discountPercentage: p.disc,
      category: categoryDocs[p.cat]._id,
      brand: p.brand,
      stock: p.stock,
      soldCount: p.sold,
      avgRating: p.rating,
      numReviews: p.reviews,
      isFeatured: Boolean(p.featured),
      images: [{ url: imageFor(p.name, colorFor[p.cat]) }],
    });
    created += 1;
  }

  console.log(
    `Products created: ${created}, already existed (skipped): ${skipped}`,
  );
  await mongoose.disconnect();
};

seedProducts().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
