import { Router } from "express";
import { body } from "express-validator";
import { createMessage } from "../controllers/contactController.js";
import { validate } from "../middleware/validate.js";

const router = Router();
router.post(
  "/",
  [
    body("name").trim().isLength({ min: 1, max: 80 }).withMessage("Name is required (max 80 characters)"),
    body("email").isEmail().withMessage("Enter a valid email address").normalizeEmail(),
    body("message").trim().isLength({ min: 10, max: 2000 }).withMessage("Message must be 10-2000 characters"),
  ],
  validate,
  createMessage
);

export default router;
