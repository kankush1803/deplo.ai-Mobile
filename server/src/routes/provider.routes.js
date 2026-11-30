const crypto = require('crypto');
const { Router } = require('express');
const rateLimit = require('express-rate-limit');
const { z } = require('zod');
const { prisma } = require('../utils/prisma');
const { authMiddleware, requireAuth } = require('../middleware/auth.middleware');
const { encrypt } = require('../utils/crypto');
const { safeErrorMessage } = require('../utils/redact');
const { serializeConnection } = require('../utils/serialize');
const { getAdapter, SUPPORTED_PROVIDERS } = require('../integrations');
const { ProviderAuthError, ProviderRateLimitError } = require('../integrations/errors');
const { syncConnection } = require('../services/sync.service');

const router = Router();

const syncLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many provider sync requests. Please wait a minute and try again.' },
});

const connectSchema = z.object({
  provider: z.enum(['vercel', 'github']),
  token: z.string().trim().min(6, 'Token is required'),
  teamId: z.string().trim().optional().nullable(),
});

// GET /api/provider/connections
router.get('/connections', authMiddleware, requireAuth, async (req, res, next) => {
  try {
    const connections = await prisma.providerConnection.findMany({
      where: { userId: req.userId },
      orderBy: { createdAt: 'desc' },
    });
    return res.json(connections.map(serializeConnection));
  } catch (err) {
    return next(err);
  }
});

// POST /api/provider/connect
router.post('/connect', authMiddleware, requireAuth, syncLimiter, async (req, res, next) => {
  const parsed = connectSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid request' });
  }

  const { provider, token, teamId } = parsed.data;
  try {
    const adapter = getAdapter(provider);
    const account = await adapter.verifyToken(token, teamId || undefined);
    const encryptedToken = encrypt(token);

    const conn = await prisma.providerConnection.upsert({
      where: {
        userId_provider: {
          userId: req.userId,
          provider,
        },
      },
      update: {
        encryptedToken,
        accountId: account.accountId || null,
        accountName: account.accountName || null,
        teamId: account.teamId || null,
        status: 'active',
        lastError: null,
      },
      create: {
        userId: req.userId,
        provider,
        encryptedToken,
        accountId: account.accountId || null,
        accountName: account.accountName || null,
        teamId: account.teamId || null,
        status: 'active',
      },
    });

    let syncResult = { syncedProjects: 0, syncedDeployments: 0 };
    try {
      syncResult = await syncConnection(conn.id);
    } catch (syncErr) {
      console.warn(`[provider] Initial sync warning for ${provider}:`, safeErrorMessage(syncErr, token));
    }

    const updated = await prisma.providerConnection.findUnique({ where: { id: conn.id } });
    return res.status(201).json({
      connection: serializeConnection(updated || conn),
      sync: syncResult,
    });
  } catch (err) {
    if (err instanceof ProviderAuthError) {
      return res.status(401).json({ error: safeErrorMessage(err, token) });
    }
    if (err instanceof ProviderRateLimitError) {
      return res.status(429).json({ error: safeErrorMessage(err, token) });
    }
    return next(err);
  }
});

// POST /api/provider/sync (sync all active connections for user)
router.post('/sync', authMiddleware, requireAuth, syncLimiter, async (req, res, next) => {
  try {
    const connections = await prisma.providerConnection.findMany({
      where: { userId: req.userId },
    });
    const results = [];
    for (const conn of connections) {
      try {
        const r = await syncConnection(conn.id);
        results.push({ provider: conn.provider, ...r });
      } catch (err) {
        results.push({ provider: conn.provider, error: safeErrorMessage(err) });
      }
    }
    const updated = await prisma.providerConnection.findMany({
      where: { userId: req.userId },
      orderBy: { createdAt: 'desc' },
    });
    return res.json({
      results,
      connections: updated.map(serializeConnection),
    });
  } catch (err) {
    return next(err);
  }
});

// POST /api/provider/:provider/sync
router.post('/:provider/sync', authMiddleware, requireAuth, syncLimiter, async (req, res, next) => {
  const provider = String(req.params.provider || '').toLowerCase();
  if (!SUPPORTED_PROVIDERS.includes(provider)) {
    return res.status(400).json({ error: `Unsupported provider: ${provider}` });
  }
  try {
    const conn = await prisma.providerConnection.findUnique({
      where: { userId_provider: { userId: req.userId, provider } },
    });
    if (!conn) {
      return res.status(404).json({ error: `No ${provider} connection found` });
    }
    const syncResult = await syncConnection(conn.id);
    const updated = await prisma.providerConnection.findUnique({ where: { id: conn.id } });
    return res.json({
      connection: serializeConnection(updated || conn),
      sync: syncResult,
    });
  } catch (err) {
    if (err instanceof ProviderAuthError) {
      return res.status(401).json({ error: safeErrorMessage(err) });
    }
    if (err instanceof ProviderRateLimitError) {
      return res.status(429).json({ error: safeErrorMessage(err) });
    }
    return next(err);
  }
});

// DELETE /api/provider/:provider
router.delete('/:provider', authMiddleware, requireAuth, async (req, res, next) => {
  const provider = String(req.params.provider || '').toLowerCase();
  if (!SUPPORTED_PROVIDERS.includes(provider)) {
    return res.status(400).json({ error: `Unsupported provider: ${provider}` });
  }
  try {
    const existing = await prisma.providerConnection.findUnique({
      where: { userId_provider: { userId: req.userId, provider } },
    });
    if (!existing) {
      return res.status(404).json({ error: `No ${provider} connection found` });
    }
    await prisma.providerConnection.delete({ where: { id: existing.id } });
    return res.json({ disconnected: true, provider });
  } catch (err) {
    return next(err);
  }
});

// POST /api/provider/webhook/vercel
router.post('/webhook/vercel', async (req, res) => {
  const secret = process.env.VERCEL_WEBHOOK_SECRET;
  const rawBody = Buffer.isBuffer(req.body)
    ? req.body
    : Buffer.from(typeof req.body === 'string' ? req.body : JSON.stringify(req.body || {}));

  if (secret) {
    const signature = req.headers['x-vercel-signature'];
    if (!signature || typeof signature !== 'string') {
      return res.status(401).json({ error: 'Missing x-vercel-signature' });
    }
    const expected = crypto.createHmac('sha1', secret).update(rawBody).digest('hex');
    const sigBuf = Buffer.from(signature);
    const expBuf = Buffer.from(expected);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return res.status(401).json({ error: 'Invalid webhook signature' });
    }
  }

  let payload = {};
  try {
    payload = Buffer.isBuffer(req.body) ? JSON.parse(rawBody.toString('utf8')) : req.body || {};
  } catch (_err) {
    return res.status(400).json({ error: 'Invalid JSON payload' });
  }

  const eventType = String(payload.type || '');
  const depId = payload.payload?.deployment?.id || payload.payload?.id;
  if (depId) {
    let newStatus = null;
    if (eventType.includes('succeeded') || eventType.includes('ready')) {
      newStatus = 'ready';
    } else if (eventType.includes('error') || eventType.includes('failed') || eventType.includes('canceled')) {
      newStatus = 'error';
    } else if (eventType.includes('created') || eventType.includes('building')) {
      newStatus = 'building';
    }
    if (newStatus) {
      await prisma.deployment.updateMany({
        where: { provider: 'vercel', externalId: String(depId) },
        data: { status: newStatus },
      });
    }
  }

  return res.json({ received: true });
});

module.exports = router;
module.exports.default = router;
