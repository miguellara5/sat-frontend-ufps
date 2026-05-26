import { esJefeDePlan } from '../../../config/roles';

export { esJefeDePlan };

export function postulacionesListPath(rol: string): string {
  if (esJefeDePlan(rol)) return '/director/postulaciones';
  return '/director/postulaciones';
}

export function directorInicioPath(): string {
  return '/director/inicio';
}

export function estudiantePerfilPath(rol: string, studentCode: string, materiaId = '0'): string {
  if (esJefeDePlan(rol)) {
    return `/director/materias/${materiaId}/estudiante/${studentCode}`;
  }
  if (rol === 'PSICOLOGO') {
    return `/dashboard/estudiante/${studentCode}`;
  }
  return `/materias/${materiaId}/estudiante/${studentCode}`;
}
