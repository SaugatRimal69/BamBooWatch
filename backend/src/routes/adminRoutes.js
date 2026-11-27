import { Router } from "express";
import { body, param } from "express-validator";
import {
  getStats, listOrders, updateOrder, listUsers, setUserRole, deleteUser, listAllReviews, listMessages, deleteMessage,
} from "../controllers/adminController.js";
import { protect, adminOnly } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { upload, uploadedPath } from "../middleware/upload.js";

const router = Router();
router.use(protect, adminOnly);

router.post("/upload", upload.single("image"), (req, res) => {
  if (!req.file) return res.status(400).json({ message: "No image uploaded" });
  res.status(201).json({ url: uploadedPath(req.file) });
});

router.get("/stats", getStats);
router.get("/orders", listOrders);
router.put(
  "/orders/:id",
  [
    param("id").isMongoId(),
    body("status").optional().isIn(["placed", "processing", "shipped", "delivered", "cancelled"]),
    body("paymentStatus").optional().isIn(["pending", "paid", "failed"]),
  ],
  validate,
  updateOrder
);
router.get("/users", listUsers);
router.put("/users/:id/role", [param("id").isMongoId(), body("role").isIn(["user", "admin"])], validate, setUserRole);
router.delete("/users/:id", param("id").isMongoId(), validate, deleteUser);
router.get("/reviews", listAllReviews);
router.get("/messages", listMessages);
router.delete("/messages/:id", param("id").isMongoId(), validate, deleteMessage);

export default router;
