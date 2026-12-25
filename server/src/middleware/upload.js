import multer from "multer";
import ApiError from "../utils/ApiError.js";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

const upload = multer({
  storage: multer.memoryStorage(), // file stays in RAM, nothing is saved on disk
  limits: { fileSize: 5 * 1024 * 1024, files: 5 }, // 5 MB each, 5 files at once
  fileFilter: (req, file, cb) => {
    if (ALLOWED_TYPES.includes(file.mimetype)) return cb(null, true);
    cb(new ApiError(400, "Only JPG, PNG and WEBP images are allowed"));
  },
});

// The form field must be named "images"
export const productImagesUpload = upload.array("images", 5);
