import axios from 'axios';
import { secureStore } from '@/storage/secureStore';
import { useAuthStore } from '@/store/useStore';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:5000/api';

if (!process.env.EXPO_PUBLIC_API_URL) {
  console.warn(
    '[deplo.ai] EXPO_PUBLIC_API_URL is not set. Falling back to http://localhost:5000/api'
  );
}

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  async (config) => {
    const token = useAuthStore.getState().token || (await secureStore.getToken());
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error?.response?.status === 401) {
      await secureStore.deleteToken();
      useAuthStore.getState().clearAuth();
    }
    return Promise.reject(error);
  }
);

export default api;
