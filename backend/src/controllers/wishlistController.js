import Wishlist from "../models/Wishlist.js";
import Product from "../models/Product.js";
import { httpError } from "../utils/helpers.js";

export const getWishlist = async (req, res, next) => {
  try {
    const wl = await Wishlist.findOne({ user: req.user._id }).populate({
      path: "products",
      populate: { path: "category", select: "name slug" },
    });
    res.json({ products: wl ? wl.products : [] });
  } catch (err) {
    next(err);
  }
};

export const toggleWishlist = async (req, res, next) => {
  try {
    const { productId } = req.params;
    if (!(await Product.exists({ _id: productId }))) throw httpError(404, "Product not found");

    const wl = (await Wishlist.findOne({ user: req.user._id })) || new Wishlist({ user: req.user._id, products: [] });
    const idx = wl.products.findIndex((p) => p.toString() === productId);
    let added;
    if (idx >= 0) {
      wl.products.splice(idx, 1);
      added = false;
    } else {
      wl.products.push(productId);
      added = true;
    }
    await wl.save();
    res.json({ added, productIds: wl.products });
  } catch (err) {
    next(err);
  }
};
