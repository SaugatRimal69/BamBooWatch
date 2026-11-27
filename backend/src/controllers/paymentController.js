import Order from "../models/Order.js";
import { getProvider } from "../payments/index.js";
import { restockOrder } from "./orderController.js";
import { httpError } from "../utils/helpers.js";

const loadOrder = async (req) => {
  const order = await Order.findById(req.body.orderId);
  const provider = getProvider(String(req.params.provider).toUpperCase());
  if (!order || !provider || !provider.initiate) throw httpError(404, "Order or payment method not found");
  if (order.user.toString() !== req.user._id.toString() && req.user.role !== "admin") {
    throw httpError(404, "Order or payment method not found");
  }
  if (order.paymentMethod !== provider.id) throw httpError(400, "Payment method does not match this order");
  return { order, provider };
};

// POST /api/payments/:provider/initiate  { orderId }
export const initiatePayment = async (req, res, next) => {
  try {
    const { order, provider } = await loadOrder(req);
    if (order.paymentStatus !== "pending" || order.status !== "placed") {
      throw httpError(400, "This order can no longer be paid");
    }

    const client = process.env.CLIENT_URL;
    const attemptId = `${order._id}-${Date.now()}`;
    const result = await provider.initiate(order, {
      attemptId,
      returnUrl: `${client}/payment/${provider.id.toLowerCase()}/${order._id}`,
      websiteUrl: client,
    });

    order.payment = { attemptId, reference: result.reference };
    await order.save();

    const { reference, ...forClient } = result;
    res.json(forClient);
  } catch (err) {
    next(err);
  }
};

// POST /api/payments/:provider/verify  { orderId, query }
// Safe to call repeatedly (page refresh): state changes use atomic, conditional updates.
export const verifyPayment = async (req, res, next) => {
  try {
    const { order, provider } = await loadOrder(req);
    if (order.paymentStatus !== "pending") return res.json({ order }); // already settled

    const result = await provider.verify(order, req.body.query || {});

    if (result.status === "paid") {
      const updated = await Order.findOneAndUpdate(
        { _id: order._id, paymentStatus: "pending" },
        { paymentStatus: "paid", "payment.transactionId": result.transactionId, "payment.paidAt": new Date() },
        { new: true }
      );
      return res.json({ order: updated || (await Order.findById(order._id)) });
    }

    if (result.status === "failed") {
      // Only the request that wins this update restocks, so stock is never returned twice.
      const cancelled = await Order.findOneAndUpdate(
        { _id: order._id, paymentStatus: "pending", status: "placed" },
        { paymentStatus: "failed", status: "cancelled" },
        { new: true }
      );
      if (cancelled) await restockOrder(cancelled);
      return res.json({ order: cancelled || (await Order.findById(order._id)) });
    }

    res.json({ order }); // still pending
  } catch (err) {
    next(err);
  }
};
