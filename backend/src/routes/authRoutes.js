import { Router } from "express";
import rateLimit from "express-rate-limit";
import { body } from "express-validator";
import { register, login, getMe, updateMe } from "../controllers/authController.js";
import { protect } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";

const router = Router();

// Brute-force protection on login/register only (not on /me, which runs on every page load)
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 30, message: { message: "Too many attempts. Try again later." } });

router.post(
  "/register",
  authLimiter,
  [
    body("name").trim().notEmpty().withMessage("Name is required"),
    body("email").isEmail().withMessage("Valid email required").normalizeEmail(),
    body("password").isLength({ min: 8 }).withMessage("Password must be at least 8 characters"),
    body("phone").optional().isMobilePhone().withMessage("Invalid phone number"),
  ],
  validate,
  register
);

router.post(
  "/login",
  authLimiter,
  [
    body("email").isEmail().withMessage("Valid email required").normalizeEmail(),
    body("password").notEmpty().withMessage("Password is required"),
  ],
  validate,
  login
);

router.get("/me", protect, getMe);
router.put(
  "/me",
  protect,
  [
    body("name").optional().trim().isLength({ min: 1, max: 80 }).withMessage("Name must be 1-80 characters"),
    body("phone").optional({ values: "falsy" }).trim().isLength({ max: 20 }).withMessage("Phone number is too long"),
    body("address.street").optional().isString().isLength({ max: 200 }),
    body("address.city").optional().isString().isLength({ max: 80 }),
    body("address.district").optional().isString().isLength({ max: 80 }),
  ],
  validate,
  updateMe
);

export default router;
