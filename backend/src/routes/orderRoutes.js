import { Router } from "express";
import { body, param } from "express-validator";
import { createOrder, myOrders, getOrder, cancelMyOrder } from "../controllers/orderController.js";
import { protect } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";

const router = Router();
router.use(protect);

router.post(
  "/",
  [
    body("items").isArray({ min: 1, max: 20 }).withMessage("Order must contain 1-20 items"),
    body("items.*.product").isMongoId().withMessage("Invalid product"),
    body("items.*.quantity").isInt({ min: 1, max: 10 }).withMessage("Quantity must be 1-10"),
    body("shipping.fullName").trim().notEmpty().withMessage("Full name is required"),
    body("shipping.phone")
      .matches(/^(\+977)?9[78]\d{8}$/)
      .withMessage("Enter a valid Nepali mobile number"),
    body("shipping.email").isEmail().withMessage("Valid email required"),
    body("shipping.address").trim().notEmpty().withMessage("Address is required"),
    body("shipping.city").trim().notEmpty().withMessage("City is required"),
  ],
  validate,
  createOrder
);

router.get("/mine", myOrders);
router.get("/:id", param("id").isMongoId(), validate, getOrder);
router.put("/:id/cancel", param("id").isMongoId(), validate, cancelMyOrder);

export default router;
