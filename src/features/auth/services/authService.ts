import { authApi } from '../../../lib/axios';
import { API_ENDPOINTS } from '../../../config/apiEndpoints';
import { useAuthStore } from '../../../store/authStore';
import type { User } from '../../../store/authStore';

function parseJwt(token: string) {
  try {
    return JSON.parse(atob(token.split('.')[1]));
  } catch {
    return null;
  }
}

/**
 * Datos de prueba locales (alineados con `sat-backend/docker/mongodb/mongo-init.js` cuando aplica).
 * Contraseña común del seed: Admin123!
 */
export const SEED_CREDENTIALS = {
  estudiante: {
    codigo: '20021151935',
    documento: '1090123456',
    password: 'MiClave123!',
  },
  docente: {
    correo: 'docente@ufps.edu.co',
    password: 'MiClave123!',
  },
  director: {
    correo: 'director@ufps.edu.co',
    password: 'MiClave123!',
  },
  administrativo: {
    correo: 'admin@ufps.edu.co',
    password: 'MiClave123!',
  },
} as const;

function mockAccessToken(kind: string) {
  return `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.mock_${kind}`;
}

/** Respuesta real del auth-service: solo tokens; sin campo `user`. */
function extractAccessToken(data: Record<string, unknown>): string | undefined {
  const v = data.accessToken ?? data.access_token;
  return typeof v === 'string' && v.length > 0 ? v : undefined;
}

/**
 * Extrae username, rol y nombre directamente del payload del JWT.
 * Claims del backend (NimbusJwtProviderAdapter):
 *   sub      → ObjectId de MongoDB (id interno)
 *   username → correo institucional
 *   roles    → ["DOCENTE"] / ["PSICOLOGO"] / etc.
 */
function extractUserFromToken(token: string): User | null {
  const payload = parseJwt(token);
  if (!payload) return null;
  const roles = payload.roles as string[] | undefined;
  const rol = roles?.[0];
  if (!rol) return null;
  return {
    id:       (payload.sub as string)      ?? '',
    username: (payload.username as string) ?? '',
    rol,
    nombre:   (payload.nombre as string)   ?? '',
  };
}

function buildCodigoDocumentoBody(codigo: string, _documento: string, password: string) {
  // El backend LoginRequest solo acepta {username, password}.
  // El código del estudiante se envía como username; el documento no es validado aquí.
  return {
    username: codigo.trim(),
    password,
  };
}

/** Rol por defecto si el backend no devuelve `user` (según correo de prueba). */
function defaultUserForCorreo(correo: string): User {
  const c = correo.trim().toLowerCase();
  if (c === SEED_CREDENTIALS.administrativo.correo.toLowerCase()) return { username: correo.trim(), rol: 'VICERRECTOR', nombre: 'Vicerrector' };
  if (c === SEED_CREDENTIALS.director.correo.toLowerCase())       return { username: correo.trim(), rol: 'DIRECTOR',  nombre: 'Director' };
  return { username: correo.trim(), rol: 'DOCENTE', nombre: 'Docente' };
}

