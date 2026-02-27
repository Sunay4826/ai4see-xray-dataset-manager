import multer from 'multer';
import path from 'node:path';
import { nanoid } from 'nanoid';

const allowedTypes = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'application/dicom'
]);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, path.resolve(process.cwd(), 'src/uploads'));
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '') || '.jpg';
    cb(null, `${Date.now()}-${nanoid(6)}${ext}`);
  }
});

function fileFilter(_req, file, cb) {
  if (allowedTypes.has(file.mimetype) || file.mimetype.startsWith('image/')) {
    cb(null, true);
    return;
  }
  cb(new Error('Unsupported file type. Please upload an image file.'));
}

export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024
  }
});
