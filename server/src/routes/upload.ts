import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { Router } from 'express';
import multer from 'multer';
import { env, isImgbbConfigured } from '../config/env.js';
import { requireJwtAuth } from '../middleware/jwtAuth.js';

export const uploadRouter = Router();

const ALLOWED_MIME_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
};

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME_TYPES[file.mimetype]) {
      cb(new Error('Only JPEG, PNG, WebP, and GIF images are allowed.'));
      return;
    }
    cb(null, true);
  },
});

uploadRouter.post('/cover', requireJwtAuth, upload.single('image'), async (req, res, next) => {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'Please select an image file to upload.' });
      return;
    }

    const ext = ALLOWED_MIME_TYPES[req.file.mimetype];
    if (!ext) {
      res.status(400).json({ error: 'Unsupported image format.' });
      return;
    }

    if (isImgbbConfigured) {
      const base64Image = req.file.buffer.toString('base64');
      const formData = new FormData();
      formData.append('image', base64Image);
      formData.append('name', `booknook_${crypto.randomUUID()}`);

      const imgbbRes = await fetch(
        `https://api.imgbb.com/1/upload?key=${encodeURIComponent(env.IMGBB_API_KEY)}`,
        {
          method: 'POST',
          body: formData,
        }
      );

      const imgbbJson = (await imgbbRes.json()) as {
        success?: boolean;
        data?: { display_url?: string; url?: string; delete_url?: string };
        error?: { message?: string };
      };

      if (!imgbbRes.ok || !imgbbJson.success || !imgbbJson.data?.url) {
        res.status(502).json({
          error: imgbbJson.error?.message || 'ImgBB upload failed. Please try again.',
        });
        return;
      }

      res.status(201).json({
        url: imgbbJson.data.display_url || imgbbJson.data.url,
        provider: 'imgbb',
      });
      return;
    }

    // Graceful preview fallback when IMGBB_API_KEY is not yet configured in environment secrets
    const uploadsDir = path.resolve(process.cwd(), 'client', 'public', 'uploads');
    await fs.mkdir(uploadsDir, { recursive: true });
    const safeFilename = `${crypto.randomUUID()}.${ext}`;
    const targetPath = path.resolve(uploadsDir, safeFilename);
    if (!targetPath.startsWith(uploadsDir + path.sep)) {
      res.status(400).json({ error: 'Invalid upload path.' });
      return;
    }

    await fs.writeFile(targetPath, req.file.buffer);

    res.status(201).json({
      url: `/uploads/${safeFilename}`,
      provider: 'local-preview',
      notice: 'IMGBB_API_KEY is not configured; saved locally for preview.',
    });
  } catch (err) {
    next(err);
  }
});
