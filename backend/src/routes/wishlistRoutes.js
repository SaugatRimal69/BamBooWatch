import { Router } from "express";
import { param } from "express-validator";
import { getWishlist, toggleWishlist } from "../controllers/wishlistController.js";
import { protect } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";

const router = Router();
router.use(protect);

router.get("/", getWishlist);
router.post("/:productId", param("productId").isMongoId(), validate, toggleWishlist);

export default router;
