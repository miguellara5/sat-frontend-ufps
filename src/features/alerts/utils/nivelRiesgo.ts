/**
 * Nivel de riesgo derivado del código del estudiante cuando el backend no lo provee.
 * Regla única usada tanto para filtrar como para mostrar en la tabla.
 */
export type NivelRiesgo = 'Bajo' | 'Medio' | 'Alto';

export function nivelRiesgoFromCodigo(codigo: string): NivelRiesgo {
  const lastDigit = parseInt(codigo.slice(-1), 10);
  if (Number.isNaN(lastDigit)) return 'Medio';
  if (lastDigit <= 3) return 'Alto';
  if (lastDigit <= 6) return 'Medio';
  return 'Bajo';
}
