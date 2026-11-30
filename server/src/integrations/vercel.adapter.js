const axios = require('axios');
const { DEPLOYMENT_STATUS } = require('./types');
const { ProviderAuthError, ProviderRateLimitError, ProviderApiError } = require('./errors');
const { safeErrorMessage } = require('../utils/redact');

const VERCEL_API_URL = 'https://api.vercel.com';

/**
 * Create an axios client for Vercel REST API.
 * @param {string} token
 */
function createClient(token) {
  return axios.create({
    baseURL: VERCEL_API_URL,
    timeout: 15000,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });
}

/**
 * Normalize Axios errors from Vercel into typed provider errors without leaking tokens.
 * @param {any} err
 * @param {string} token
 */
function handleVercelError(err, token) {
  const status = err?.response?.status;
  const msg = safeErrorMessage(err, token);
  if (status === 401 || status === 403) {
    throw new ProviderAuthError('vercel', msg || 'Invalid or expired Vercel token');
  }
  if (status === 429) {
    const retryAfter = Number(err?.response?.headers?.['retry-after']) || 60;
    throw new ProviderRateLimitError('vercel', retryAfter, msg);
  }
  throw new ProviderApiError('vercel', status || 502, msg || 'Vercel API request failed');
}

/**
 * Map Vercel readyState / state to canonical deployment status.
 * @param {string} [readyState]
 * @returns {string}
 */
function mapVercelStatus(readyState) {
  switch (String(readyState || '').toUpperCase()) {
    case 'QUEUED':
    case 'INITIALIZING':
      return DEPLOYMENT_STATUS.QUEUED;
    case 'BUILDING':
      return DEPLOYMENT_STATUS.BUILDING;
    case 'READY':
      return DEPLOYMENT_STATUS.READY;
    case 'ERROR':
    case 'CANCELED':
    case 'BLOCKED':
      return DEPLOYMENT_STATUS.ERROR;
    default:
      return DEPLOYMENT_STATUS.QUEUED;
  }
}

/**
 * Verify a Vercel personal/team token via GET /v2/user.
 * @param {string} token
 * @param {string} [teamId]
 * @returns {Promise<import('./types').NormalizedAccount>}
 */
async function verifyToken(token, teamId) {
  const client = createClient(token);
  try {
    const params = teamId ? { teamId } : {};
    const res = await client.get('/v2/user', { params });
    const user = res.data?.user || res.data || {};
    return {
      accountId: String(user.uid || user.id || ''),
      accountName: String(user.username || user.name || user.email || 'Vercel User'),
      teamId: teamId || null,
    };
  } catch (err) {
    handleVercelError(err, token);
  }
}

/**
 * Fetch projects from Vercel GET /v9/projects.
 * @param {string} token
 * @param {string} [teamId]
 * @returns {Promise<import('./types').NormalizedProject[]>}
 */
async function fetchProjects(token, teamId) {
  const client = createClient(token);
  try {
    const params = { limit: 100 };
    if (teamId) params.teamId = teamId;
    const res = await client.get('/v9/projects', { params });
    const rawProjects = Array.isArray(res.data?.projects) ? res.data.projects : [];

    const projects = [];
    for (const p of rawProjects) {
      if (!p || !p.id || !p.name) continue;
      let repoUrl = null;
      if (p.link?.type === 'github' && p.link?.org && p.link?.repo) {
        repoUrl = `https://github.com/${p.link.org}/${p.link.repo}`;
      } else if (p.link?.gitCredentialId && p.link?.repo) {
        repoUrl = p.link.repo;
      }
      projects.push({
        provider: 'vercel',
        externalId: String(p.id),
        name: String(p.name),
        repoUrl,
        framework: p.framework ? String(p.framework) : null,
      });
    }
    return projects;
  } catch (err) {
    handleVercelError(err, token);
  }
}

/**
 * Fetch deployments from Vercel GET /v6/deployments.
 * @param {string} token
 * @param {string} [teamId]
 * @param {string} [projectExternalId]
 * @returns {Promise<import('./types').NormalizedDeployment[]>}
 */
