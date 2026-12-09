/**
 * Servicio de riesgo académico.
 * Llama al alerts-service (/api/alertas/riesgo) a través del gateway.
 */
import axios from 'axios';
import { alertsApi } from '../../../lib/axios';
import { siaApi } from '../../../lib/axios';
import { API_ENDPOINTS } from '../../../config/apiEndpoints';

// ── Tipos ────────────────────────────────────────────────────────────────────

export interface EstudianteRiesgoSnapshot {
  codigoEstudiante: string;
  documento: string;
  nombre: string;
  apellido: string;
  programa: string;
  nombrePrograma: string;
  nivelRiesgo: 'VERDE' | 'AMARILLO' | 'NARANJA' | 'ROJO' | 'AC012';
  nivelRiesgoLabel: string;   // "Sin riesgo" | "Leve" | "Moderado" | "Crítico"
  promedio: number;
  esAc012: boolean;
  estado?: string | null;
  activo?: boolean | null;
  periodo: string;
  fuenteDatos?: 'SIA' | 'MOCK' | null;
  fuenteNotas?: 'SIA' | 'SIMULADA' | null;
}

export interface Semaforo {
  sinRiesgo: number;
  leve:      number;
  moderado:  number;
  critico:   number;
  ac012:     number;
}

export interface RiesgoListResponse {
  periodo:      string;
  semaforo:     Semaforo;
  total:        number;
  estudiantes:  EstudianteRiesgoSnapshot[];
  ultimaSincronizacion?: string | null;
}

export interface SyncResult {
  programa:       string;
  periodo:        string;
  sincronizados:  number;
}

export interface FacultadSia {
  id:       string;
  nombre:   string;
  programas: { codigo: string; nombre: string }[];
}

export interface PeriodoSia {
  id: string;
  nombre: string;
  esActual: boolean;
  ano?: number;
  semestre?: number;
  estado?: string;
}

export interface MateriaRiesgoSia {
  codigo:          string;
  nombre:          string;
  grupo:           string;
  semestre:        number;
  creditos:        number;
  codigoDocente:   string;
  nombreDocente:   string | null;
  numMatriculados: number;
  riesgo: { VERDE: number; AMARILLO: number; NARANJA: number; ROJO: number };
}

export interface EstudianteEnMateria {
  codigo:      string;
  documento:   string;
  nombre:      string;
  apellido:    string;
  correo:      string;
  promedio:    number;
  esAc012:     boolean;
  nivelRiesgo: 'VERDE' | 'AMARILLO' | 'NARANJA' | 'ROJO' | 'AC012';
}

// ── Helpers ──────────────────────────────────────────────────────────────────

const DEFAULT_PERIODO_ACTUAL =
  (import.meta.env.VITE_PERIODO_ACTUAL as string | undefined)?.trim() || '2026-II';

function normalizarPeriodo(periodo: string): string {
  const raw = (periodo ?? '').trim().toUpperCase();
  const [ano, semestreRaw] = raw.split('-');
  if (!ano || !semestreRaw) return DEFAULT_PERIODO_ACTUAL;
  const semestre = semestreRaw === '1' || semestreRaw === 'I' ? 'I'
    : semestreRaw === '2' || semestreRaw === 'II' ? 'II'
    : semestreRaw;
  return `${ano}-${semestre}`;
}

function errorMessage(err: unknown, context: string): Error {
  if (err instanceof Error) {
    return new Error(`${context}: ${err.message}`);
  }
  return new Error(`${context}: error no controlado`);
}

// Mapping estático facultad → programas (UFPS). Se usa cuando el endpoint no está disponible.
const FACULTAD_MAP: Record<string, { id: string; nombre: string }> = {
  '2116': { id: 'FCEA', nombre: 'Facultad de Ciencias Económicas y Administrativas' },
  '2117': { id: 'FCEA', nombre: 'Facultad de Ciencias Económicas y Administrativas' },
  '115': { id: 'FING', nombre: 'Facultad de Ingenierías' },
  '2119': { id: 'FING', nombre: 'Facultad de Ingenierías' },
  '2120': { id: 'FING', nombre: 'Facultad de Ingenierías' },
  '2121': { id: 'FING', nombre: 'Facultad de Ingenierías' },
};

