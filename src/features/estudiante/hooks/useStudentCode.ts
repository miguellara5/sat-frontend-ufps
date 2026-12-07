import { useAuthStore, type User } from '../../../store/authStore';

/**
 * Resuelve el código SIA del estudiante autenticado a partir del claim `codigo` del JWT.
 * Nunca devuelve un correo electrónico (por ejemplo tras `/auth/refresh` donde `username` es el correo).
 */
export function resolveStudentCode(
  user: Pick<User, 'codigo' | 'username'> | null | undefined,
): string {
  const claimCodigo = typeof user?.codigo === 'string' ? user.codigo.trim() : '';
  if (claimCodigo && !claimCodigo.includes('@')) {
    return claimCodigo;
  }

  const fallbackUsername = typeof user?.username === 'string' ? user.username.trim() : '';
  if (fallbackUsername && !fallbackUsername.includes('@') && /^\d+$/.test(fallbackUsername)) {
    return fallbackUsername;
  }

  return '';
}

export function useStudentCode(): string {
  const user = useAuthStore((s) => s.user);
  return resolveStudentCode(user);
}
