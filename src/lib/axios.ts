import axios from 'axios';
import type { AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { useAuthStore } from '../store/authStore';

const createClient = (baseURL: string): AxiosInstance => {
  const client = axios.create({
    baseURL,
  });

  client.interceptors.request.use((config: InternalAxiosRequestConfig) => {
    const token = useAuthStore.getState().token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  client.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response?.status === 401) {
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
