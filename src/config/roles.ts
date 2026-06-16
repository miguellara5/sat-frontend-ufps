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

export function normalizeRol(rol: string | undefined | null): string {
  if (!rol) return '';
  return rol.trim().toUpperCase();
}

export function esJefeDePlan(rol: string | undefined | null): boolean {
  return normalizeRol(rol) === ROLES.JEFE_DE_PLAN;
}
