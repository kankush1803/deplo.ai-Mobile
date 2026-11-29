import * as SecureStore from 'expo-secure-store';

const TOKEN_KEY = 'deplo_auth_token';

export const secureStore = {
  async getToken() {
    try {
      return await SecureStore.getItemAsync(TOKEN_KEY);
    } catch {
      return null;
    }
  },
  async setToken(token) {
    await SecureStore.setItemAsync(TOKEN_KEY, token);
  },
  async deleteToken() {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
  },
};
