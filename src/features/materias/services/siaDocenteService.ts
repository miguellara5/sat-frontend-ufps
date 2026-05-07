import { siaApi } from '../../../lib/axios';
import type { Materia, EstudianteMateria } from '../types';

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
  // nivelRiesgo = null hasta que el snapshot del alerts-service lo enriquezca
  // con el nivel calculado real (ROJO→Crítico, NARANJA→Moderado, AMARILLO→Leve, VERDE→null).
  // esAc012 es un indicador independiente: se muestra como badge secundaria.
  return {
    id:              e.codigo,
    codigo:          e.codigo,
    apellidos:       e.apellido,
    nombres:         e.nombre,
    nivelRiesgo:     null,
    esAc012:         e.ac012 === 'S',
    materiaId,
    estadoMatricula: e.estado,
  };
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
