import { Router } from "express";
import { body, param } from "express-validator";
import {
  listProducts, getBrands, getProduct, createProduct, updateProduct, deleteProduct,
} from "../controllers/productController.js";
import { listReviews, createReview } from "../controllers/reviewController.js";
import { protect, adminOnly } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";

const router = Router();

const productBody = (required) => {
  const opt = (chain) => (required ? chain : chain.optional());
  return [
    opt(body("name").trim().notEmpty().withMessage("Name is required")),
    opt(body("brand").trim().notEmpty().withMessage("Brand is required")),
    opt(body("category").isMongoId().withMessage("Valid category required")),
    opt(body("description").trim().notEmpty().withMessage("Description is required")),
    opt(body("price").isFloat({ min: 0 }).withMessage("Price must be 0 or more")),
    body("discountPercent").optional().isFloat({ min: 0, max: 90 }).withMessage("Discount must be 0-90"),
    opt(body("stock").isInt({ min: 0 }).withMessage("Stock must be a whole number, 0 or more")),
    body("images").optional().isArray({ max: 8 }).withMessage("Images must be a list of up to 8 URLs"),
    body("images.*")
      .optional()
      .custom((v) => typeof v === "string" && /^(https?:\/\/|\/uploads\/)/.test(v))
      .withMessage("Each image must be an http(s) URL or an uploaded image"),
  ];
};

router.get("/", listProducts);
router.get("/brands", getBrands);
router.post("/", protect, adminOnly, productBody(true), validate, createProduct);
router.put("/:id", protect, adminOnly, param("id").isMongoId(), productBody(false), validate, updateProduct);
router.delete("/:id", protect, adminOnly, param("id").isMongoId(), validate, deleteProduct);

router.get("/:productId/reviews", param("productId").isMongoId(), validate, listReviews);
router.post(
  "/:productId/reviews",
  protect,
  [
    param("productId").isMongoId(),
    body("rating").isInt({ min: 1, max: 5 }).withMessage("Rating must be 1-5"),
    body("comment").trim().isLength({ min: 3, max: 1000 }).withMessage("Comment must be 3-1000 characters"),
  ],
  validate,
  createReview
);

router.get("/:idOrSlug", getProduct);

export default router;
