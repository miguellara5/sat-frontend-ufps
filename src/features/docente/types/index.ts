/**
 * @module docente/types
 *
 * Tipado estricto basado en:
 *   - CONTRATO_APIS.yaml (esquemas oficiales del backend)
 *   - Gaps identificados (ver GAPS.md)
 *
 * Convención de sufijos:
 *   - `API`  → refleja exactamente el esquema de CONTRATO_APIS.yaml
 *   - `UI`   → modelo transformado para la capa de presentación
 */

// ─── Schemas de API (CONTRATO_APIS.yaml) ─────────────────────────────────────

/**
 * Docente proveniente del SIA Oracle.
 * Endpoint: GET /api/v1/sia/teachers/{codigo}
 *
 * @gap departamento, titulo, categoriaDocente — no están en el schema del Swagger.
 */
export interface DocenteSiaAPI {
  codigo: string;
  documento: string;
  nombre: string;
  apellido: string;
  correo: string;
  esActivo: boolean;
}

/**
 * Materia/curso del SIA Oracle.
 * Endpoints:
 *   - GET /api/v1/sia/teachers/{codigo}/courses
 *   - GET /api/v1/sia/programs/{programa}/semesters/{semestre}/courses
 *
 * @gap horario: puede ser null o vacío — el SIA Oracle no siempre lo expone.
 */
export interface CursoSiaAPI {
  codigo: string;
  nombre: string;
  creditos: number;
  semestre: string;   // "1" a "N", número de semestre del plan de estudios
  grupo: string;
  horario?: string;   // GAP: nullable, no garantizado
  codigoDocente?: string;
}

/**
 * Estudiante matriculado en un grupo específico.
 * Endpoint: GET /api/v1/sia/teachers/{codCarMat}/courses/{codMatMat}/group/{grupo}/students
 *
 * @gap ac012 usa "S"/"N" (string), no boolean.
 * @gap asistencia_porcentaje es nullable — el SIA Oracle no siempre lo expone.
 * @gap riesgo numérico (0-5), semestre cursado, teléfono, dirección — NO están en este schema.
 */
export interface EstudianteEnCursoAPI {
  codigo: string;
  documento: string;
  nombre: string;
  apellido: string;
  correo?: string;
  programa: string;
  estado: string;
  ac012: 'S' | 'N';                  // string, no boolean
  asistencia_porcentaje: number | null; // nullable, 0–100
}

/**
 * Respuesta paginada de estudiantes en un grupo.
 * Endpoint: GET /api/v1/sia/teachers/{codCarMat}/courses/{codMatMat}/group/{grupo}/students
 */
export interface PaginaEstudiantesAPI {
  totalPaginas: number;
  estudiantes: EstudianteEnCursoAPI[];
}

/**
 * Perfil completo de estudiante desde el SIA.
 * Endpoint: GET /api/v1/sia/students/{codigo}
 *
 * @gap riesgo: número (0-5) — presente en implementación real del backend pero
 *             NO documentado en el schema EstudianteSia del Swagger.
 * @gap ac012: boolean — la API parece retornarlo así en este endpoint,
 *             pero el Swagger lo documenta solo en EstudianteEnCurso como "S"/"N".
 * @gap telefono, direccion, fechaIngreso — no están en ningún schema del Swagger.
 */
export interface EstudianteSiaPerfilAPI {
  codigo: string;
  nombre: string;
  apellido: string;
  correo: string;
  programa: string;
  ac012: boolean;    // GAP: boolean aquí vs "S"/"N" en EstudianteEnCurso
  riesgo: number;    // GAP: 0–5, no documentado en el schema oficial
  estado: string;
}

/**
 * Registro de materia matriculada actualmente por el estudiante.
 * Endpoint: GET /api/v1/sia/students/{codigo}/enrollments
 */
export interface MatriculaEstudianteAPI {
  codigo: string;
  nombre: string;
  creditos: number;
  grupo: string;
  docente?: string;
}

/**
 * Registro del historial académico (notas) del estudiante.
 * Endpoint: GET /api/v1/sia/students/{codigo}/academic-history
 *
 * @gap periodo (YYYY-S), notaFinal, estado ('Aprobado'/'Reprobado') —
 *     presentes en el historial real pero NO en el schema HistorialAcademico del Swagger.
 */
