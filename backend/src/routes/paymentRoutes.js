import { Router } from "express";
import { body } from "express-validator";
import { listMethods } from "../payments/index.js";
import { initiatePayment, verifyPayment } from "../controllers/paymentController.js";
import { protect } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";

const router = Router();
router.get("/methods", (_req, res) => res.json({ methods: listMethods() }));

const orderId = body("orderId").isMongoId().withMessage("Invalid order");
router.post("/:provider/initiate", protect, orderId, validate, initiatePayment);
router.post("/:provider/verify", protect, orderId, validate, verifyPayment);

export default router;