const FALLBACK_FACULTADES: FacultadSia[] = [
  {
    id: 'FING',
    nombre: 'Facultad de Ingenierías',
    programas: [
      { codigo: '115', nombre: 'Ingeniería de Sistemas' },
      { codigo: '2119', nombre: 'Ingeniería Electrónica' },
      { codigo: '2120', nombre: 'Ingeniería Industrial' },
      { codigo: '2121', nombre: 'Ingeniería de Minas' },
    ],
  },
  {
    id: 'FCEA',
    nombre: 'Facultad de Ciencias Económicas y Administrativas',
    programas: [
      { codigo: '2116', nombre: 'Administración de Empresas' },
      { codigo: '2117', nombre: 'Contaduría Pública' },
    ],
  },
];

function buildFacultadesFromProgramas(programas: { codigo: string; nombre: string }[]): FacultadSia[] {
  const map = new Map<string, FacultadSia>();
  for (const prog of programas) {
    const fac = FACULTAD_MAP[prog.codigo];
    const key = fac?.id ?? prog.codigo;
    if (!map.has(key)) {
      map.set(key, {
        id:       key,
        nombre:   fac?.nombre ?? `Facultad (${prog.codigo})`,
        programas: [],
      });
    }
    map.get(key)!.programas.push({ codigo: prog.codigo, nombre: prog.nombre });
  }
  return Array.from(map.values());
}

// ── Servicio ─────────────────────────────────────────────────────────────────

