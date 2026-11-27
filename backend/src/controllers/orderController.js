import Order from "../models/Order.js";
import Product from "../models/Product.js";
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE } from "../config/constants.js";
import { httpError } from "../utils/helpers.js";
import { getProvider } from "../payments/index.js";

export const restockOrder = async (order) => {
  for (const item of order.items) {
    await Product.updateOne({ _id: item.product }, { $inc: { stock: item.quantity, soldCount: -item.quantity } });
  }
};

export const createOrder = async (req, res, next) => {
  const reserved = [];
  try {
    const { items, shipping, paymentMethod = "COD" } = req.body;
    const provider = getProvider(paymentMethod);
    if (!provider) throw httpError(400, "Unsupported payment method");

    // Merge duplicate lines
    const qtyById = new Map();
    for (const i of items) qtyById.set(i.product, (qtyById.get(i.product) || 0) + Number(i.quantity));

    const products = await Product.find({ _id: { $in: [...qtyById.keys()] } });
    if (products.length !== qtyById.size) throw httpError(400, "One or more products no longer exist");

    // Prices always come from the database, never from the client
    const lines = products.map((p) => ({
      product: p._id,
      name: p.name,
      image: p.images[0],
      price: p.finalPrice,
      listPrice: p.price,
      quantity: qtyById.get(p._id.toString()),
    }));

    // Reserve stock atomically; roll back if any line fails
    for (const line of lines) {
      const r = await Product.updateOne(
        { _id: line.product, stock: { $gte: line.quantity } },
        { $inc: { stock: -line.quantity, soldCount: line.quantity } }
      );
      if (r.modifiedCount === 0) throw httpError(409, `Not enough stock for "${line.name}"`);
      reserved.push(line);
    }

    const subtotal = lines.reduce((s, l) => s + l.price * l.quantity, 0);
    const discount = lines.reduce((s, l) => s + (l.listPrice - l.price) * l.quantity, 0);
    const shippingFee = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;

    const order = await Order.create({
      user: req.user._id,
      items: lines,
      shipping: {
        fullName: String(shipping.fullName).trim(),
        phone: String(shipping.phone).trim(),
        email: String(shipping.email).trim(),
        address: String(shipping.address).trim(),
        city: String(shipping.city).trim(),
        district: shipping.district ? String(shipping.district).trim() : undefined,
      },
      paymentMethod: provider.id,
      paymentStatus: provider.initialStatus, // COD stays "pending" until cash is collected
      subtotal,
      discount,
      shippingFee,
      total: subtotal + shippingFee,
    });

    res.status(201).json({ order });
  } catch (err) {
    for (const line of reserved) {
      await Product.updateOne({ _id: line.product }, { $inc: { stock: line.quantity, soldCount: -line.quantity } });
    }
    next(err);
  }
};

export const myOrders = async (req, res, next) => {
  try {
    res.json({ orders: await Order.find({ user: req.user._id }).sort("-createdAt") });
  } catch (err) {
    next(err);
  }
};

export const getOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate("user", "name email");
    if (!order) throw httpError(404, "Order not found");
    const ownerId = order.user._id.toString();
    if (ownerId !== req.user._id.toString() && req.user.role !== "admin") {
      throw httpError(403, "Not allowed to view this order");
    }
    res.json({ order });
  } catch (err) {
    next(err);
  }
};

export const cancelMyOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order || order.user.toString() !== req.user._id.toString()) throw httpError(404, "Order not found");
    if (order.status !== "placed") throw httpError(400, "Only newly placed orders can be cancelled");
    order.status = "cancelled";
    await order.save();
    await restockOrder(order);
    res.json({ order });
  } catch (err) {
    next(err);
  }
};
