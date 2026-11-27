import "dotenv/config";
import mongoose from "mongoose";
import User from "../models/User.js";
import Category from "../models/Category.js";
import Product from "../models/Product.js";
import Review from "../models/Review.js";
import Order from "../models/Order.js";
import Wishlist from "../models/Wishlist.js";
import { slugify } from "../utils/helpers.js";

// SAMPLE DATA ONLY. Brand/model names are for demonstration; prices are illustrative NPR values.
// Only list real brands in a live store if you are an authorised seller. Images are placeholders:
// replace them with your own product photos from the admin dashboard.

const { MONGO_URI, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
if (!MONGO_URI || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
  console.error("Set MONGO_URI, ADMIN_EMAIL and ADMIN_PASSWORD in .env before seeding.");
  process.exit(1);
}

const img = (label, n) =>
  `https://placehold.co/800x800/1a1a1a/c9a24b?text=${encodeURIComponent(label + " " + n)}`;

const categories = [
  ["Luxury Watches", "Statement pieces with refined finishing."],
  ["Men's Watches", "Classic and contemporary watches for men."],
  ["Women's Watches", "Elegant timepieces designed for women."],
  ["Smart Watches", "Connected watches with modern features."],
  ["Sports Watches", "Tough, water-resistant watches for active days."],
  ["Minimalist Watches", "Clean dials and understated design."],
];

// [name, brand, categoryName, price, discount, stock, bestSeller, featured, movement, caseSize, strap, water, glass]
const products = [
  ["Tissot PRX Powermatic 80", "Tissot", "Luxury Watches", 89000, 0, 6, true, true, "Automatic", "40 mm", "Stainless steel bracelet", "100 m", "Sapphire"],
  ["Tissot Gentleman Silicium", "Tissot", "Luxury Watches", 105000, 10, 4, false, true, "Automatic", "40 mm", "Leather", "100 m", "Sapphire"],
  ["Tissot Everytime Swissmatic", "Tissot", "Men's Watches", 62000, 5, 8, false, false, "Automatic", "40 mm", "Leather", "30 m", "Sapphire"],
  ["Seiko 5 Sports Automatic", "Seiko", "Sports Watches", 38000, 0, 12, true, true, "Automatic", "42.5 mm", "Stainless steel bracelet", "100 m", "Hardlex"],
  ["Seiko Presage Cocktail Time", "Seiko", "Luxury Watches", 72000, 8, 5, false, true, "Automatic", "40.5 mm", "Leather", "50 m", "Hardlex"],
  ["Seiko Essentials Quartz", "Seiko", "Minimalist Watches", 24000, 12, 15, false, false, "Quartz", "38 mm", "Leather", "30 m", "Hardlex"],
  ["Seiko Lady Classic", "Seiko", "Women's Watches", 27000, 0, 9, false, false, "Quartz", "30 mm", "Stainless steel bracelet", "30 m", "Hardlex"],
  ["Citizen Eco-Drive Chandler", "Citizen", "Men's Watches", 33000, 10, 10, true, false, "Eco-Drive (solar)", "41 mm", "Leather", "100 m", "Mineral"],
  ["Citizen Eco-Drive Titanium", "Citizen", "Luxury Watches", 68000, 0, 3, false, true, "Eco-Drive (solar)", "41 mm", "Titanium bracelet", "100 m", "Sapphire"],
  ["Citizen Promaster Diver", "Citizen", "Sports Watches", 46000, 15, 7, true, false, "Eco-Drive (solar)", "44 mm", "Rubber", "200 m", "Mineral"],
  ["Citizen Lady Silhouette", "Citizen", "Women's Watches", 29000, 0, 8, false, false, "Quartz", "28 mm", "Stainless steel bracelet", "50 m", "Mineral"],
  ["Citizen Minimal Slim", "Citizen", "Minimalist Watches", 21000, 5, 14, false, false, "Quartz", "37 mm", "Mesh bracelet", "50 m", "Mineral"],
  ["Casio G-Shock GA-2100", "Casio", "Sports Watches", 16500, 0, 25, true, true, "Quartz", "45 mm", "Resin", "200 m", "Mineral"],
  ["Casio Edifice Chronograph", "Casio", "Men's Watches", 19000, 10, 18, false, false, "Quartz", "44 mm", "Stainless steel bracelet", "100 m", "Mineral"],
  ["Casio Vintage Digital", "Casio", "Minimalist Watches", 6500, 0, 30, true, false, "Quartz (digital)", "36 mm", "Stainless steel bracelet", "30 m", "Resin"],
  ["Casio Sheen Women's Analog", "Casio", "Women's Watches", 14500, 8, 12, false, false, "Quartz", "34 mm", "Stainless steel bracelet", "50 m", "Mineral"],
  ["Casio Smart Outdoor WSD", "Casio", "Smart Watches", 54000, 0, 6, false, true, "Smartwatch", "50 mm", "Resin", "50 m", "Mineral"],
  ["Citizen CZ Smart", "Citizen", "Smart Watches", 79000, 10, 4, false, false, "Smartwatch", "44 mm", "Silicone", "50 m", "Sapphire"],
];

const run = async () => {
  await mongoose.connect(MONGO_URI);
  console.log("Connected. Seeding...");

  await Promise.all([Product.deleteMany(), Category.deleteMany(), Review.deleteMany(), Order.deleteMany(), Wishlist.deleteMany()]);
  const demoEmails = ["aarav@example.com", "sita@example.com", "bikash@example.com"];
  await User.deleteMany({ email: { $in: [ADMIN_EMAIL.toLowerCase(), ...demoEmails] } });

  const admin = await User.create({ name: "Store Admin", email: ADMIN_EMAIL, password: ADMIN_PASSWORD, role: "admin" });

  const cats = await Category.insertMany(
    categories.map(([name, description]) => ({ name, slug: slugify(name), description, image: img(name, "") }))
  );
  const catByName = Object.fromEntries(cats.map((c) => [c.name, c._id]));

  const created = await Product.insertMany(
    products.map(([name, brand, cat, price, discountPercent, stock, isBestSeller, isFeatured, movement, caseSize, strap, water, glass]) => ({
      name,
      slug: slugify(name),
      brand,
      category: catByName[cat],
      description: `${name} is a sample listing in the Bamboo Watch demo catalogue: a ${cat.toLowerCase().replace(" watches", "")} watch with a ${movement.toLowerCase()} movement and a ${caseSize} case.`,
      price,
      discountPercent,
      images: [img(name, "front"), img(name, "side"), img(name, "detail")],
      specs: { movement, caseSize, strap, waterResistance: water, glass, warranty: "1 year (sample)" },
      stock,
      isBestSeller,
      isFeatured,
      soldCount: isBestSeller ? 20 + Math.floor(price % 17) : Math.floor(price % 9),
    }))
  );

  // Demo customers + real order records so sample reviews follow the "ordered before reviewing" rule
  const demo = [];
  for (const [name, email] of [["Aarav Sharma", demoEmails[0]], ["Sita Gurung", demoEmails[1]], ["Bikash Thapa", demoEmails[2]]]) {
    demo.push(await User.create({ name, email, password: "DemoPass12345" }));
  }
  const sampleReviews = [
    [0, 5, "Beautiful finishing and keeps accurate time."],
    [3, 4, "Solid daily watch. The bracelet feels sturdy."],
    [12, 5, "Tough and comfortable, exactly what I wanted."],
    [7, 4, "Never needs a battery change. Good value."],
    [14, 5, "Simple, light and surprisingly stylish."],
    [9, 4, "Great for swimming and everyday wear."],
  ];
  for (let i = 0; i < sampleReviews.length; i++) {
    const [pi, rating, comment] = sampleReviews[i];
    const user = demo[i % demo.length];
    const p = created[pi];
    await Order.create({
      user: user._id,
      items: [{ product: p._id, name: p.name, image: p.images[0], price: p.finalPrice, listPrice: p.price, quantity: 1 }],
      shipping: { fullName: user.name, phone: "9800000000", email: user.email, address: "Sample Street", city: "Kathmandu" },
      subtotal: p.finalPrice,
      discount: p.price - p.finalPrice,
      shippingFee: 0,
      total: p.finalPrice,
      status: "delivered",
      paymentStatus: "paid",
    });
    await Review.create({ product: p._id, user: user._id, rating, comment });
  }

  console.log(`Seeded: ${cats.length} categories, ${created.length} products, ${demo.length} demo customers.`);
  console.log(`Admin login: ${ADMIN_EMAIL}`);
  await mongoose.disconnect();
};

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
