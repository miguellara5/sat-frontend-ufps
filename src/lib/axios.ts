import axios from 'axios';
import type { AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { useAuthStore } from '../store/authStore';

// URL base - en dev el proxy de Vite enruta por path, en prod nginx hace lo mismo.
const API_BASE = '/api';

// ── Estado del refresh silencioso ─────────────────────────────────────────────
let isRefreshing = false;
let pendingQueue: Array<{
  resolve: (token: string) => void;
  reject:  (err: unknown)  => void;
}> = [];

function processQueue(token: string | null, error: unknown = null) {
  pendingQueue.forEach((p) => (token ? p.resolve(token) : p.reject(error)));
  pendingQueue = [];
}

/**
 * Llama a POST /v1/auth/refresh sin body.
 * La cookie httpOnly `sat_refresh` viaja automáticamente gracias a withCredentials.
 * El backend hace rotación: revoca el token viejo, emite un par nuevo y
 * establece una nueva cookie.
 */
async function refreshAccessToken(): Promise<string> {
  const resp = await axios.post<{
    accessToken: string;
    expiresIn: number;
    sessionExpiresAt?: number;
  }>(
    `${API_BASE}/v1/auth/refresh`,
    {},
    { withCredentials: true },
  );
  const { accessToken, expiresIn, sessionExpiresAt } = resp.data;
  if (sessionExpiresAt && sessionExpiresAt * 1000 <= Date.now()) {
    throw new Error('SESSION_EXPIRED');
  }
  useAuthStore.getState().setToken(accessToken, expiresIn, sessionExpiresAt);
  return accessToken;
}

// ── Fábrica de clientes axios ─────────────────────────────────────────────────
const createClient = (baseURL: string): AxiosInstance => {
  const client = axios.create({ baseURL, withCredentials: true });

  // Adjuntar access token a todas las peticiones (salvo login)
  client.interceptors.request.use((config: InternalAxiosRequestConfig) => {
    const path    = config.url ?? '';
    const isLogin = path.includes('/auth/login') || path.includes('/auth/google');
    if (!isLogin) {
      const token = useAuthStore.getState().token;
      if (token) config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  // Manejo de 401: intentar refresh silencioso una sola vez
  client.interceptors.response.use(
    (response) => response,
    async (error) => {
      const original = error.config as InternalAxiosRequestConfig & { _retry?: boolean };
      const path      = original?.url ?? '';
      const isLogin   = path.includes('/auth/login') || path.includes('/auth/google');
      const isRefresh = path.includes('/auth/refresh');
      const isLogout  = path.includes('/auth/logout');
      const status    = error.response?.status;

      // No intentar refresh en rutas de auth o si ya reintentamos
      if (status !== 401 || isLogin || isRefresh || isLogout || original._retry) {
        if (status === 401 && !isLogin && !isRefresh) {
          // Refresh expiró o fue revocado → cerrar sesión
          useAuthStore.getState().logout();
          window.location.replace('/login');
        }
        return Promise.reject(error);
      }

      original._retry = true;

      if (isRefreshing) {
        // Encolar mientras hay un refresh en curso
        return new Promise<string>((resolve, reject) => {
          pendingQueue.push({ resolve, reject });
        }).then((newToken) => {
          original.headers.Authorization = `Bearer ${newToken}`;
          return client(original);
        });
      }

      isRefreshing = true;
      try {
        const newToken = await refreshAccessToken();
        processQueue(newToken);
        original.headers.Authorization = `Bearer ${newToken}`;
        return client(original);
      } catch (refreshErr) {
        processQueue(null, refreshErr);
        useAuthStore.getState().logout();
        window.location.replace('/login');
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
export const reportApi   = createClient(API_BASE);

export const api = authApi;
