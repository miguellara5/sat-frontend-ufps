import axios from 'axios';
import type { AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { useAuthStore } from '../store/authStore';

const createClient = (baseURL: string): AxiosInstance => {
  const client = axios.create({
    baseURL,
  });

  client.interceptors.request.use((config: InternalAxiosRequestConfig) => {
    // No enviar token en login: un Bearer previo (p. ej. sesión de otro rol) puede provocar 401 en el auth-service.
    const path = config.url ?? '';
    const isLogin = path.includes('/auth/login');
    if (isLogin) {
      delete config.headers.Authorization;
      return config;
    }
    const token = useAuthStore.getState().token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  client.interceptors.response.use(
    (response) => response,
    (error) => {
      const path = error.config?.url ?? '';
      const isLogin = path.includes('/auth/login');
      if (error.response?.status === 401 && !isLogin) {
        useAuthStore.getState().logout();
      }
      return Promise.reject(error);
    }
  );

  return client;
};

export const authApi = createClient(import.meta.env.VITE_AUTH_API_URL);
export const alertsApi = createClient(import.meta.env.VITE_ALERTS_API_URL);
export const studentApi = createClient(import.meta.env.VITE_STUDENT_API_URL);
export const followupApi = createClient(import.meta.env.VITE_FOLLOWUP_API_URL);
export const siaApi = createClient(import.meta.env.VITE_SIA_API_URL);

// Mantener 'api' para compatibilidad o como cliente por defecto
export const api = authApi;
