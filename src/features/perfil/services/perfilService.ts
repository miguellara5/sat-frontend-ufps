import { authApi } from '../../../lib/axios';
import { useAuthStore } from '../../../store/authStore';

export interface ChangePasswordPayload {
  /** Vacío/omitido cuando el usuario todavía no tiene contraseña (primer login con Google). */
  currentPassword?: string;
  newPassword: string;
}

interface ChangePasswordApiResponse {
  accessToken: string;
  expiresIn: number;
  sessionExpiresAt?: number;
}

export const perfilService = {
  /**
   * Cambia (o establece por primera vez) la contraseña del usuario autenticado.
   * Endpoint: PATCH /api/auth/me/password
   * El backend re-emite un nuevo par de tokens (la sesión anterior queda invalidada
   * por seguridad), así que la sesión local se actualiza con la respuesta.
   */
  changePassword: async (payload: ChangePasswordPayload): Promise<void> => {
    const response = await authApi.patch<ChangePasswordApiResponse>('/auth/me/password', payload);
    const { accessToken, expiresIn, sessionExpiresAt } = response.data;
    if (accessToken) {
      useAuthStore.getState().setToken(accessToken, expiresIn, sessionExpiresAt);
      useAuthStore.getState().updateUser({ requiresPasswordSetup: false });
    }
  },

  /**
   * Actualiza datos de perfil (nombre, apellido, correo) en el backend
   * y refleja el cambio en el store local.
   * Endpoint esperado: PATCH /api/auth/me
   */
  updateProfile: async (data: { nombre?: string; apellido?: string; email?: string }) => {
    const response = await authApi.patch('/auth/me', data);
    useAuthStore.getState().updateUser(data);
    return response.data;
  },
};
