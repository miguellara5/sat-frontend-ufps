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
    const segment = token.split('.')[1];
    if (!segment) return null;
    const base64 = segment.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    const json = new TextDecoder().decode(bytes);
    return JSON.parse(json);
  } catch {
    return null;
  }
}

export function extractUserFromToken(token: string): User | null {
  const payload = parseJwt(token);
  if (!payload) return null;
  const rolesRaw = payload.roles as string[] | undefined;
  const rol = rolesRaw?.[0];
  if (!rol) return null;
  const hasPassword = payload.hasPassword !== false;
  const username = String(payload.username ?? '');
  const codigoRaw = typeof payload.codigo === 'string' ? payload.codigo.trim() : '';
  const codigo = codigoRaw && !codigoRaw.includes('@') ? codigoRaw : undefined;
  const programaRaw = typeof payload.programa === 'string' ? payload.programa.trim() : '';
  const programa = programaRaw || undefined;
  return {
    id:       String(payload.sub ?? ''),
    username,
    email:    username.includes('@') ? username : undefined,
    codigo,
    programa,
    rol:      normalizeRol(rol),
    roles:    rolesRaw.map(normalizeRol),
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

  loginEstudiante: async (codigo: string, documento: string, password: string): Promise<void> => {
    const cleanCodigo = codigo.trim();
    const response = await authApi.post<TokenApiResponse>(
      API_ENDPOINTS.auth.loginStudent,
      { codigo: cleanCodigo, documento: documento.trim(), password },
    );
    const { accessToken, expiresIn, sessionExpiresAt } = response.data;
    applySession(accessToken, expiresIn, sessionExpiresAt, {
      username: cleanCodigo,
      codigo: cleanCodigo,
      rol: 'ESTUDIANTE',
    });
    useAuthStore.getState().updateUser({ codigo: cleanCodigo });
  },

  loginPersonal: async (correo: string, password: string): Promise<void> => {
    const response = await authApi.post<TokenApiResponse>(
      API_ENDPOINTS.auth.loginStaff,
      { email: correo.trim(), password },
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
