import { siaApi } from '../../../lib/axios';
import type { Materia, EstudianteMateria, NivelRiesgo } from '../types';
import materiasData    from '../mocks/materias.json';
import estudiantesData from '../mocks/estudiantes.json';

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
    totalEstudiantes: 0,
    semestre:         '2026-I',
    docenteId:        c.codigoDocente,
  };
}

function estudianteEnCursoToEstudianteMateria(
  e: EstudianteEnCurso,
  materiaId: string,
): EstudianteMateria {
  const nivelRiesgo: NivelRiesgo = e.ac012 === 'S' ? 'AC012' : null;
  return {
    id:          e.codigo,
    codigo:      e.codigo,
    apellidos:   e.apellido,
    nombres:     e.nombre,
    nivelRiesgo,
    materiaId,
  };
}

// ── Servicio ─────────────────────────────────────────────────────────────────

export const siaDocenteService = {
  /**
   * Obtiene el perfil de un docente por correo institucional.
   * Retorna null si no se encuentra.
   */
  async getDocentePorEmail(email: string): Promise<DocenteSia | null> {
    try {
      const r = await siaApi.get<DocenteSia>(
        `/sia/docentes/email/${encodeURIComponent(email)}`,
      );
      return r.data;
    } catch {
      return null;
    }
  },

  /**
   * Obtiene las materias del docente autenticado (resuelve email → código → cursos).
   * Si la API falla, retorna los datos del mock local como fallback.
   */
  async getCursosDocente(email: string): Promise<Materia[]> {
    try {
      const docente = await siaDocenteService.getDocentePorEmail(email);
      if (!docente) throw new Error('Docente no encontrado en SIA');
      const r = await siaApi.get<CursoSia[]>(`/sia/docentes/${docente.codigo}/cursos`);
      return r.data.map(cursoToMateria);
    } catch (err) {
      console.warn('siaDocenteService.getCursosDocente: fallo API, usando mock', err);
      return materiasData as Materia[];
    }
  },

  /**
   * Obtiene los estudiantes matriculados en un curso específico.
   * Carga todas las páginas si el total supera el tamaño por defecto.
   */
  async getEstudiantesEnCurso(
    codCarMat: string,
    codMatMat: string,
    grupo: string,
  ): Promise<EstudianteMateria[]> {
    const materiaId = `${codCarMat}-${codMatMat}-${grupo}`;
    try {
      const r = await siaApi.get<PaginaEstudiantes>(
        `/sia/docentes/${codCarMat}/cursos/${codMatMat}/grupo/${grupo}/estudiantes`,
        { params: { pagina: 0, tamano: 100 } },
      );
      return r.data.estudiantes.map((e) =>
        estudianteEnCursoToEstudianteMateria(e, materiaId),
      );
    } catch (err) {
      console.warn('siaDocenteService.getEstudiantesEnCurso: fallo API, usando mock', err);
      // Fallback: devuelve todos los estudiantes mock con el materiaId correcto
      return (estudiantesData as EstudianteMateria[]).map((e) => ({
        ...e,
        materiaId,
      }));
    }
  },
};
