export interface EstadoEstudianteDisplay {
  label: 'Activo' | 'Inactivo' | 'Sin dato';
  badgeClass: string;
  tone: 'active' | 'inactive' | 'unknown';
}

const UNKNOWN_STATES = new Set([
  'NO PROPORCIONADO',
  'NO_PROPORCIONADO',
  'DESCONOCIDO',
  'SIN DATO',
  'SIN_DATO',
  'N/A',
  'NA',
  'NULL',
  '-',
  '--',
]);

/**
 * Resuelve la etiqueta y estilo del estado activo de un estudiante.
 * - `activo === null` (o estado desconocido / "no proporcionado"): "Sin dato".
 * - `activo === true`: "Activo".
 * - `activo === false`: "Inactivo".
 */
export function getEstadoEstudianteDisplay(
  activo?: boolean | null,
  estado?: string | null,
): EstadoEstudianteDisplay {
  if (activo === true) {
    return { label: 'Activo', badgeClass: 'bg-green-100 text-green-700', tone: 'active' };
  }
  if (activo === false) {
    return { label: 'Inactivo', badgeClass: 'bg-gray-100 text-gray-600', tone: 'inactive' };
  }
  if (activo === null) {
    return { label: 'Sin dato', badgeClass: 'bg-gray-100 text-gray-500', tone: 'unknown' };
  }

  const clean = (estado ?? '').trim().replace(/\s+/g, ' ').toUpperCase();
  if (!clean || UNKNOWN_STATES.has(clean)) {
    return { label: 'Sin dato', badgeClass: 'bg-gray-100 text-gray-500', tone: 'unknown' };
  }
  if (
    clean.startsWith('NO MATRICUL') ||
    clean.startsWith('NO_MATRICUL') ||
    clean.includes('INACTIV') ||
    clean.includes('RETIRAD') ||
    clean === 'CANCELADO' ||
    clean === 'CANCELADA' ||
    clean.includes('EGRESAD') ||
    clean.includes('GRADUAD') ||
    clean.includes('SUSPENDID') ||
    clean.includes('EXCLUID') ||
    clean.includes('APLAZAD')
  ) {
    return { label: 'Inactivo', badgeClass: 'bg-gray-100 text-gray-600', tone: 'inactive' };
  }
  if (clean.includes('MATRICUL') || clean === 'ACTIVO' || clean === 'ACTIVA') {
    return { label: 'Activo', badgeClass: 'bg-green-100 text-green-700', tone: 'active' };
  }
  return { label: 'Inactivo', badgeClass: 'bg-gray-100 text-gray-600', tone: 'inactive' };
}
