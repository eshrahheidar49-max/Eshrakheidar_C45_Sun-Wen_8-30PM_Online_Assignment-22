import multer from "multer";

// تخزين في الرام مؤقتًا، مش على الديسك
const storage = multer.memoryStorage();

// فلتر يقبل صور بس
const fileFilter = (req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  if (file.mimetype.startsWith("image/")) cb(null, true);
  else cb(new Error("الملف لازم يكون صورة"));
};

export const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // حد أقصى 5MB
});