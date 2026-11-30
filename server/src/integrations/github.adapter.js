const axios = require('axios');
const { DEPLOYMENT_STATUS } = require('./types');
const { ProviderAuthError, ProviderRateLimitError, ProviderApiError } = require('./errors');
const { safeErrorMessage } = require('../utils/redact');

const GITHUB_API_URL = 'https://api.github.com';

/**
 * Create an axios client for GitHub REST API.
 * @param {string} token
 */
function createClient(token) {
  return axios.create({
    baseURL: GITHUB_API_URL,
    timeout: 15000,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
    },
  });
}

/**
 * Normalize Axios errors from GitHub into typed provider errors without leaking tokens.
 * @param {any} err
 * @param {string} token
 */
function handleGitHubError(err, token) {
  const status = err?.response?.status;
  const msg = safeErrorMessage(err, token);
  if (status === 401 || status === 403) {
    const remaining = err?.response?.headers?.['x-ratelimit-remaining'];
    if (status === 403 && remaining === '0') {
      const reset = Number(err?.response?.headers?.['x-ratelimit-reset']);
      const retryAfter = reset ? Math.max(10, reset - Math.floor(Date.now() / 1000)) : 60;
      throw new ProviderRateLimitError('github', retryAfter, msg);
    }
    throw new ProviderAuthError('github', msg || 'Invalid or expired GitHub token');
  }
  if (status === 429) {
    const retryAfter = Number(err?.response?.headers?.['retry-after']) || 60;
    throw new ProviderRateLimitError('github', retryAfter, msg);
  }
  throw new ProviderApiError('github', status || 502, msg || 'GitHub API request failed');
}

/**
 * Map GitHub Deployment status state to canonical deployment status.
 * @param {string} [state]
 * @returns {string}
 */
function mapGitHubDeploymentState(state) {
  switch (String(state || '').toLowerCase()) {
    case 'queued':
    case 'pending':
      return DEPLOYMENT_STATUS.QUEUED;
    case 'in_progress':
      return DEPLOYMENT_STATUS.BUILDING;
    case 'success':
    case 'inactive':
      return DEPLOYMENT_STATUS.READY;
    case 'error':
    case 'failure':
      return DEPLOYMENT_STATUS.ERROR;
    default:
      return DEPLOYMENT_STATUS.QUEUED;
  }
}

/**
 * Map GitHub Actions workflow run status + conclusion to canonical deployment status.
 * @param {string} [status]
 * @param {string|null} [conclusion]
 * @returns {string}
 */
function mapGitHubActionStatus(status, conclusion) {
  const s = String(status || '').toLowerCase();
  if (s === 'queued' || s === 'waiting' || s === 'requested' || s === 'pending') {
    return DEPLOYMENT_STATUS.QUEUED;
  }
  if (s === 'in_progress') {
    return DEPLOYMENT_STATUS.BUILDING;
  }
  if (s === 'completed') {
    const c = String(conclusion || '').toLowerCase();
    if (c === 'success' || c === 'neutral' || c === 'skipped') {
      return DEPLOYMENT_STATUS.READY;
    }
    return DEPLOYMENT_STATUS.ERROR;
  }
  return DEPLOYMENT_STATUS.QUEUED;
}

/**
 * Verify a GitHub personal access token via GET /user.
 * @param {string} token
 * @returns {Promise<import('./types').NormalizedAccount>}
 */
async function verifyToken(token) {
  const client = createClient(token);
  try {
    const res = await client.get('/user');
    const user = res.data || {};
    return {
      accountId: String(user.id || ''),
      accountName: String(user.login || user.name || 'GitHub User'),
      teamId: null,
    };
  } catch (err) {
    handleGitHubError(err, token);
  }
}

/**
 * Fetch user repositories from GitHub GET /user/repos.
 * @param {string} token
 * @returns {Promise<import('./types').NormalizedProject[]>}
 */
async function fetchProjects(token) {
  const client = createClient(token);
  try {
    const res = await client.get('/user/repos', {
      params: { per_page: 30, sort: 'pushed', affiliation: 'owner,collaborator' },
    });
    const repos = Array.isArray(res.data) ? res.data : [];
    const projects = [];
    for (const r of repos) {
      if (!r || !r.full_name || !r.name) continue;
      projects.push({
        provider: 'github',
        externalId: String(r.full_name),
        name: String(r.name),
        repoUrl: r.html_url ? String(r.html_url) : null,
        framework: r.language ? String(r.language) : null,
      });
    }
    return projects;
  } catch (err) {
    handleGitHubError(err, token);
  }
}

/**
 * Fetch GitHub Deployments and Actions workflow runs for a repository.
 * @param {string} token
 * @param {string|null} [_teamId]
 * @param {string} repoFullName
 * @returns {Promise<import('./types').NormalizedDeployment[]>}
 */
