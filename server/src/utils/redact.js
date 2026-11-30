const TOKEN_PATTERNS = [
  /Bearer\s+[A-Za-z0-9\-._~+/]+=*/gi,
  /\b(ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9_]{16,}\b/g,
  /\bgithub_pat_[A-Za-z0-9_]{20,}\b/g,
  /\bvercel_[A-Za-z0-9_]{12,}\b/gi,
];

/**
 * Redact known token patterns and optional explicit secret values from text.
 * @param {string} text
 * @param {string} [secret]
 * @returns {string}
 */
function redactToken(text, secret) {
  if (!text) return '';
  let result = String(text);
  if (secret && typeof secret === 'string' && secret.length >= 6) {
    result = result.split(secret).join('[REDACTED]');
  }
  for (const pattern of TOKEN_PATTERNS) {
    result = result.replace(pattern, '[REDACTED]');
  }
  return result;
}

/**
 * Extract a safe, token-redacted error message from an Error or Axios error.
 * @param {unknown} err
 * @param {string} [secret]
 * @returns {string}
 */
function safeErrorMessage(err, secret) {
  if (!err) return 'Unknown error';
  const anyErr = /** @type {any} */ (err);
  const raw =
    anyErr?.response?.data?.error?.message ||
    anyErr?.response?.data?.message ||
    anyErr?.message ||
    String(err);
  return redactToken(raw, secret);
}

module.exports = {
  redactToken,
  safeErrorMessage,
};
