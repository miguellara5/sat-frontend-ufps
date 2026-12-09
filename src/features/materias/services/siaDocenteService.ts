import { siaApi } from '../../../lib/axios';
import {
  riesgoService,
  type EstudianteRiesgoSnapshot,
} from '../../alerts/services/riesgoService';
import { FALLBACK_PERIODO_ACTUAL } from '../../shared/hooks/usePeriodoActual';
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
  '115': 'INGENIERÍA DE SISTEMAS',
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
    semestre:         FALLBACK_PERIODO_ACTUAL,
    docenteId:        c.codigoDocente,
  };
}

const NIVEL_SNAPSHOT_MAP: Record<EstudianteRiesgoSnapshot['nivelRiesgo'], NivelRiesgo> = {
  ROJO:     'Crítico',
  NARANJA:  'Moderado',
  AMARILLO: 'Leve',
  VERDE:    null,
  AC012:    'AC012',
};

function normalizarCodigo(valor: string): string {
  const limpio = `${valor ?? ''}`.trim();
  if (/^\d+$/.test(limpio)) return limpio.replace(/^0+/, '') || '0';
  return limpio.toUpperCase();
}

export function mapNivelRiesgoSnapshot(
  nivelRiesgo?: EstudianteRiesgoSnapshot['nivelRiesgo'],
  esAc012?: boolean,
): NivelRiesgo {
  if (esAc012) return 'AC012';
  if (!nivelRiesgo) return null;
  return NIVEL_SNAPSHOT_MAP[nivelRiesgo] ?? null;
}

function estudianteEnCursoToEstudianteMateria(
  e: EstudianteEnCurso,
  materiaId: string,
  snapshotByCodigo?: Map<string, EstudianteRiesgoSnapshot>,
): EstudianteMateria {
  const snap = snapshotByCodigo?.get(normalizarCodigo(e.codigo));
  const esAc012 = snap ? Boolean(snap.esAc012) : false;
  const nivelRiesgo: NivelRiesgo = snap
    ? mapNivelRiesgoSnapshot(snap.nivelRiesgo, snap.esAc012)
    : null;

  // El codCarMat es el primer segmento del materiaId (ej. "115-070200-1" → "115")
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
   * Cuando se indica codigoDocente, toma nivelRiesgo y esAc012 del snapshot
   * oficial del backend (riesgoService.porDocente). Sin snapshot, deja sin nivel.
   */
  async getEstudiantesEnCurso(
    codCarMat: string,
    codMatMat: string,
    grupo: string,
    codigoDocente?: string,
    periodo?: string,
  ): Promise<EstudianteMateria[]> {
    const materiaId = `${codCarMat}-${codMatMat}-${grupo}`;
    const r = await siaApi.get<PaginaEstudiantes>(
      `/sia/docentes/${codCarMat}/cursos/${codMatMat}/grupo/${grupo}/estudiantes`,
      { params: { pagina: 0, tamano: 100 } },
    );

    const snapshotByCodigo = new Map<string, EstudianteRiesgoSnapshot>();
    if (codigoDocente) {
      try {
        const snapshot = await riesgoService.porDocente(codigoDocente, periodo);
        for (const s of snapshot.estudiantes ?? []) {
          snapshotByCodigo.set(normalizarCodigo(s.codigoEstudiante), s);
        }
      } catch {
        // Si no hay snapshot disponible, los estudiantes quedan sin nivel (nunca inventado)
      }
    }

    return r.data.estudiantes.map((e) =>
      estudianteEnCursoToEstudianteMateria(e, materiaId, snapshotByCodigo),
    );
  },
};
