// import fs from "fs";
// import { fileURLToPath } from "url";

// // backend/uploads (created automatically)
// export const UPLOAD_DIR = fileURLToPath(new URL("../../uploads", import.meta.url));
// fs.mkdirSync(UPLOAD_DIR, { recursive: true });


import fs from "fs";
import os from "os";
import path from "path";

export const UPLOAD_DIR =
  process.env.NODE_ENV === "production"
    ? path.join(os.tmpdir(), "bamboowatch-uploads")
    : path.resolve("uploads");

fs.mkdirSync(UPLOAD_DIR, { recursive: true });