export const authService = {
  /**
   * Código + documento + contraseña (`executeByCodigoYDocumento` en el backend).
   */
  loginEstudiante: async (codigo: string, documento: string, password: string) => {
    const defaultUser: User = {
      username: codigo.trim(),
      rol: 'ESTUDIANTE',
      nombre: 'Estudiante',
    };

    try {
      const response = await authApi.post(
        '/auth/login',
        buildCodigoDocumentoBody(codigo, documento, password)
      );
      const raw = response.data as Record<string, unknown>;
      const accessToken = extractAccessToken(raw);
      const refreshToken = (raw.refreshToken ?? raw.refresh_token) as string | undefined;
      const user = (raw.user as User | undefined) ?? extractUserFromToken(accessToken ?? '');
      if (!accessToken) throw new Error('Login sin accessToken');
      useAuthStore.getState().login(accessToken, user || defaultUser, refreshToken);
      return response.data;
    } catch (error) {
      console.warn('loginEstudiante: API failed, checking dev fallback', error);

      const s = SEED_CREDENTIALS.estudiante;
      if (
        codigo.trim() === s.codigo &&
        documento.trim() === s.documento &&
        password.trim() === s.password
      ) {
        const mockUser: User = {
          id: 'seed-estudiante',
          nombre: 'Laura Gómez',
          username: codigo.trim(),
          rol: 'ESTUDIANTE',
        };
        const accessToken = mockAccessToken('estudiante');
        useAuthStore.getState().login(accessToken, mockUser);
        return { accessToken, user: mockUser };
      }

      throw error;
    }
  },

  /**
   * Docente y administrativo: correo + contraseña (`username` en el backend).
   * Usado por la pantalla "Docente / Administrativo".
   */
  loginPersonal: async (correo: string, password: string) => {
    const c = correo.trim();
    const defaultUser = defaultUserForCorreo(c);
    const pw = password.trim();

    try {
      const response = await authApi.post(API_ENDPOINTS.auth.login, { username: c, password: pw });
      const raw = response.data as Record<string, unknown>;
      const accessToken = extractAccessToken(raw);
      const refreshToken = (raw.refreshToken ?? raw.refresh_token) as string | undefined;
      const user = (raw.user as User | undefined) ?? extractUserFromToken(accessToken ?? '');
      if (!accessToken) throw new Error('Login sin accessToken');
      useAuthStore.getState().login(accessToken, user || defaultUser, refreshToken);
      return response.data;
    } catch (error) {
      console.warn('loginPersonal: API failed, checking dev fallback', error);

      const sDoc = SEED_CREDENTIALS.docente;
      if (c.toLowerCase() === sDoc.correo.toLowerCase() && pw === sDoc.password) {
        const mockUser: User = { id: 'seed-docente', nombre: 'Docente Prueba', username: c, rol: 'DOCENTE' };
        const accessToken = mockAccessToken('docente');
        useAuthStore.getState().login(accessToken, mockUser);
        return { accessToken, user: mockUser };
      }

      const sDir = SEED_CREDENTIALS.director;
      if (c.toLowerCase() === sDir.correo.toLowerCase() && pw === sDir.password) {
        const mockUser: User = { id: 'seed-director', nombre: 'Director Plan de Estudios', username: c, rol: 'DIRECTOR' };
        const accessToken = mockAccessToken('director');
        useAuthStore.getState().login(accessToken, mockUser);
        return { accessToken, user: mockUser };
      }

      const sAdm = SEED_CREDENTIALS.administrativo;
      if (c.toLowerCase() === sAdm.correo.toLowerCase() && pw === sAdm.password) {
        const mockUser: User = { id: 'seed-admin', nombre: 'Vicerrector SAT', username: c, rol: 'VICERRECTOR' };
        const accessToken = mockAccessToken('vicerrector');
        useAuthStore.getState().login(accessToken, mockUser);
        return { accessToken, user: mockUser };
      }

      throw error;
    }
  },

  logout: () => {
    useAuthStore.getState().logout();
  },

  /**
   * Login con Google OAuth2 (flujo Authorization Code).
   * El backend valida que el correo sea @ufps.edu.co antes de emitir el JWT.
   */
  loginWithGoogle: async (code: string, redirectUri: string) => {
    const response = await authApi.post(API_ENDPOINTS.auth.google, { code, redirectUri });
    const raw = response.data as Record<string, unknown>;
    const accessToken =
      (raw.accessToken as string | undefined) ?? (raw.access_token as string | undefined);
    if (!accessToken) throw new Error('Login Google sin accessToken');
    const refreshToken = (raw.refreshToken ?? raw.refresh_token) as string | undefined;
    const payload = parseJwt(accessToken);
    const user: User = payload
      ? {
          username: payload.sub ?? '',
          rol: (payload.roles?.[0] as string) ?? 'ESTUDIANTE',
          nombre: payload.nombre,
        }
      : { username: '', rol: 'ESTUDIANTE' };
    useAuthStore.getState().login(accessToken, user, refreshToken);
    return response.data;
  },
};
