/**
 * @module docente/services/estudianteDocenteService
 *
 * Servicio de API para consultar el perfil y datos académicos de estudiantes
 * en el contexto del Rol Docente.
 *
 * Endpoints utilizados (CONTRATO_APIS.yaml):
 *   GET /api/v1/sia/students/{codigo}               → perfil SIA
 *   GET /api/v1/sia/students/{codigo}/enrollments   → materias matriculadas
 *   GET /api/v1/sia/students/{codigo}/academic-history → historial académico
 *   GET /api/v1/binnacle/{codigoEstudiante}          → bitácora de seguimiento
 */
import { siaApi, followupApi } from '../../../lib/axios';
import type {
  EstudianteSiaPerfilAPI,
  MatriculaEstudianteAPI,
  HistorialAcademicoAPI,
  BitacoraRegistroAPI,
} from '../types';

export const estudianteDocenteService = {
  /**
   * Perfil completo del estudiante desde SIA Oracle.
   * GET /api/v1/sia/students/{codigo}
   *
   * @gap El schema EstudianteSia en el Swagger no documenta los campos
   *     `riesgo` (0-5) ni `ac012` boolean. La implementación real del backend
   *     sí los retorna. Ver GAPS.md.
   */
  getPerfil: (codigo: string) =>
    siaApi.get<EstudianteSiaPerfilAPI>(`/api/v1/sia/students/${encodeURIComponent(codigo)}`),

  /**
   * Materias actualmente matriculadas por el estudiante.
   * GET /api/v1/sia/students/{codigo}/enrollments
   */
  getMateriasMatriculadas: (codigo: string) =>
    siaApi.get<MatriculaEstudianteAPI[]>(
      `/api/v1/sia/students/${encodeURIComponent(codigo)}/enrollments`,
    ),

  /**
   * Historial académico completo (todas las materias cursadas con notas).
   * GET /api/v1/sia/students/{codigo}/academic-history
   *
   * @gap El schema HistorialAcademico en el Swagger no documenta `periodo`,
   *     `notaFinal` ni `estado`. Ver GAPS.md.
   */
  getHistorialAcademico: (codigo: string) =>
    siaApi.get<HistorialAcademicoAPI[]>(
      `/api/v1/sia/students/${encodeURIComponent(codigo)}/academic-history`,
    ),

  /**
   * Historial de seguimiento del estudiante desde el servicio de bitácora.
   * GET /api/v1/binnacle/{codigoEstudiante}
   */
  getBitacora: (codigo: string) =>
    followupApi.get<BitacoraRegistroAPI[]>(
      `/api/v1/binnacle/${encodeURIComponent(codigo)}`,
    ),
};

// ─── Helpers de normalización ─────────────────────────────────────────────────

/** Extrae el texto de un registro de bitácora (soporta field aliases) */
export function textoRegistro(r: BitacoraRegistroAPI): string {
  return r.texto ?? r.text ?? '';
}

/** Extrae el rol de un registro de bitácora (soporta field aliases) */
export function rolRegistro(r: BitacoraRegistroAPI): string {
  return r.rol ?? r.role ?? '—';
}

/** Extrae la fecha de un registro de bitácora (soporta field aliases) */
export function fechaRegistro(r: BitacoraRegistroAPI): string | undefined {
  return r.fechaRegistro ?? r.createdAt ?? r.fecha;
}
