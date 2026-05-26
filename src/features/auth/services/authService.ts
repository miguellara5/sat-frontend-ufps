import axios from 'axios';
import { authApi } from '../../../lib/axios';
import { API_ENDPOINTS } from '../../../config/apiEndpoints';
import { useAuthStore } from '../../../store/authStore';
import type { User } from '../../../store/authStore';
import { normalizeRol } from '../../../config/roles';

// ── Helpers JWT ───────────────────────────────────────────────────────────────

function parseJwt(token: string) {
  try {
    return JSON.parse(atob(token.split('.')[1]));
  } catch {
    return null;
  }
}

/**
 * Extrae username, rol y nombre directamente del payload del JWT.
 * Claims del backend (NimbusJwtProviderAdapter):
 *   sub      → ObjectId de MongoDB
 *   username → correo / código institucional
 *   roles    → ["DOCENTE"] / ["PSICOLOGO"] / etc.
 */
function extractUserFromToken(token: string): User | null {
  const payload = parseJwt(token);
  if (!payload) return null;
  const roles = payload.roles as string[] | undefined;
  const rol = roles?.[0];
  if (!rol) return null;
  return {
    id:       String(payload.sub ?? ''),
    username: String(payload.username ?? ''),
    rol:      normalizeRol(rol),
    nombre:   String(payload.nombre ?? ''),
  };
}

// ── Servicio de autenticación ─────────────────────────────────────────────────

export const authService = {

  /**
   * Login estudiante: código + documento + contraseña.
   * El backend espera { username, password } en el body.
   * El `documento` se recibe para validación local futura; el `codigo`
   * es el identificador enviado al auth-service como username.
   * Responde con { accessToken, expiresIn } en el body
   * y establece la cookie httpOnly `sat_refresh`.
   */
  loginEstudiante: async (codigo: string, _documento: string, password: string): Promise<void> => {
    const response = await authApi.post<{ accessToken: string; expiresIn: number }>(
      API_ENDPOINTS.auth.login,
      { username: codigo.trim(), password },
    );
    const { accessToken, expiresIn } = response.data;
    const user = extractUserFromToken(accessToken) ?? {
      username: codigo.trim(),
      rol: 'ESTUDIANTE',
    };
    useAuthStore.getState().login(accessToken, user, expiresIn);
  },

  /**
   * Login personal (docente, director, administrativo, etc.): correo + contraseña.
   */
  loginPersonal: async (correo: string, password: string): Promise<void> => {
    const response = await authApi.post<{ accessToken: string; expiresIn: number }>(
      API_ENDPOINTS.auth.login,
      { username: correo.trim(), password },
    );
    const { accessToken, expiresIn } = response.data;
    const user = extractUserFromToken(accessToken) ?? {
      username: correo.trim(),
      rol: 'DOCENTE',
    };
    useAuthStore.getState().login(accessToken, user, expiresIn);
  },

  /**
   * Login con Google OAuth2 (flujo Authorization Code).
   */
  loginWithGoogle: async (code: string, redirectUri: string): Promise<void> => {
    const response = await authApi.post<{ accessToken: string; expiresIn: number }>(
      API_ENDPOINTS.auth.google,
      { code, redirectUri },
    );
    const { accessToken, expiresIn } = response.data;
    const user = extractUserFromToken(accessToken) ?? {
      username: '',
      rol: 'ESTUDIANTE',
    };
    useAuthStore.getState().login(accessToken, user, expiresIn);
  },

  /**
   * Silent refresh al cargar la app.
   * Llama a POST /v1/auth/refresh sin body — la cookie `sat_refresh` viaja sola.
   * Si tiene éxito, hidrata el store con el nuevo access token.
   * Si falla (cookie ausente o expirada), limpia el store y retorna false.
   */
  tryRefresh: async (): Promise<boolean> => {
    try {
      const resp = await axios.post<{ accessToken: string; expiresIn: number }>(
        '/api/v1/auth/refresh',
        {},
        { withCredentials: true },
      );
      const { accessToken, expiresIn } = resp.data;
      const user = extractUserFromToken(accessToken);
      if (!user) {
        useAuthStore.getState().setInitialized();
        return false;
      }
      useAuthStore.getState().login(accessToken, user, expiresIn);
      return true;
    } catch {
      // No hay cookie válida — usuario no autenticado
      useAuthStore.getState().logout();
      useAuthStore.getState().setInitialized();
      return false;
    }
  },

  /**
   * Cierra sesión: llama al backend para revocar el refreshToken en MongoDB
   * y eliminar la cookie. Luego limpia el store local.
   */
  logout: async (): Promise<void> => {
    try {
      await authApi.post(API_ENDPOINTS.auth.logout);
    } catch {
      // Si falla la llamada al backend, cerramos sesión localmente de todas formas
    } finally {
      useAuthStore.getState().logout();
    }
  },
};
