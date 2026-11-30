const vercelAdapter = require('./vercel.adapter');
const githubAdapter = require('./github.adapter');

const ADAPTERS = {
  vercel: vercelAdapter,
  github: githubAdapter,
};

const SUPPORTED_PROVIDERS = Object.keys(ADAPTERS);

/**
 * Get the adapter for a given provider name.
 * @param {string} provider
 */
function getAdapter(provider) {
  const key = String(provider || '').toLowerCase();
  const adapter = ADAPTERS[key];
  if (!adapter) {
    throw new Error(`Unsupported provider: ${provider}`);
  }
  return adapter;
}

module.exports = {
  getAdapter,
  SUPPORTED_PROVIDERS,
};
