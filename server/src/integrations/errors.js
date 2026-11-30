class ProviderAuthError extends Error {
  /**
   * @param {string} provider
   * @param {string} [message]
   */
  constructor(provider, message = 'Provider authentication failed or token expired') {
    super(message);
    this.name = 'ProviderAuthError';
    this.provider = provider;
    this.statusCode = 401;
  }
}

class ProviderRateLimitError extends Error {
  /**
   * @param {string} provider
   * @param {number} [retryAfterSeconds]
   * @param {string} [message]
   */
  constructor(provider, retryAfterSeconds = 60, message = 'Provider rate limit exceeded') {
    super(message);
    this.name = 'ProviderRateLimitError';
    this.provider = provider;
    this.retryAfterSeconds = retryAfterSeconds;
    this.statusCode = 429;
  }
}

class ProviderApiError extends Error {
  /**
   * @param {string} provider
   * @param {number} statusCode
   * @param {string} message
   */
  constructor(provider, statusCode, message) {
    super(message);
    this.name = 'ProviderApiError';
    this.provider = provider;
    this.statusCode = statusCode;
  }
}

module.exports = {
  ProviderAuthError,
  ProviderRateLimitError,
  ProviderApiError,
};
