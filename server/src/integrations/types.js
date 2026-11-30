const DEPLOYMENT_STATUS = {
  QUEUED: 'queued',
  BUILDING: 'building',
  READY: 'ready',
  ERROR: 'error',
};

/**
 * @typedef {Object} NormalizedAccount
 * @property {string} accountId
 * @property {string} accountName
 * @property {string|null} [teamId]
 */

/**
 * @typedef {Object} NormalizedProject
 * @property {string} provider
 * @property {string} externalId
 * @property {string} name
 * @property {string|null} repoUrl
 * @property {string|null} framework
 */

/**
 * @typedef {Object} NormalizedDeployment
 * @property {string} provider
 * @property {string} externalId
 * @property {string} projectExternalId
 * @property {string} status
 * @property {string} version
 * @property {string|null} url
 * @property {string|null} branch
 * @property {string|null} commitSha
 * @property {string|null} commitMsg
 * @property {string|null} inspectorUrl
 * @property {number|null} durationMs
 * @property {Date} createdAt
 */

/**
 * @typedef {Object} NormalizedLog
 * @property {string} externalId
 * @property {string} message
 * @property {'info'|'warn'|'error'} level
 * @property {Date} timestamp
 */

module.exports = {
  DEPLOYMENT_STATUS,
};