export const riesgoService = {
  /**
   * Retorna los códigos de todos los programas académicos registrados en el SIA.
   * Falla silenciosamente devolviendo lista vacía.
   */
  async getProgramas(): Promise<string[]> {
    try {
      const r = await siaApi.get<{ codigo: string; nombre: string }[]>(API_ENDPOINTS.sia.programas);
      return r.data.map((p) => p.codigo);
    } catch (err) {
      console.warn('riesgoService.getProgramas: no disponible', err);
      return ['115', '2119', '2120', '2121', '2116', '2117'];
    }
  },

  async getFacultades(): Promise<FacultadSia[]> {
    // 1. Intentar el endpoint dedicado
    try {
      const r = await siaApi.get<FacultadSia[]>(API_ENDPOINTS.sia.facultades);
      if (r.data && r.data.length > 0) return r.data;
    } catch {
      // endpoint no disponible → fallback
    }
    // 2. Fallback: derivar facultades de la lista de programas
    try {
      const r = await siaApi.get<{ codigo: string; nombre: string }[]>(API_ENDPOINTS.sia.programas);
      const derived = buildFacultadesFromProgramas(r.data ?? []);
      if (derived.length > 0) return derived;
    } catch (err) {
      console.warn('riesgoService.getFacultades: no disponible', err);
    }
    return FALLBACK_FACULTADES;
  },

  async getPeriodos(): Promise<PeriodoSia[]> {
    try {
      const r = await siaApi.get<PeriodoSia[]>(API_ENDPOINTS.sia.periodos);
      if (r.data && r.data.length > 0) return r.data;
    } catch (err) {
      console.warn('riesgoService.getPeriodos: no disponible, usando fallback', err);
    }
    return [
      { id: DEFAULT_PERIODO_ACTUAL, nombre: `${DEFAULT_PERIODO_ACTUAL} (Actual)`, esActual: true },
      { id: '2025-II', nombre: '2025-II', esActual: false },
      { id: '2025-I', nombre: '2025-I', esActual: false },
      { id: '2024-II', nombre: '2024-II', esActual: false },
      { id: '2024-I', nombre: '2024-I', esActual: false },
    ];
  },

  async getMateriasRiesgo(
    programa: string,
    ano: string = new Date().getFullYear().toString(),
    semestre: string = '1',
  ): Promise<EstudianteRiesgoSnapshot[]> {
    // El backend devuelve List<EstudianteRiesgoSia> (estudiantes con riesgo), no materias agregadas.
    // Pasamos los parámetros requeridos ano y semestre (sin ellos Spring devuelve 400).
    try {
      const r = await siaApi.get<EstudianteRiesgoSnapshot[]>(
        API_ENDPOINTS.sia.materiasRiesgo(programa),
        { params: { ano, semestre } },
      );
      return r.data;
    } catch (err) {
      console.warn('riesgoService.getMateriasRiesgo: no disponible', err);
      return [];
    }
  },

  async getEstudiantesEnMateria(
    programa: string,
    curso: string,
    grupo: string,
  ): Promise<EstudianteEnMateria[]> {
    try {
      // Endpoint correcto: /sia/docentes/{codCar}/cursos/{codMat}/grupo/{grupo}/estudiantes
      const r = await siaApi.get<EstudianteEnMateria[]>(
        API_ENDPOINTS.sia.estudiantesGrupo(programa, curso, grupo),
      );
      return r.data;
    } catch (err) {
      console.warn('riesgoService.getEstudiantesEnMateria: no disponible', err);
      return [];
    }
  },

  /**
   * Sincroniza snapshots desde el SIA para un programa y periodo.
   * Lo llama el director o docente al entrar. Falla silenciosamente.
   */
  async sync(programa: string, periodo: string = DEFAULT_PERIODO_ACTUAL): Promise<SyncResult> {
    try {
      const r = await alertsApi.post<SyncResult>(API_ENDPOINTS.alerts.sync, null, {
        params: { programa, periodo: normalizarPeriodo(periodo) },
      });
      return r.data;
    } catch (err) {
      throw errorMessage(err, 'No se pudo sincronizar riesgo');
    }
  },

  /** Jefe de plan: riesgo del programa completo. */
  async porPrograma(programa: string, periodo: string = DEFAULT_PERIODO_ACTUAL): Promise<RiesgoListResponse> {
    try {
      const r = await alertsApi.get<RiesgoListResponse>(API_ENDPOINTS.alerts.porPrograma(programa), {
        params: { periodo: normalizarPeriodo(periodo) },
      });
      return r.data;
    } catch (err) {
      throw errorMessage(err, 'No se pudo consultar riesgo por programa');
    }
  },

  /** Docente: riesgo de sus estudiantes. */
  async porDocente(codigoDocente: string, periodo: string = DEFAULT_PERIODO_ACTUAL): Promise<RiesgoListResponse> {
    try {
      const r = await alertsApi.get<RiesgoListResponse>(API_ENDPOINTS.alerts.porDocente(codigoDocente), {
        params: { periodo: normalizarPeriodo(periodo) },
      });
      return r.data;
    } catch (err) {
      throw errorMessage(err, 'No se pudo consultar riesgo por docente');
    }
  },

  /** Estudiante: último snapshot propio (404 → null). */
  async porEstudiante(codigoEstudiante: string): Promise<EstudianteRiesgoSnapshot | null> {
    try {
      const r = await alertsApi.get<EstudianteRiesgoSnapshot>(
        API_ENDPOINTS.alerts.porEstudiante(codigoEstudiante),
      );
      return r.data;
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 404) {
        return null;
      }
      throw errorMessage(err, 'No se pudo consultar el riesgo del estudiante');
    }
  },

  /** Vicerrector/admin: todos los estudiantes. */
  async todos(periodo: string = DEFAULT_PERIODO_ACTUAL): Promise<RiesgoListResponse> {
    try {
      const r = await alertsApi.get<RiesgoListResponse>(API_ENDPOINTS.alerts.todos, {
        params: { periodo: normalizarPeriodo(periodo) },
      });
      return r.data;
    } catch (err) {
      throw errorMessage(err, 'No se pudo consultar riesgo global');
    }
  },
};