async function fetchDeployments(token, _teamId, repoFullName) {
  if (!repoFullName) return [];
  const client = createClient(token);
  const results = [];

  // 1. GitHub Deployments API
  try {
    const depRes = await client.get(`/repos/${repoFullName}/deployments`, {
      params: { per_page: 10 },
    });
    const deps = Array.isArray(depRes.data) ? depRes.data : [];
    for (const d of deps) {
      if (!d || !d.id) continue;
      let latestState = 'queued';
      let targetUrl = null;
      try {
        const stRes = await client.get(`/repos/${repoFullName}/deployments/${d.id}/statuses`, {
          params: { per_page: 1 },
        });
        const firstStatus = Array.isArray(stRes.data) ? stRes.data[0] : null;
        if (firstStatus) {
          latestState = firstStatus.state || 'queued';
          targetUrl = firstStatus.environment_url || firstStatus.target_url || null;
        }
      } catch (_ignored) {
        // Ignore single deployment status failure
      }

      results.push({
        provider: 'github',
        externalId: `dep_${d.id}`,
        projectExternalId: repoFullName,
        status: mapGitHubDeploymentState(latestState),
        version: d.sha ? String(d.sha).slice(0, 7) : String(d.id),
        url: targetUrl,
        branch: d.ref ? String(d.ref) : null,
        commitSha: d.sha ? String(d.sha) : null,
        commitMsg: d.description ? String(d.description).slice(0, 200) : d.environment || null,
        inspectorUrl: `https://github.com/${repoFullName}/deployments`,
        durationMs: null,
        createdAt: d.created_at ? new Date(d.created_at) : new Date(),
      });
    }
  } catch (err) {
    const status = err?.response?.status;
    if (status === 401 || status === 403 || status === 429) {
      handleGitHubError(err, token);
    }
  }

  // 2. GitHub Actions Workflow Runs API
  try {
    const runsRes = await client.get(`/repos/${repoFullName}/actions/runs`, {
      params: { per_page: 15 },
    });
    const runs = Array.isArray(runsRes.data?.workflow_runs) ? runsRes.data.workflow_runs : [];
    for (const r of runs) {
      if (!r || !r.id) continue;
      const startMs = r.run_started_at ? new Date(r.run_started_at).getTime() : null;
      const endMs = r.updated_at ? new Date(r.updated_at).getTime() : null;
      const durationMs = startMs && endMs && endMs >= startMs ? endMs - startMs : null;

      results.push({
        provider: 'github',
        externalId: `run_${r.id}`,
        projectExternalId: repoFullName,
        status: mapGitHubActionStatus(r.status, r.conclusion),
        version: r.head_sha ? String(r.head_sha).slice(0, 7) : `#${r.run_number || r.id}`,
        url: r.html_url ? String(r.html_url) : null,
        branch: r.head_branch ? String(r.head_branch) : null,
        commitSha: r.head_sha ? String(r.head_sha) : null,
        commitMsg: r.display_title
          ? String(r.display_title).slice(0, 200)
          : r.head_commit?.message
          ? String(r.head_commit.message).split('\n')[0].slice(0, 200)
          : r.name || null,
        inspectorUrl: r.html_url ? String(r.html_url) : null,
        durationMs,
        createdAt: r.created_at ? new Date(r.created_at) : new Date(),
      });
    }
  } catch (err) {
    const status = err?.response?.status;
    if (status === 401 || status === 403 || status === 429) {
      handleGitHubError(err, token);
    }
  }

  return results;
}

/**
 * Fetch step/status logs for a GitHub Actions run or GitHub Deployment.
 * @param {string} token
 * @param {string|null} [_teamId]
 * @param {string} deploymentExternalId
 * @param {string} [projectExternalId]
 * @returns {Promise<import('./types').NormalizedLog[]>}
 */
async function fetchDeploymentLogs(token, _teamId, deploymentExternalId, projectExternalId) {
  if (!projectExternalId) return [];
  const client = createClient(token);

  if (String(deploymentExternalId).startsWith('run_')) {
    const runId = String(deploymentExternalId).replace('run_', '');
    try {
      const res = await client.get(`/repos/${projectExternalId}/actions/runs/${runId}/jobs`, {
        params: { per_page: 20 },
      });
      const jobs = Array.isArray(res.data?.jobs) ? res.data.jobs : [];
      const logs = [];
      for (const job of jobs) {
        if (!job) continue;
        const jobLevel = job.conclusion === 'failure' ? 'error' : 'info';
        logs.push({
          externalId: `job_${job.id}`,
          message: `[Job: ${job.name}] status=${job.status}${job.conclusion ? ` conclusion=${job.conclusion}` : ''}`,
          level: jobLevel,
          timestamp: job.started_at ? new Date(job.started_at) : new Date(),
        });
        const steps = Array.isArray(job.steps) ? job.steps : [];
        for (const step of steps) {
          const stepLevel =
            step.conclusion === 'failure' ? 'error' : step.conclusion === 'skipped' ? 'warn' : 'info';
          logs.push({
            externalId: `job_${job.id}_step_${step.number}`,
            message: `  • ${step.name}: ${step.conclusion || step.status}`,
            level: stepLevel,
            timestamp: step.completed_at
              ? new Date(step.completed_at)
              : step.started_at
              ? new Date(step.started_at)
              : new Date(),
          });
        }
      }
      return logs;
    } catch (err) {
      handleGitHubError(err, token);
    }
  }

  const depId = String(deploymentExternalId).replace('dep_', '');
  try {
    const res = await client.get(`/repos/${projectExternalId}/deployments/${depId}/statuses`, {
      params: { per_page: 20 },
    });
    const statuses = Array.isArray(res.data) ? res.data : [];
    return statuses.map((s) => ({
      externalId: `dep_status_${s.id}`,
      message: `[${s.environment || 'deploy'}] state=${s.state}${s.description ? ` — ${s.description}` : ''}`,
      level: s.state === 'error' || s.state === 'failure' ? 'error' : 'info',
      timestamp: s.created_at ? new Date(s.created_at) : new Date(),
    }));
  } catch (err) {
    handleGitHubError(err, token);
  }
}

module.exports = {
  provider: 'github',
  verifyToken,
  fetchProjects,
  fetchDeployments,
  fetchDeploymentLogs,
  mapGitHubDeploymentState,
  mapGitHubActionStatus,
};
