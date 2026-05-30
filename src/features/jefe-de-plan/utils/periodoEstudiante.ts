import type { EstudianteMateria } from '../../materias/types';
import { PERIODOS_PROGRAMA, type PeriodoPrograma } from '../config/programaJefeDePlan';

/**
 * Asigna un período académico de forma determinista (mock) para simular
 * historial por semestre sin duplicar todo el JSON.
 */
export function periodoAcademicoDeEstudiante(e: EstudianteMateria): PeriodoPrograma {
  const n = parseInt(e.id.replace(/\D/g, ''), 10) || 0;
  return PERIODOS_PROGRAMA[n % PERIODOS_PROGRAMA.length] ?? PERIODOS_PROGRAMA[0];
}
