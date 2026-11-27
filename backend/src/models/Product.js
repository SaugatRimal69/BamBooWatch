import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    brand: { type: String, required: true, trim: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true },
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 0 }, // NPR
    discountPercent: { type: Number, default: 0, min: 0, max: 90 },
    images: { type: [String], default: [] },
    specs: {
      movement: String,
      caseSize: String,
      strap: String,
      waterResistance: String,
      glass: String,
      warranty: String,
    },
    stock: { type: Number, required: true, min: 0, default: 0 },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    numReviews: { type: Number, default: 0 },
    soldCount: { type: Number, default: 0 },
    isFeatured: { type: Boolean, default: false },
    isBestSeller: { type: Boolean, default: false },
  },
  { timestamps: true }
);

productSchema.index({ name: "text", brand: "text" });

productSchema.virtual("finalPrice").get(function () {
  return Math.round(this.price * (1 - this.discountPercent / 100));
});
productSchema.set("toJSON", { virtuals: true });

export default mongoose.model("Product", productSchema);
