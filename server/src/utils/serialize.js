/**
 * Serialize a ProviderConnection record without ever exposing encryptedToken.
 * @param {any} conn
 */
function serializeConnection(conn) {
  if (!conn) return null;
  return {
    id: conn.id,
    userId: conn.userId,
    provider: conn.provider,
    accountId: conn.accountId || null,
    accountName: conn.accountName || null,
    teamId: conn.teamId || null,
    status: conn.status || 'active',
    lastSyncedAt: conn.lastSyncedAt || null,
    lastError: conn.lastError || null,
    createdAt: conn.createdAt,
    updatedAt: conn.updatedAt,
  };
}

module.exports = {
  serializeConnection,
};
