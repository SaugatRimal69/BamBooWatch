import mongoose from "mongoose";
import Product from "../models/Product.js";
import Category from "../models/Category.js";
import Review from "../models/Review.js";
import Wishlist from "../models/Wishlist.js";
import { httpError, uniqueProductSlug, escapeRegex, pick } from "../utils/helpers.js";

const SORTS = {
  price_asc: { price: 1 },
  price_desc: { price: -1 },
  newest: { createdAt: -1 },
  popular: { soldCount: -1, numReviews: -1 },
};

const str = (v) => (typeof v === "string" ? v : "");

export const listProducts = async (req, res, next) => {
  try {
    // Query values are forced to plain strings so crafted inputs (e.g. category[$ne]=x) are ignored
    const q = str(req.query.q);
    const category = str(req.query.category);
    const brand = str(req.query.brand);
    const minPrice = str(req.query.minPrice);
    const maxPrice = str(req.query.maxPrice);
    const rating = str(req.query.rating);
    const sort = str(req.query.sort) || "newest";
    const { featured, bestSeller } = req.query;
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 12, 1), 48);

    const filter = {};
    if (q) {
      const rx = new RegExp(escapeRegex(q.trim()), "i");
      filter.$or = [{ name: rx }, { brand: rx }];
    }
    if (category) {
      const cat = await Category.findOne({ slug: category });
      filter.category = cat ? cat._id : null;
    }
    if (brand) filter.brand = { $in: brand.split(",") };
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }
    if (rating) filter.rating = { $gte: Number(rating) };
    if (featured === "true") filter.isFeatured = true;
    if (bestSeller === "true") filter.isBestSeller = true;

    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate("category", "name slug")
        .sort(Object.hasOwn(SORTS, sort) ? SORTS[sort] : SORTS.newest)
        .skip((page - 1) * limit)
        .limit(limit),
      Product.countDocuments(filter),
    ]);

    res.json({ products, page, pages: Math.ceil(total / limit), total });
  } catch (err) {
    next(err);
  }
};

export const getBrands = async (_req, res, next) => {
  try {
    res.json({ brands: (await Product.distinct("brand")).sort() });
  } catch (err) {
    next(err);
  }
};

export const getProduct = async (req, res, next) => {
  try {
    const { idOrSlug } = req.params;
    const query = mongoose.isValidObjectId(idOrSlug) ? { _id: idOrSlug } : { slug: idOrSlug };
    const product = await Product.findOne(query).populate("category", "name slug");
    if (!product) throw httpError(404, "Product not found");

    const related = await Product.find({ category: product.category._id, _id: { $ne: product._id } })
      .populate("category", "name slug")
      .limit(4);

    res.json({ product, related });
  } catch (err) {
    next(err);
  }
};

const FIELDS = [
  "name", "brand", "category", "description", "price", "discountPercent",
  "images", "specs", "stock", "isFeatured", "isBestSeller",
];

export const createProduct = async (req, res, next) => {
  try {
    if (!(await Category.exists({ _id: req.body.category }))) throw httpError(400, "Category does not exist");
    const data = pick(req.body, FIELDS);
    data.slug = await uniqueProductSlug(data.name);
    const product = await Product.create(data);
    res.status(201).json({ product });
  } catch (err) {
    next(err);
  }
};

export const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) throw httpError(404, "Product not found");
    const data = pick(req.body, FIELDS);
    if (data.category && !(await Category.exists({ _id: data.category }))) {
      throw httpError(400, "Category does not exist");
    }
    if (data.name && data.name !== product.name) data.slug = await uniqueProductSlug(data.name, product._id);
    product.set(data);
    await product.save();
    res.json({ product });
  } catch (err) {
    next(err);
  }
};

export const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) throw httpError(404, "Product not found");
    await Review.deleteMany({ product: product._id });
    await Wishlist.updateMany({}, { $pull: { products: product._id } });
    res.json({ message: "Product deleted" });
  } catch (err) {
    next(err);
  }
};
