import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/heic',
]);

const MIME_EXT_MAP: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/heic': 'heic',
};

export class UnsupportedMediaTypeError extends Error {
  status = 415;
  constructor(message: string) {
    super(message);
    this.name = 'UnsupportedMediaTypeError';
  }
}

export const UPLOADS_DIR = path.resolve(__dirname, '../../uploads');

export const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      return cb(
        new UnsupportedMediaTypeError(
          `Unsupported file type "${file.mimetype}". Only JPEG, PNG, WebP, and HEIC images are allowed.`
        )
      );
    }
    cb(null, true);
  },
});

export async function uploadImageBuffer(
  buffer: Buffer,
  mimetype: string,
  originalName?: string
): Promise<string> {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (cloudName && apiKey && apiSecret) {
    cloudinary.config({
      cloud_name: cloudName,
      api_key: apiKey,
      api_secret: apiSecret,
    });

    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: 'deploai/incidents',
          resource_type: 'image',
        },
        (error, result) => {
          if (error || !result?.secure_url) {
            return reject(error || new Error('Cloudinary upload returned no URL'));
          }
          resolve(result.secure_url);
        }
      );
      stream.end(buffer);
    });
  }

  // Local development fallback
  await fs.promises.mkdir(UPLOADS_DIR, { recursive: true });
  const extFromMime = MIME_EXT_MAP[mimetype];
  const extFromName = originalName ? path.extname(originalName).replace('.', '') : '';
  const ext = extFromMime || extFromName || 'jpg';
  const random = crypto.randomBytes(6).toString('hex');
  const filename = `${Date.now()}-${random}.${ext}`;
  const filePath = path.join(UPLOADS_DIR, filename);

  await fs.promises.writeFile(filePath, buffer);

  const port = process.env.PORT || '5000';
  const baseUrl = (process.env.PUBLIC_BASE_URL || `http://localhost:${port}`).replace(/\/$/, '');
  return `${baseUrl}/uploads/${filename}`;
}
