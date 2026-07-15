/**
 * Servicio frontend para la gestión administrativa de usuarios.
 * Llama a /api/auth/admin/** (requiere rol JEFE_DE_PLAN con JWT).
 */
import { authApi } from '../../../lib/axios';

export interface AdminUser {
  id: string;
  nombre: string;
  apellido: string;
  correo: string;
  /** Una misma persona puede tener varios roles a la vez (ej. Docente y Estudiante). */
  roles: string[];
  estado: boolean;
  codigoSia?: string | null;
  carrera?: string | null;
  semestre?: number | null;
}

export interface CrearUsuarioPayload {
  nombre: string;
  apellido: string;
  correo: string;
  password: string;
  roles: string[];
  codigoSia?: string;
  carrera?: string;
  semestre?: number;
}

export const adminService = {
  async listarUsuarios(): Promise<AdminUser[]> {
    const r = await authApi.get<AdminUser[]>('/auth/admin/usuarios');
    return r.data;
  },

  async listarRoles(): Promise<string[]> {
    const r = await authApi.get<string[]>('/auth/admin/roles');
    return r.data;
  },

  async crearUsuario(payload: CrearUsuarioPayload): Promise<AdminUser> {
    const r = await authApi.post<AdminUser>('/auth/admin/usuarios', payload);
    return r.data;
  },

  async toggleEstado(id: string): Promise<void> {
    await authApi.patch(`/auth/admin/usuarios/${id}/estado`);
  },

  async cambiarRoles(id: string, roles: string[]): Promise<void> {
    await authApi.patch(`/auth/admin/usuarios/${id}/rol`, { roles });
  },

  async cambiarPassword(id: string, password: string): Promise<void> {
    await authApi.patch(`/auth/admin/usuarios/${id}/password`, { password });
  },

  async eliminarUsuario(id: string): Promise<void> {
    await authApi.delete(`/auth/admin/usuarios/${id}`);
  },
};