async function fetchDeployments(token, teamId, projectExternalId) {
  const client = createClient(token);
  try {
    const params = { limit: 20 };
    if (teamId) params.teamId = teamId;
    if (projectExternalId) params.projectId = projectExternalId;
    const res = await client.get('/v6/deployments', { params });
    const rawDeps = Array.isArray(res.data?.deployments) ? res.data.deployments : [];

    const deployments = [];
    for (const d of rawDeps) {
      const uid = d?.uid || d?.id;
      const projId = d?.projectId || projectExternalId;
      if (!uid || !projId) continue;

      const meta = d.meta || {};
      const branch = meta.githubCommitRef || meta.gitlabCommitRef || meta.bitbucketCommitRef || null;
      const commitSha = meta.githubCommitSha || meta.gitlabCommitSha || meta.bitbucketCommitSha || null;
      const commitMsg =
        meta.githubCommitMessage || meta.gitlabCommitMessage || meta.bitbucketCommitMessage || null;

      const rawUrl = d.url ? (String(d.url).startsWith('http') ? d.url : `https://${d.url}`) : null;
      const buildingAt = typeof d.buildingAt === 'number' ? d.buildingAt : null;
      const readyAt = typeof d.ready === 'number' ? d.ready : null;
      const durationMs = buildingAt && readyAt && readyAt >= buildingAt ? readyAt - buildingAt : null;

      deployments.push({
        provider: 'vercel',
        externalId: String(uid),
        projectExternalId: String(projId),
        status: mapVercelStatus(d.readyState || d.state),
        version: commitSha ? String(commitSha).slice(0, 7) : String(uid).slice(0, 8),
        url: rawUrl,
        branch: branch ? String(branch) : null,
        commitSha: commitSha ? String(commitSha) : null,
        commitMsg: commitMsg ? String(commitMsg).split('\n')[0].slice(0, 200) : null,
        inspectorUrl: d.inspectorUrl ? String(d.inspectorUrl) : rawUrl,
        durationMs,
        createdAt: d.createdAt ? new Date(d.createdAt) : d.created ? new Date(d.created) : new Date(),
      });
    }
    return deployments;
  } catch (err) {
    handleVercelError(err, token);
  }
}

/**
 * Fetch build events/logs from Vercel GET /v3/deployments/:id/events.
 * @param {string} token
 * @param {string} [teamId]
 * @param {string} deploymentExternalId
 * @returns {Promise<import('./types').NormalizedLog[]>}
 */
async function fetchDeploymentLogs(token, teamId, deploymentExternalId) {
  const client = createClient(token);
  try {
    const params = { limit: 200 };
    if (teamId) params.teamId = teamId;
    const res = await client.get(`/v3/deployments/${encodeURIComponent(deploymentExternalId)}/events`, {
      params,
    });
    const events = Array.isArray(res.data) ? res.data : [];

    const logs = [];
    for (let i = 0; i < events.length; i += 1) {
      const ev = events[i];
      if (!ev) continue;
      const text = ev.text || ev.payload?.text || ev.payload?.info?.name || '';
      if (!text) continue;

      const type = String(ev.type || '').toLowerCase();
      let level = 'info';
      if (type === 'stderr' || type === 'error' || ev.payload?.statusCode >= 400) {
        level = 'error';
      } else if (type === 'warning' || type === 'warn') {
        level = 'warn';
      }

      const ts = ev.created || ev.date || Date.now();
      logs.push({
        externalId: String(ev.id || ev.serial || `${ts}_${i}`),
        message: String(text).slice(0, 2000),
        level,
        timestamp: new Date(ts),
      });
    }
    return logs;
  } catch (err) {
    handleVercelError(err, token);
  }
}

module.exports = {
  provider: 'vercel',
  verifyToken,
  fetchProjects,
  fetchDeployments,
  fetchDeploymentLogs,
  mapVercelStatus,
};
