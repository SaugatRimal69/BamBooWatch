import { Router } from "express";
import { body } from "express-validator";
import { subscribe } from "../controllers/newsletterController.js";
import { validate } from "../middleware/validate.js";

const router = Router();
router.post("/", body("email").isEmail().withMessage("Enter a valid email address").normalizeEmail(), validate, subscribe);

export default router;
