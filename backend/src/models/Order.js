import mongoose from "mongoose";

const orderItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    name: String,
    image: String,
    price: Number, // unit price paid in NPR (after discount), captured server-side
    listPrice: Number, // original unit price before discount
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    items: { type: [orderItemSchema], validate: (v) => v.length > 0 },
    shipping: {
      fullName: { type: String, required: true },
      phone: { type: String, required: true },
      email: { type: String, required: true },
      address: { type: String, required: true },
      city: { type: String, required: true },
      district: { type: String },
    },
    paymentMethod: { type: String, enum: ["COD", "KHALTI", "ESEWA"], default: "COD" },
    paymentStatus: { type: String, enum: ["pending", "paid", "failed"], default: "pending" },
    payment: {
      attemptId: String, // unique id sent to the gateway for the current attempt
      reference: String, // Khalti pidx / eSewa transaction_uuid
      transactionId: String, // gateway receipt id, set once paid
      paidAt: Date,
    },
    status: {
      type: String,
      enum: ["placed", "processing", "shipped", "delivered", "cancelled"],
      default: "placed",
    },
    subtotal: Number, // sum of discounted prices
    discount: Number, // total saved vs list prices
    shippingFee: Number,
    total: Number,
  },
  { timestamps: true }
);

export default mongoose.model("Order", orderSchema);
