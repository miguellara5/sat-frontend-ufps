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

// URL relativa: en dev el proxy de Vite enruta por prefijo de path,
// en producción nginx hace lo mismo hacia el gateway.
const API_BASE = '/api';

export const authApi     = createClient(API_BASE);
export const alertsApi   = createClient(API_BASE);
export const studentApi  = createClient(API_BASE);
export const followupApi = createClient(API_BASE);
export const siaApi      = createClient(API_BASE);

export const api = authApi;
