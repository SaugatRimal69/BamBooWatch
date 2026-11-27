import Category from "../models/Category.js";
import Product from "../models/Product.js";
import { httpError, slugify, pick } from "../utils/helpers.js";

export const listCategories = async (_req, res, next) => {
  try {
    res.json({ categories: await Category.find().sort("name") });
  } catch (err) {
    next(err);
  }
};

export const createCategory = async (req, res, next) => {
  try {
    const data = pick(req.body, ["name", "description", "image"]);
    data.slug = slugify(data.name);
    res.status(201).json({ category: await Category.create(data) });
  } catch (err) {
    next(err);
  }
};

export const updateCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) throw httpError(404, "Category not found");
    const data = pick(req.body, ["name", "description", "image"]);
    if (data.name) data.slug = slugify(data.name);
    category.set(data);
    await category.save();
    res.json({ category });
  } catch (err) {
    next(err);
  }
};

export const deleteCategory = async (req, res, next) => {
  try {
    if (await Product.exists({ category: req.params.id })) {
      throw httpError(409, "Cannot delete a category that still has products");
    }
    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) throw httpError(404, "Category not found");
    res.json({ message: "Category deleted" });
  } catch (err) {
    next(err);
  }
};
