import User from "../models/User.js";
import Product from "../models/Product.js";
import Order from "../models/Order.js";
import Review from "../models/Review.js";
import Wishlist from "../models/Wishlist.js";
import Message from "../models/Message.js";
import Subscriber from "../models/Subscriber.js";
import { httpError } from "../utils/helpers.js";
import { restockOrder } from "./orderController.js";

export const getStats = async (_req, res, next) => {
  try {
    const [users, products, orders, byStatus, sales, paid, recentOrders, lowStock, subscribers] = await Promise.all([
      User.countDocuments(),
      Product.countDocuments(),
      Order.countDocuments(),
      Order.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
      Order.aggregate([{ $match: { status: { $ne: "cancelled" } } }, { $group: { _id: null, total: { $sum: "$total" } } }]),
      Order.aggregate([{ $match: { paymentStatus: "paid" } }, { $group: { _id: null, total: { $sum: "$total" } } }]),
      Order.find().sort("-createdAt").limit(5).populate("user", "name email"),
      Product.find({ stock: { $lte: 3 } }).select("name brand stock").sort("stock").limit(10),
      Subscriber.countDocuments(),
    ]);
    res.json({
      users,
      subscribers,
      products,
      orders,
      ordersByStatus: Object.fromEntries(byStatus.map((s) => [s._id, s.count])),
      totalSales: sales[0]?.total || 0, // all non-cancelled orders
      collectedRevenue: paid[0]?.total || 0, // only orders marked paid
      recentOrders,
      lowStock,
    });
  } catch (err) {
    next(err);
  }
};

export const listOrders = async (req, res, next) => {
  try {
    const filter = req.query.status ? { status: req.query.status } : {};
    res.json({ orders: await Order.find(filter).sort("-createdAt").populate("user", "name email") });
  } catch (err) {
    next(err);
  }
};

export const updateOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) throw httpError(404, "Order not found");
    const { status, paymentStatus } = req.body;

    if (status && status !== order.status) {
      if (order.status === "cancelled") throw httpError(400, "A cancelled order cannot be reopened");
      if (status === "cancelled") await restockOrder(order);
      order.status = status;
    }
    if (paymentStatus) order.paymentStatus = paymentStatus;
    await order.save();
    res.json({ order });
  } catch (err) {
    next(err);
  }
};

export const listUsers = async (_req, res, next) => {
  try {
    res.json({ users: await User.find().sort("-createdAt") });
  } catch (err) {
    next(err);
  }
};

export const setUserRole = async (req, res, next) => {
  try {
    if (req.params.id === req.user._id.toString()) throw httpError(400, "You cannot change your own role");
    const user = await User.findByIdAndUpdate(req.params.id, { role: req.body.role }, { new: true });
    if (!user) throw httpError(404, "User not found");
    res.json({ user });
  } catch (err) {
    next(err);
  }
};

export const deleteUser = async (req, res, next) => {
  try {
    if (req.params.id === req.user._id.toString()) throw httpError(400, "You cannot delete your own account");
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) throw httpError(404, "User not found");
    await Wishlist.deleteOne({ user: user._id });
    res.json({ message: "User deleted" });
  } catch (err) {
    next(err);
  }
};

export const listAllReviews = async (_req, res, next) => {
  try {
    res.json({
      reviews: await Review.find().sort("-createdAt").populate("user", "name email").populate("product", "name slug"),
    });
  } catch (err) {
    next(err);
  }
};

export const listMessages = async (_req, res, next) => {
  try {
    res.json({ messages: await Message.find().sort("-createdAt").limit(200) });
  } catch (err) {
    next(err);
  }
};

export const deleteMessage = async (req, res, next) => {
  try {
    const m = await Message.findByIdAndDelete(req.params.id);
    if (!m) throw httpError(404, "Message not found");
    res.json({ message: "Message deleted" });
  } catch (err) {
    next(err);
  }
};
