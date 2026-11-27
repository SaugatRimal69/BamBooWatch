import { Router } from "express";
import { body, param } from "express-validator";
import {
  listCategories, createCategory, updateCategory, deleteCategory,
} from "../controllers/categoryController.js";
import { protect, adminOnly } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";

const router = Router();

router.get("/", listCategories);
router.post("/", protect, adminOnly, body("name").trim().notEmpty().withMessage("Name is required"), validate, createCategory);
router.put("/:id", protect, adminOnly, param("id").isMongoId(), validate, updateCategory);
router.delete("/:id", protect, adminOnly, param("id").isMongoId(), validate, deleteCategory);

export default router;
