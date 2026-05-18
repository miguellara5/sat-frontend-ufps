import { authApi } from '../../../lib/axios';
import { useAuthStore } from '../../../store/authStore';

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
}

export const perfilService = {
  /**
   * Cambia la contraseña del usuario autenticado.
   * Endpoint esperado: PUT /api/auth/me/password
   * Si no existe en el backend actual, lanza error controlado para mostrarlo en la UI.
   */
  changePassword: async (payload: ChangePasswordPayload): Promise<void> => {
    await authApi.patch('/auth/me/password', payload);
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
