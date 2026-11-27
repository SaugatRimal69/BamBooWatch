import multer from "multer";
import crypto from "crypto";
import path from "path";
import { UPLOAD_DIR } from "../config/uploads.js";
import { httpError } from "../utils/helpers.js";

// Only these types are accepted. The saved file name and extension are generated here,
// never taken from the uploaded file name.
const EXT = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp" };

export const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOAD_DIR,
    filename: (_req, file, cb) => cb(null, crypto.randomUUID() + EXT[file.mimetype]),
  }),
  limits: { fileSize: 3 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) =>
    EXT[file.mimetype] ? cb(null, true) : cb(httpError(400, "Only JPG, PNG or WebP images are allowed")),
});

export const uploadedPath = (file) => path.posix.join("/uploads", file.filename);
