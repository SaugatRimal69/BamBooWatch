import { Router } from "express";
import { param } from "express-validator";
import { deleteReview, latestReviews } from "../controllers/reviewController.js";
import { protect } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";

const router = Router();
router.get("/latest", latestReviews);
router.delete("/:id", protect, param("id").isMongoId(), validate, deleteReview);

export default router;
