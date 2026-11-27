import fs from "fs";
import { fileURLToPath } from "url";

// backend/uploads (created automatically)
export const UPLOAD_DIR = fileURLToPath(new URL("../../uploads", import.meta.url));
fs.mkdirSync(UPLOAD_DIR, { recursive: true });
