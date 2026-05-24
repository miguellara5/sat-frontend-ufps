import axios from 'axios';
import type { AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { useAuthStore } from '../store/authStore';

// ── URL base ─────────────────────────────────────────────────────────────────
// URL relativa: en dev el proxy de Vite enruta por prefijo de path,
// en producción nginx hace lo mismo hacia el gateway.
const API_BASE = '/api';

// ── Estado del refresh silencioso ─────────────────────────────────────────────
let isRefreshing = false;
let pendingQueue: Array<{
  resolve: (token: string) => void;
  reject: (err: unknown) => void;
}> = [];

function processQueue(token: string | null, error: unknown = null) {
  pendingQueue.forEach((p) => (token ? p.resolve(token) : p.reject(error)));
  pendingQueue = [];
}

async function refreshAccessToken(): Promise<string> {
  const refreshToken = useAuthStore.getState().refreshToken;
  if (!refreshToken) throw new Error('No hay refresh token almacenado');

  const resp = await axios.post<{ accessToken: string }>(
    `${API_BASE}/v1/auth/refresh`,
    { refreshToken },
  );
  const newToken = resp.data.accessToken;
  useAuthStore.getState().setToken(newToken);
  return newToken;
}

// ── Fábrica de clientes ───────────────────────────────────────────────────────
const createClient = (baseURL: string): AxiosInstance => {
  const client = axios.create({ baseURL });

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
    async (error) => {
      const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };
      const path = originalRequest?.url ?? '';
      const isLogin    = path.includes('/auth/login');
      const isRefresh  = path.includes('/auth/refresh');
      const status     = error.response?.status;

      // Si no es 401 o es una ruta de auth, dejar pasar sin intentar refresh
      if (status !== 401 || isLogin || isRefresh || originalRequest._retry) {
        if (status === 401 && !isLogin) {
          useAuthStore.getState().logout();
        }
        return Promise.reject(error);
      }

      // Marcar para no reintentar infinitamente
      originalRequest._retry = true;

      if (isRefreshing) {
        // Encolar mientras ya hay un refresh en curso
        return new Promise<string>((resolve, reject) => {
          pendingQueue.push({ resolve, reject });
        }).then((newToken) => {
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          return client(originalRequest);
        });
      }

      isRefreshing = true;
      try {
        const newToken = await refreshAccessToken();
        processQueue(newToken);
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return client(originalRequest);
      } catch (refreshErr) {
        processQueue(null, refreshErr);
        useAuthStore.getState().logout();
        return Promise.reject(refreshErr);
      } finally {
        isRefreshing = false;
      }
    },
  );

  return client;
};

export const authApi     = createClient(API_BASE);
export const alertsApi   = createClient(API_BASE);
export const studentApi  = createClient(API_BASE);
export const followupApi = createClient(API_BASE);
export const siaApi      = createClient(API_BASE);

export const api = authApi;
