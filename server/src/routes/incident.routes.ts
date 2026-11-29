import { Router, Request, Response, NextFunction } from 'express';
import multer from 'multer';
import { z } from 'zod';
import { authMiddleware, requireAuth } from '../middleware/auth.middleware';
import { prisma } from '../utils/prisma';
import {
  upload,
  uploadImageBuffer,
  UnsupportedMediaTypeError,
} from '../utils/upload';

const router = Router();

const createIncidentSchema = z.object({
  title: z.string().trim().min(1, 'Title is required'),
  description: z.string().trim().min(1, 'Description is required'),
  projectId: z.string().trim().min(1, 'Project is required'),
  severity: z.enum(['low', 'medium', 'high', 'critical']).default('medium'),
});

function handleImageUpload(req: Request, res: Response, next: NextFunction) {
  upload.single('image')(req, res, (err: unknown) => {
    if (!err) return next();

    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(413).json({
          success: false,
          message: 'Image must be 5 MB or smaller',
        });
      }
      return res.status(400).json({
        success: false,
        message: err.message,
      });
    }

    if (err instanceof UnsupportedMediaTypeError) {
      return res.status(415).json({
        success: false,
        message: err.message,
      });
    }

    return res.status(400).json({
      success: false,
      message: (err as Error)?.message || 'Invalid file upload',
    });
  });
}

router.use(authMiddleware);

router.get('/', requireAuth, async (req, res) => {
  const authReq = req as any;
  const incidents = await prisma.incident.findMany({
    where: { userId: authReq.userId },
    orderBy: { createdAt: 'desc' },
    include: { attachments: true },
  });
  res.json({ success: true, incidents });
});

router.post('/', requireAuth, handleImageUpload, async (req, res) => {
  const authReq = req as any;
  const parsed = createIncidentSchema.safeParse(req.body);
  if (!parsed.success) {
    const message = parsed.error.errors.map((e) => e.message).join(', ');
    return res.status(400).json({ success: false, message });
  }

  const { title, description, projectId, severity } = parsed.data;

  const project = await prisma.project.findFirst({
    where: { id: projectId, userId: authReq.userId },
  });
  if (!project) {
    return res.status(404).json({ success: false, message: 'Project not found' });
  }

  let imageUrl: string | null = null;
  if (req.file) {
    try {
      imageUrl = await uploadImageBuffer(
        req.file.buffer,
        req.file.mimetype,
        req.file.originalname
      );
    } catch {
      return res.status(502).json({
        success: false,
        message: 'Image upload failed, please retry',
      });
    }
  }

  const incident = await prisma.incident.create({
    data: {
      title,
      description,
      projectId,
      severity,
      status: 'open',
      imageUrl,
      userId: authReq.userId,
      ...(imageUrl
        ? {
            attachments: {
              create: { url: imageUrl },
            },
          }
        : {}),
    },
    include: { attachments: true },
  });

  return res.status(201).json({
    ...incident,
    success: true,
    id: incident.id,
    incidentId: incident.id,
    imageUrl: incident.imageUrl,
    url: incident.imageUrl,
  });
});

router.get('/:id', requireAuth, async (req, res) => {
  const authReq = req as any;
  const { id } = req.params;
  const incident = await prisma.incident.findFirst({
    where: { id, userId: authReq.userId },
    include: { attachments: true },
  });
  if (!incident) {
    return res.status(404).json({ success: false, message: 'Incident not found' });
  }
  res.json({ success: true, incident });
});

export default router;
