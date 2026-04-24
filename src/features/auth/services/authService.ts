import { apiClient, authApi } from '../../../lib/axios';
import { useAuthStore } from '../../../store/authStore';
import type { User, UserRole } from '../../../store/authStore';

function parseJwt(token: string): { sub: string; roles: UserRole[]; exp: number } | null {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return {
      sub: payload.sub ?? '',
      roles: payload.roles ?? [],
      exp: payload.exp ?? 0,
    };
  } catch {
    return null;
  }
}

function extractAccessToken(data: Record<string, unknown>): string | undefined {
  const v = data.accessToken ?? data.access_token;
  return typeof v === 'string' && v.length > 0 ? v : undefined;
}

export const authService = {
  /** Login para administradores/personal SAT (correo + contraseña). */
  login: async (username: string, password: string) => {
    const response = await apiClient.post('/api/v1/auth/login', { username, password });
    const { accessToken, refreshToken } = response.data;
    const payload = parseJwt(accessToken);
    const user: User = payload
      ? { sub: payload.sub, roles: payload.roles, exp: payload.exp, username, rol: payload.roles[0] }
      : { sub: username, roles: [], username };
    useAuthStore.getState().login(accessToken, refreshToken ?? '', user);
    return response.data;
  },

  /** Login para estudiantes (código + documento + contraseña). */
  loginEstudiante: async (codigo: string, documento: string, password: string) => {
    const response = await authApi.post('/auth/login', { codigo: codigo.trim(), documento: documento.trim(), password });
    const raw = response.data as Record<string, unknown>;
    const accessToken = extractAccessToken(raw);
    if (!accessToken) throw new Error('Login sin accessToken');
    const user = (raw.user as User | undefined) ?? {
      username: codigo.trim(),
      rol: 'ESTUDIANTE',
      roles: ['ESTUDIANTE' as UserRole],
      sub: codigo.trim(),
    };
    useAuthStore.getState().login(accessToken, '', user);
    return response.data;
  },

  /** Login para docentes / personal administrativo (correo + contraseña). */
  loginPersonal: async (correo: string, password: string) => {
    const response = await authApi.post('/auth/login', { username: correo.trim(), password });
    const raw = response.data as Record<string, unknown>;
    const accessToken = extractAccessToken(raw);
    if (!accessToken) throw new Error('Login sin accessToken');
    const user = (raw.user as User | undefined) ?? {
      username: correo.trim(),
      rol: 'DOCENTE',
      roles: ['DOCENTE' as UserRole],
      sub: correo.trim(),
    };
    useAuthStore.getState().login(accessToken, '', user);
    return response.data;
  },

  /**
   * Login con Google OAuth2 (flujo Authorization Code).
   * El backend valida que el correo sea @ufps.edu.co antes de emitir el JWT.
   */
  loginWithGoogle: async (code: string, redirectUri: string) => {
    const response = await apiClient.post('/api/auth/google', { code, redirectUri });
    const raw = response.data as Record<string, unknown>;
    const accessToken = extractAccessToken(raw) ?? (raw.accessToken as string);
    if (!accessToken) throw new Error('Login Google sin accessToken');
    const refreshToken = (raw.refreshToken as string | undefined) ?? '';
    const payload = parseJwt(accessToken);
    const user: User = payload
      ? { sub: payload.sub, roles: payload.roles, exp: payload.exp, rol: payload.roles[0] }
      : { sub: '', roles: [] };
    useAuthStore.getState().login(accessToken, refreshToken, user);
    return response.data;
  },

  logout: () => {
    useAuthStore.getState().logout();
  },
};


