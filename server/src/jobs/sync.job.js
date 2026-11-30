const cron = require('node-cron');
const { prisma } = require('../utils/prisma');
const { syncConnection } = require('../services/sync.service');
const { safeErrorMessage } = require('../utils/redact');

const CONCURRENCY = 3;
let isRunning = false;
const rateLimitUntil = new Map();

/**
 * Run a single sync cycle across all non-auth-errored provider connections.
 */
async function runSyncCycle() {
  if (isRunning) {
    return;
  }
  isRunning = true;
  try {
    const connections = await prisma.providerConnection.findMany({
      where: {
        status: { not: 'auth_error' },
      },
      select: { id: true, provider: true },
    });

    const now = Date.now();
    const queue = connections.filter((c) => {
      const blockedUntil = rateLimitUntil.get(c.id) || 0;
      return blockedUntil <= now;
    });

    if (queue.length === 0) return;

    const workers = Array.from({ length: Math.min(CONCURRENCY, queue.length) }, async () => {
      while (queue.length > 0) {
        const conn = queue.shift();
        if (!conn) break;
        try {
          const result = await syncConnection(conn.id);
          if (result?.rateLimited) {
            const waitSec = result.retryAfterSeconds || 60;
            rateLimitUntil.set(conn.id, Date.now() + waitSec * 1000);
          }
        } catch (err) {
          console.warn(`[sync.job] Connection ${conn.id} (${conn.provider}) error:`, safeErrorMessage(err));
        }
      }
    });

    await Promise.all(workers);
  } catch (err) {
    console.error('[sync.job] Cycle failed:', safeErrorMessage(err));
  } finally {
    isRunning = false;
  }
}

/**
 * Start the periodic provider sync cron job (every 2 minutes by default).
 */
function startSyncJob() {
  const schedule = process.env.SYNC_CRON_SCHEDULE || '*/2 * * * *';
  console.log(`[sync.job] Starting provider sync scheduler (${schedule})`);
  return cron.schedule(schedule, () => {
    runSyncCycle();
  });
}

module.exports = {
  startSyncJob,
  runSyncCycle,
};
