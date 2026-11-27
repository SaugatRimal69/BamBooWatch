import Review from "../models/Review.js";
import Product from "../models/Product.js";
import Order from "../models/Order.js";
import { httpError } from "../utils/helpers.js";

export const listReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ product: req.params.productId })
      .populate("user", "name")
      .sort("-createdAt");
    res.json({ reviews });
  } catch (err) {
    next(err);
  }
};

export const createReview = async (req, res, next) => {
  try {
    const { productId } = req.params;
    if (!(await Product.exists({ _id: productId }))) throw httpError(404, "Product not found");

    // Only verified buyers can review: the order must have been delivered
    const purchased = await Order.exists({
      user: req.user._id,
      "items.product": productId,
      status: "delivered",
    });
    if (!purchased) throw httpError(403, "You can review a watch once your order for it has been delivered");

    const review = await Review.create({
      product: productId,
      user: req.user._id,
      rating: req.body.rating,
      comment: req.body.comment,
    });
    await Review.recalculate(productId); // make sure the new rating is saved before the client refetches
    res.status(201).json({ review });
  } catch (err) {
    next(err);
  }
};

export const deleteReview = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) throw httpError(404, "Review not found");
    if (review.user.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      throw httpError(403, "Not allowed to delete this review");
    }
    await Review.findOneAndDelete({ _id: review._id });
    await Review.recalculate(review.product);
    res.json({ message: "Review deleted" });
  } catch (err) {
    next(err);
  }
};

export const latestReviews = async (req, res, next) => {
  try {
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 3, 1), 10);
    const reviews = await Review.find()
      .sort("-createdAt")
      .limit(limit)
      .populate("user", "name")
      .populate("product", "name slug");
    res.json({ reviews });
  } catch (err) {
    next(err);
  }
};
