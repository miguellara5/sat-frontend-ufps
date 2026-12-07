/**
 * Roles del sistema SAT (deben coincidir con auth-service UserRole).
 */
export const ROLES = {
  JEFE_DE_PLAN: 'JEFE_DE_PLAN',
  DOCENTE:      'DOCENTE',
  PSICOLOGO:    'PSICOLOGO',
  MEDICO:       'MEDICO',
  ESTUDIANTE:   'ESTUDIANTE',
  VICERRECTOR:  'VICERRECTOR',
} as const;

/**
 * Roles permitidos en el CRUD administrativo de /admin/usuarios.
 */
export const ADMIN_MANAGED_ROLES = [
  ROLES.VICERRECTOR,
  ROLES.PSICOLOGO,
  ROLES.MEDICO,
] as const;

const ADMIN_MANAGED_ROLE_SET = new Set<string>(ADMIN_MANAGED_ROLES);

export function normalizeRol(rol: string | undefined | null): string {
  if (!rol) return '';
  return rol.trim().toUpperCase();
}

export function isAdminManagedRole(rol: string | undefined | null): boolean {
  return ADMIN_MANAGED_ROLE_SET.has(normalizeRol(rol));
}

export function isAdminManagedUser(roles: readonly string[] | undefined | null): boolean {
  return Array.isArray(roles) && roles.length > 0 && roles.every((r) => isAdminManagedRole(r));
}

export function esJefeDePlan(rol: string | undefined | null): boolean {
  return normalizeRol(rol) === ROLES.JEFE_DE_PLAN;
}