export interface HistorialAcademicoAPI {
  codigoMateria: string;
  nombre: string;
  creditos: number;
  // GAP: los siguientes campos son inferidos de la implementación real
  periodo?: string;     // "2025-1"
  notaFinal?: number;   // 0.0 – 5.0
  estado?: string;      // "Aprobado" | "Reprobado" | "Cancelado"
}

/**
 * Registro de bitácora de seguimiento.
 * Endpoint: GET /api/v1/binnacle/{codigoEstudiante}
 */
export interface BitacoraRegistroAPI {
  id: string;
  codigoEstudiante?: string;
  // Campos de la implementación real (legacy field names):
  student?: string;  // alias de codigoEstudiante en algunas versiones
  texto?: string;
  text?: string;     // alias de texto
  rol?: string;
  role?: string;     // alias de rol
  fechaRegistro?: string;
  createdAt?: string;
  fecha?: string;
}

// ─── Modelos de UI ───────────────────────────────────────────────────────────

/**
 * Niveles de riesgo para el semáforo visual.
 *
 * @gap La clasificación 'Crítico' | 'Moderado' | 'Leve' NO proviene de ningún
 *     endpoint del Swagger. Solo 'AC012' o null pueden derivarse de la API.
 *     Los valores 'Crítico', 'Moderado', 'Leve' requieren el campo `riesgo`
 *     numérico (0-5) que no está documentado en el contrato oficial.
 */
export type NivelRiesgoDocente = 'Crítico' | 'Moderado' | 'Leve' | 'AC012' | null;

/**
 * Derivar NivelRiesgo desde los campos de la API.
 * Cuando el backend entregue `riesgo` numérico documentado, esta función
 * puede actualizarse. Por ahora usa el campo `riesgo` no documentado.
 */
export function calcularNivelRiesgoDocente(
  riesgo: number,
  esAc012: boolean,
): NivelRiesgoDocente {
  if (esAc012) return 'AC012';
  if (riesgo >= 4) return 'Crítico';
  if (riesgo >= 2) return 'Moderado';
  if (riesgo >= 1) return 'Leve';
  return null;
}

/**
 * Categorías de riesgo para la postulación al programa SAT.
 * Definidas internamente — no provienen del Swagger.
 */
export type CategoriaRiesgo = 'Académico' | 'Económico' | 'Individual' | 'Institucional';

/** Estado de una postulación en el store local (Zustand) */
export type EstadoPostulacion = 'PENDIENTE' | 'APROBADA' | 'RECHAZADA';

/** Representación UI de un estudiante en la tabla del grupo */
export interface EstudianteGrupoUI {
  codigo: string;
  nombres: string;
  apellidos: string;
  correo?: string;
  programa: string;
  estado: string;
  esAc012: boolean;              // derivado de ac012 === 'S'
  asistencia: number | null;     // de asistencia_porcentaje (GAP: nullable)
  nivelRiesgo: NivelRiesgoDocente;
}

/** Representación UI de un curso del docente, con clave de ruta */
export interface CursoDocenteUI {
  codigo: string;
  nombre: string;
  creditos: number;
  semestre: string;
  grupo: string;
  horario?: string;
  programa: string;    // carrera (código de programa)
  materiaKey: string;  // formato "{programa}_{codigo}_{grupo}" para la ruta
}

// ─── Configuración de estilos de semáforo ────────────────────────────────────

export const NIVEL_RIESGO_DOCENTE_CONFIG: Record<
  NonNullable<NivelRiesgoDocente> | 'SinRiesgo',
  { bg: string; text: string; border: string; dot: string; label: string }
> = {
  Crítico:   { bg: 'bg-red-100',    text: 'text-red-700',    border: 'border-red-200',    dot: 'bg-red-500',    label: 'Crítico'    },
  Moderado:  { bg: 'bg-amber-100',  text: 'text-amber-700',  border: 'border-amber-200',  dot: 'bg-amber-500',  label: 'Moderado'   },
  Leve:      { bg: 'bg-yellow-100', text: 'text-yellow-700', border: 'border-yellow-200', dot: 'bg-yellow-400', label: 'Leve'       },
  AC012:     { bg: 'bg-gray-200',   text: 'text-gray-700',   border: 'border-gray-300',   dot: 'bg-gray-500',   label: 'AC012'      },
  SinRiesgo: { bg: 'bg-green-100',  text: 'text-green-700',  border: 'border-green-200',  dot: 'bg-green-500',  label: 'Sin riesgo' },
};
