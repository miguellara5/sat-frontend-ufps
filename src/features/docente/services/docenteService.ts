/**
 * @module docente/services/docenteService
 *
 * Servicio de API para el Rol Docente — SIA Integration Service.
 *
 * Endpoints utilizados (CONTRATO_APIS.yaml):
 *   GET /api/v1/sia/teachers/{codigo}
 *   GET /api/v1/sia/teachers/email/{email}
 *   GET /api/v1/sia/teachers/{codigo}/courses
 *   GET /api/v1/sia/teachers/{codigo}/students
 *   GET /api/v1/sia/teachers/{codCarMat}/courses/{codMatMat}/group/{grupo}/students
 *   GET /api/v1/sia/teachers/{codCarMat}/courses/{codMatMat}/group/{grupo}/students/ac012
 *   GET /api/v1/sia/teachers/{codigo}/courses/semester/{semestre}
 */
import { siaApi } from '../../../lib/axios';
import type {
  DocenteSiaAPI,
  CursoSiaAPI,
  EstudianteEnCursoAPI,
  PaginaEstudiantesAPI,
} from '../types';

export const docenteService = {
  /**
   * Obtiene el perfil del docente por código de empleado SIA.
   * GET /api/v1/sia/teachers/{codigo}
   */
  getPerfil: (codigo: string) =>
    siaApi.get<DocenteSiaAPI>(`/api/v1/sia/teachers/${encodeURIComponent(codigo)}`),

  /**
   * Obtiene el perfil del docente por correo institucional.
   * GET /api/v1/sia/teachers/email/{email}
   */
  getPerfilByEmail: (email: string) =>
    siaApi.get<DocenteSiaAPI>(`/api/v1/sia/teachers/email/${encodeURIComponent(email)}`),

  /**
   * Lista todos los cursos asignados al docente en el semestre activo.
   * GET /api/v1/sia/teachers/{codigo}/courses
   */
  getCursos: (codigo: string) =>
    siaApi.get<CursoSiaAPI[]>(`/api/v1/sia/teachers/${encodeURIComponent(codigo)}/courses`),

  /**
   * Cursos del docente filtrados por semestre del plan.
   * GET /api/v1/sia/teachers/{codigo}/courses/semester/{semestre}
   */
  getCursosPorSemestre: (codigo: string, semestre: string) =>
    siaApi.get<CursoSiaAPI[]>(
      `/api/v1/sia/teachers/${encodeURIComponent(codigo)}/courses/semester/${semestre}`,
    ),

  /**
   * Todos los estudiantes del docente (consolidado de todos sus grupos).
   * GET /api/v1/sia/teachers/{codigo}/students
   */
  getTodosEstudiantes: (codigo: string) =>
    siaApi.get<EstudianteEnCursoAPI[]>(
      `/api/v1/sia/teachers/${encodeURIComponent(codigo)}/students`,
    ),

  /**
   * Estudiantes de un grupo específico con paginación.
   * GET /api/v1/sia/teachers/{codCarMat}/courses/{codMatMat}/group/{grupo}/students
   *
   * @param carrera  Código de la carrera/programa (codCarMat)
   * @param materia  Código de la materia (codMatMat)
   * @param grupo    Número de grupo
   * @param pagina   Página (desde 0, default 0)
   * @param tamano   Registros por página (default 50, máx 100)
   */
  getEstudiantesGrupo: (
    carrera: string,
    materia: string,
    grupo: string,
    pagina = 0,
    tamano = 50,
  ) =>
    siaApi.get<PaginaEstudiantesAPI>(
      `/api/v1/sia/teachers/${carrera}/courses/${materia}/group/${grupo}/students`,
      { params: { pagina, tamano } },
    ),

  /**
   * Solo los estudiantes AC012 de un grupo.
   * GET /api/v1/sia/teachers/{codCarMat}/courses/{codMatMat}/group/{grupo}/students/ac012
   */
  getEstudiantesAc012Grupo: (carrera: string, materia: string, grupo: string) =>
    siaApi.get<EstudianteEnCursoAPI[]>(
      `/api/v1/sia/teachers/${carrera}/courses/${materia}/group/${grupo}/students/ac012`,
    ),
};
