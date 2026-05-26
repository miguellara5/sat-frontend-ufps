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
  ADMIN:        'ADMIN',
} as const;

/** Roles legacy → rol canónico (migración; VICERRECTOR ya es rol propio). */
const ALIAS_JEFE_DE_PLAN = new Set(['DIRECTOR', 'COORDINADOR']);

export function normalizeRol(rol: string | undefined | null): string {
  if (!rol) return '';
  const upper = rol.trim().toUpperCase();
  if (ALIAS_JEFE_DE_PLAN.has(upper)) return ROLES.JEFE_DE_PLAN;
  return upper;
}

export function esJefeDePlan(rol: string | undefined | null): boolean {
  return normalizeRol(rol) === ROLES.JEFE_DE_PLAN;
}
