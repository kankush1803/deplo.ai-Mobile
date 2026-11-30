const { prisma } = require('../utils/prisma');
const { decrypt } = require('../utils/crypto');
const { safeErrorMessage } = require('../utils/redact');
const { getAdapter } = require('../integrations');
const { ProviderAuthError, ProviderRateLimitError } = require('../integrations/errors');

/**
 * Sync projects and deployments for a single ProviderConnection.
 * @param {string} connectionId
 * @returns {Promise<{ syncedProjects: number, syncedDeployments: number, rateLimited?: boolean, retryAfterSeconds?: number }>}
 */
async function syncConnection(connectionId) {
  const conn = await prisma.providerConnection.findUnique({
    where: { id: connectionId },
  });
  if (!conn) {
    return { syncedProjects: 0, syncedDeployments: 0 };
  }

  let token = '';
  try {
    token = decrypt(conn.encryptedToken);
    const adapter = getAdapter(conn.provider);

    // 1. Fetch & upsert projects
    const remoteProjects = await adapter.fetchProjects(token, conn.teamId);
    const projectMap = new Map();

    for (const p of remoteProjects) {
      try {
        const saved = await prisma.project.upsert({
          where: {
            userId_provider_externalId: {
              userId: conn.userId,
              provider: conn.provider,
              externalId: p.externalId,
            },
          },
          update: {
            name: p.name,
            repoUrl: p.repoUrl,
            framework: p.framework,
          },
          create: {
            userId: conn.userId,
            provider: conn.provider,
            externalId: p.externalId,
            name: p.name,
            repoUrl: p.repoUrl,
            framework: p.framework,
          },
        });
        projectMap.set(p.externalId, saved.id);
      } catch (itemErr) {
        console.warn(`[sync] Failed to upsert project ${p.externalId}:`, safeErrorMessage(itemErr, token));
      }
    }

    // 2. Fetch deployments
    let remoteDeployments = [];
    if (conn.provider === 'vercel') {
      remoteDeployments = await adapter.fetchDeployments(token, conn.teamId);
    } else if (conn.provider === 'github') {
      const reposToSync = remoteProjects.slice(0, 10);
      for (const p of reposToSync) {
        try {
          const deps = await adapter.fetchDeployments(token, conn.teamId, p.externalId);
          remoteDeployments.push(...deps);
        } catch (repoErr) {
          if (repoErr instanceof ProviderAuthError || repoErr instanceof ProviderRateLimitError) {
            throw repoErr;
          }
          console.warn(`[sync] Failed to fetch deployments for ${p.externalId}:`, safeErrorMessage(repoErr, token));
        }
      }
    }

    // 3. Upsert deployments
    let syncedDeployments = 0;
    for (const d of remoteDeployments) {
      let projectId = projectMap.get(d.projectExternalId);
      if (!projectId) {
        const existingProject = await prisma.project.findUnique({
          where: {
            userId_provider_externalId: {
              userId: conn.userId,
              provider: conn.provider,
              externalId: d.projectExternalId,
            },
          },
        });
        if (!existingProject) continue;
        projectId = existingProject.id;
        projectMap.set(d.projectExternalId, projectId);
      }

      try {
        await prisma.deployment.upsert({
          where: {
            userId_provider_externalId: {
              userId: conn.userId,
              provider: conn.provider,
              externalId: d.externalId,
            },
          },
          update: {
            status: d.status,
            version: d.version,
            url: d.url,
            branch: d.branch,
            commitSha: d.commitSha,
            commitMsg: d.commitMsg,
            inspectorUrl: d.inspectorUrl,
            durationMs: d.durationMs,
          },
          create: {
            userId: conn.userId,
            projectId,
            provider: conn.provider,
            externalId: d.externalId,
            status: d.status,
            version: d.version,
            url: d.url,
            branch: d.branch,
            commitSha: d.commitSha,
            commitMsg: d.commitMsg,
            inspectorUrl: d.inspectorUrl,
            durationMs: d.durationMs,
            createdAt: d.createdAt,
          },
        });
        syncedDeployments += 1;
      } catch (depErr) {
        console.warn(`[sync] Failed to upsert deployment ${d.externalId}:`, safeErrorMessage(depErr, token));
      }
    }

    await prisma.providerConnection.update({
      where: { id: conn.id },
      data: {
        status: 'active',
        lastSyncedAt: new Date(),
        lastError: null,
      },
    });

    return {
      syncedProjects: projectMap.size,
      syncedDeployments,
    };
  } catch (err) {
    const errMsg = safeErrorMessage(err, token);
    if (err instanceof ProviderAuthError) {
      await prisma.providerConnection.update({
        where: { id: conn.id },
        data: { status: 'auth_error', lastError: errMsg },
      });
      throw err;
    }
    if (err instanceof ProviderRateLimitError) {
      await prisma.providerConnection.update({
        where: { id: conn.id },
        data: { status: 'rate_limited', lastError: errMsg },
      });
      return {
        syncedProjects: 0,
        syncedDeployments: 0,
        rateLimited: true,
        retryAfterSeconds: err.retryAfterSeconds,
      };
    }
    await prisma.providerConnection.update({
      where: { id: conn.id },
      data: { lastError: errMsg },
    });
    throw err;
  }
}

/**
 * Fetch and persist logs on-demand for a provider-synced deployment.
 * @param {string} deploymentId
 * @returns {Promise<Array<any>>}
 */
async function syncDeploymentLogs(deploymentId) {
  const deployment = await prisma.deployment.findUnique({
    where: { id: deploymentId },
    include: { project: true },
  });
  if (!deployment || !deployment.provider || !deployment.externalId) {
    return [];
  }

  const conn = await prisma.providerConnection.findUnique({
    where: {
      userId_provider: {
        userId: deployment.userId,
        provider: deployment.provider,
      },
    },
  });
  if (!conn || conn.status === 'auth_error') {
    return [];
  }

  let token = '';
  try {
    token = decrypt(conn.encryptedToken);
    const adapter = getAdapter(conn.provider);
    const logs = await adapter.fetchDeploymentLogs(
      token,
      conn.teamId,
      deployment.externalId,
      deployment.project?.externalId || undefined
    );

    for (const log of logs) {
      await prisma.deploymentLog.upsert({
        where: {
          deploymentId_externalId: {
            deploymentId: deployment.id,
            externalId: log.externalId,
          },
        },
        update: {
          message: log.message,
          level: log.level,
          timestamp: log.timestamp,
        },
        create: {
          deploymentId: deployment.id,
          externalId: log.externalId,
          message: log.message,
          level: log.level,
          timestamp: log.timestamp,
        },
      });
    }

    return prisma.deploymentLog.findMany({
      where: { deploymentId: deployment.id },
      orderBy: { timestamp: 'asc' },
    });
  } catch (err) {
    console.warn(
      `[sync] Failed to fetch logs for deployment ${deploymentId}:`,
      safeErrorMessage(err, token)
    );
    return prisma.deploymentLog.findMany({
      where: { deploymentId: deployment.id },
      orderBy: { timestamp: 'asc' },
    });
  }
}

module.exports = {
  syncConnection,
  syncDeploymentLogs,
};
