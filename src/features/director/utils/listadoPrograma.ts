import type { EstudianteMateria, Materia } from '../../materias/types';
import { NOMBRE_PROGRAMA_DIRECTOR } from '../config/programaDirector';
import { periodoAcademicoDeEstudiante } from './periodoEstudiante';

/**
 * Estudiantes inscritos en el programa (plan) del director, en un período dado.
 */
export function estudiantesDelProgramaEnPeriodo(
  todos: EstudianteMateria[],
  materias: Materia[],
  periodo: string
): EstudianteMateria[] {
  const idMateriaDelPrograma = new Set(
    materias.filter((m) => m.programa === NOMBRE_PROGRAMA_DIRECTOR).map((m) => m.id)
  );

  return todos.filter(
    (e) =>
      idMateriaDelPrograma.has(e.materiaId) &&
      periodoAcademicoDeEstudiante(e) === periodo
  );
}

export function materiaNombre(
  materias: Materia[],
  materiaId: string
): string {
  return materias.find((m) => m.id === materiaId)?.nombre ?? 'Materia';
}
