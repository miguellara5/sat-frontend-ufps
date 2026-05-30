import { siaApi } from '../../../lib/axios';
import type { Materia, EstudianteMateria, NivelRiesgo } from '../types';

// ── Tipos internos de la API SIA ─────────────────────────────────────────────

interface DocenteSia {
  codigo: string;
  documento: string;
  nombre: string;
  apellido: string;
  correo: string;
  esActivo: boolean;
}

interface CursoSia {
  codCarMat: string;
  codigo: string;
  nombre: string;
  creditos: number;
  semestre: number;
  grupo: string;
  horario: string;
  codigoDocente: string;
  numAlumMatriculados?: number;
}

interface EstudianteEnCurso {
  codigo: string;
  documento: string;
  nombre: string;
  apellido: string;
  correo: string;
  programa: string;
  estado: string;
  ac012: 'S' | 'N';
  /** Promedio acumulado devuelto por el mock-sia (campo enriquecido) */
  promedio?: number;
  cancelaciones?: number;
  semestreActual?: number;
  /** Flag AC-012 como booleano (campo enriquecido por el mock-sia) */
  esAc012?: boolean;
}

interface PaginaEstudiantes {
  totalPaginas: number;
  estudiantes: EstudianteEnCurso[];
}

// ── Helpers de mapeo ─────────────────────────────────────────────────────────

const CODCAR_TO_PROGRAMA: Record<string, string> = {
  '2116': 'ADMINISTRACIÓN DE EMPRESAS',
  '2117': 'CONTADURÍA PÚBLICA',
  '2118': 'INGENIERÍA DE SISTEMAS',
  '2119': 'INGENIERÍA CIVIL',
  '2120': 'INGENIERÍA ELECTRÓNICA',
  '2121': 'INGENIERÍA INDUSTRIAL',
};

function cursoToMateria(c: CursoSia): Materia {
  return {
    id:               `${c.codCarMat}-${c.codigo}-${c.grupo}`,
    codigo:           c.codigo,
    nombre:           c.nombre,
    grupo:            c.grupo,
    programa:         CODCAR_TO_PROGRAMA[c.codCarMat] ?? c.codCarMat,
    totalEstudiantes: c.numAlumMatriculados ?? 0,
    semestre:         '2026-I',
    docenteId:        c.codigoDocente,
  };
}

function estudianteEnCursoToEstudianteMateria(
  e: EstudianteEnCurso,
  materiaId: string,
): EstudianteMateria {
  const esAc012 = e.esAc012 ?? e.ac012 === 'S';
  const nivelRiesgo = calcularNivelRiesgoEnriquecido(
    e.promedio ?? 0,
    esAc012,
    e.cancelaciones ?? 0,
    e.semestreActual ?? 1,
  );

  // El codCarMat es el primer segmento del materiaId (ej. "2118-070200-1" → "2118")
  const codPrograma = materiaId.split('-')[0];

  return {
    id:              e.codigo,
    codigo:          e.codigo,
    apellidos:       e.apellido,
    nombres:         e.nombre,
    nivelRiesgo,
    esAc012,
    materiaId,
    estadoMatricula: e.estado,
    codPrograma,
  };
}

function calcularPenalidad(cancelaciones: number, semestreActual: number): number {
  const sem = Math.max(semestreActual, 1);
  return (cancelaciones / sem) * 0.15;
}

function calcularNivelRiesgoEnriquecido(
  promedio: number,
  esAc012: boolean,
  cancelaciones: number,
  semestreActual: number,
): NivelRiesgo {
  if (esAc012) return 'AC012';
  if (promedio <= 0) return null;
  const promedioAjustado = promedio - calcularPenalidad(cancelaciones, semestreActual);
  if (promedioAjustado < 2.5) return 'Crítico';
  if (promedioAjustado < 3.0) return 'Moderado';
  if (promedioAjustado < 3.5) return 'Leve';
  return null;
}

// ── Servicio ─────────────────────────────────────────────────────────────────

export const siaDocenteService = {
  /**
   * Obtiene el perfil de un docente por correo institucional.
   * Retorna null si no se encuentra (404).
   */
  async getDocentePorEmail(email: string): Promise<DocenteSia | null> {
    const r = await siaApi.get<DocenteSia>(
      `/sia/docentes/email/${encodeURIComponent(email)}`,
    );
    return r.data;
  },

  /**
   * Obtiene las materias del docente autenticado (resuelve email → código → cursos).
   */
  async getCursosDocente(email: string): Promise<Materia[]> {
    const docente = await siaDocenteService.getDocentePorEmail(email);
    if (!docente) throw new Error('Docente no encontrado en SIA');
    const r = await siaApi.get<CursoSia[]>(`/sia/docentes/${docente.codigo}/cursos`);
    return r.data.map(cursoToMateria);
  },

  /**
   * Obtiene los estudiantes matriculados en un curso específico.
   */
  async getEstudiantesEnCurso(
    codCarMat: string,
    codMatMat: string,
    grupo: string,
  ): Promise<EstudianteMateria[]> {
    const materiaId = `${codCarMat}-${codMatMat}-${grupo}`;
    const r = await siaApi.get<PaginaEstudiantes>(
      `/sia/docentes/${codCarMat}/cursos/${codMatMat}/grupo/${grupo}/estudiantes`,
      { params: { pagina: 0, tamano: 100 } },
    );
    return r.data.estudiantes.map((e) =>
      estudianteEnCursoToEstudianteMateria(e, materiaId),
    );
  },
};
