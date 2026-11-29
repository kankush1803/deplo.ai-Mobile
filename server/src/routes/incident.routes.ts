import { Router, Request } from 'express';
import { authMiddleware, requireAuth } from '../middleware/auth.middleware';
import { prisma } from '../utils/prisma';

const router = Router();

function parseMultipartFields(req: Request): Promise<Record<string, string>> {
  return new Promise((resolve) => {
    const contentType = req.headers['content-type'] || '';
    const boundaryMatch = contentType.match(/boundary=(?:"([^"]+)"|([^;\s]+))/i);
    if (!boundaryMatch) {
      return resolve({});
    }
    const boundary = boundaryMatch[1] || boundaryMatch[2];
    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer) => chunks.push(chunk));
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('latin1');
      const parts = raw.split(`--${boundary}`);
      const fields: Record<string, string> = {};
      for (const part of parts) {
        const headerEnd = part.indexOf('\r\n\r\n');
        if (headerEnd === -1) continue;
        const headers = part.slice(0, headerEnd);
        const nameMatch = headers.match(/name="([^"]+)"/);
        if (!nameMatch) continue;
        const fieldName = nameMatch[1];
        if (headers.includes('filename=')) {
          fields[fieldName] = 'uploaded';
          continue;
        }
        const value = part.slice(headerEnd + 4).replace(/\r\n$/, '');
        fields[fieldName] = Buffer.from(value, 'latin1').toString('utf8');
      }
      resolve(fields);
    });
    req.on('error', () => resolve({}));
  });
}

router.use(authMiddleware);

router.get('/', requireAuth, async (req, res) => {
  const authReq = req as any;
  const incidents = await prisma.incident.findMany({
    where: { userId: authReq.userId },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ success: true, incidents });
});

router.post('/', requireAuth, async (req, res) => {
  const authReq = req as any;
  const contentType = req.headers['content-type'] || '';
  const body = contentType.includes('multipart/form-data')
    ? await parseMultipartFields(req)
    : req.body || {};

  const { title, description, projectId, severity = 'medium', imageUrl } = body;
  if (!title || !description || !projectId) {
    return res
      .status(400)
      .json({ success: false, message: 'title, description, and projectId are required' });
  }

  const project = await prisma.project.findFirst({
    where: { id: projectId, userId: authReq.userId },
  });
  if (!project) {
    return res.status(404).json({ success: false, message: 'Project not found' });
  }

  const incident = await prisma.incident.create({
    data: {
      title,
      description,
      projectId,
      severity,
      status: 'open',
      imageUrl: imageUrl || null,
      userId: authReq.userId,
    },
  });

  res.status(201).json({
    success: true,
    id: incident.id,
    incidentId: incident.id,
    imageUrl: incident.imageUrl,
    incident,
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
