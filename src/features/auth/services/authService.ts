import axios from 'axios';
import { authApi } from '../../../lib/axios';
import { API_ENDPOINTS } from '../../../config/apiEndpoints';
import { useAuthStore } from '../../../store/authStore';
import type { User } from '../../../store/authStore';
import { normalizeRol } from '../../../config/roles';

interface TokenApiResponse {
  accessToken: string;
  expiresIn: number;
  sessionExpiresAt?: number;
}

function parseJwt(token: string) {
  try {
    return JSON.parse(atob(token.split('.')[1]));
  } catch {
    return null;
  }
}

function extractUserFromToken(token: string): User | null {
  const payload = parseJwt(token);
  if (!payload) return null;
  const roles = payload.roles as string[] | undefined;
  const rol = roles?.[0];
  if (!rol) return null;
  // Si el claim no viene en el token (tokens antiguos), asumimos que sí tiene contraseña.
  const hasPassword = payload.hasPassword !== false;
  return {
    id:       String(payload.sub ?? ''),
    username: String(payload.username ?? ''),
    rol:      normalizeRol(rol),
    nombre:   String(payload.nombre ?? ''),
    requiresPasswordSetup: !hasPassword,
  };
}

function applySession(
  accessToken: string,
  expiresIn: number,
  sessionExpiresAt: number | undefined,
  fallbackUser?: User,
) {
  const user = extractUserFromToken(accessToken) ?? fallbackUser;
  if (!user) return false;

  if (sessionExpiresAt && sessionExpiresAt * 1000 <= Date.now()) {
    return false;
  }

  useAuthStore.getState().login(accessToken, user, expiresIn, sessionExpiresAt);
  return true;
}

export const authService = {

  loginEstudiante: async (codigo: string, _documento: string, password: string): Promise<void> => {
    const response = await authApi.post<TokenApiResponse>(
      API_ENDPOINTS.auth.login,
      { username: codigo.trim(), password },
    );
    const { accessToken, expiresIn, sessionExpiresAt } = response.data;
    applySession(accessToken, expiresIn, sessionExpiresAt, {
      username: codigo.trim(),
      rol: 'ESTUDIANTE',
    });
    useAuthStore.getState().updateUser({ username: codigo.trim() });
  },

  loginPersonal: async (correo: string, password: string): Promise<void> => {
    const response = await authApi.post<TokenApiResponse>(
      API_ENDPOINTS.auth.login,
      { username: correo.trim(), password },
    );
    const { accessToken, expiresIn, sessionExpiresAt } = response.data;
    applySession(accessToken, expiresIn, sessionExpiresAt, {
      username: correo.trim(),
      rol: 'DOCENTE',
    });
  },

  loginWithGoogle: async (code: string, redirectUri: string): Promise<void> => {
    const response = await authApi.post<TokenApiResponse>(
      API_ENDPOINTS.auth.google,
      { code, redirectUri },
    );
    const { accessToken, expiresIn, sessionExpiresAt } = response.data;
    applySession(accessToken, expiresIn, sessionExpiresAt, {
      username: '',
      rol: 'DOCENTE', // fallback — el JWT siempre contiene el rol real
    });
  },

  tryRefresh: async (): Promise<boolean> => {
    try {
      const resp = await axios.post<TokenApiResponse>(
        '/api/v1/auth/refresh',
        {},
        { withCredentials: true },
      );
      const { accessToken, expiresIn, sessionExpiresAt } = resp.data;
      const ok = applySession(accessToken, expiresIn, sessionExpiresAt);
      if (!ok) {
        useAuthStore.getState().logout();
        return false;
      }
      return true;
    } catch {
      useAuthStore.getState().logout();
      return false;
    }
  },

  logout: async (): Promise<void> => {
    try {
      await authApi.post(API_ENDPOINTS.auth.logout);
    } catch {
      // cerrar sesión local aunque falle el backend
    } finally {
      useAuthStore.getState().logout();
    }
  },

  /**
   * Solicita el envío del correo de restablecimiento de contraseña.
   * El backend nunca revela si el correo existe o no en el sistema.
   */
  forgotPassword: async (email: string): Promise<void> => {
    await authApi.post(API_ENDPOINTS.auth.forgotPassword, { email: email.trim() });
  },

  /** Completa el restablecimiento de contraseña usando el token recibido por correo. */
  resetPassword: async (token: string, newPassword: string): Promise<void> => {
    await authApi.post(API_ENDPOINTS.auth.resetPassword, { token, newPassword });
  },
};
