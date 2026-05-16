/**
 * Servicio de riesgo académico.
 * Llama al alerts-service (/api/alertas/riesgo) a través del gateway.
 * Todos los métodos tienen fallback silencioso para no romper la UI.
 */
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
  nivelRiesgo: 'VERDE' | 'AMARILLO' | 'NARANJA' | 'ROJO';
  nivelRiesgoLabel: string;   // "Sin riesgo" | "Leve" | "Moderado" | "Crítico"
  promedio: number;
  esAc012: boolean;
  estado: string;
  periodo: string;
}

export interface Semaforo {
  sinRiesgo: number;
  leve:      number;
  moderado:  number;
  critico:   number;
}

export interface RiesgoListResponse {
  periodo:      string;
  semaforo:     Semaforo;
  total:        number;
  estudiantes:  EstudianteRiesgoSnapshot[];
}

export interface SyncResult {
  programa:       string;
  periodo:        string;
  sincronizados:  number;
}

// ── Helpers ──────────────────────────────────────────────────────────────────

const PERIODO_ACTUAL = '2026-I';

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
      return [];
    }
  },

  /**
   * Sincroniza snapshots desde el SIA para un programa y periodo.
   * Lo llama el director o docente al entrar. Falla silenciosamente.
   */
  async sync(programa: string, periodo: string = PERIODO_ACTUAL): Promise<SyncResult | null> {
    try {
      const r = await alertsApi.post<SyncResult>(API_ENDPOINTS.alerts.sync, null, {
        params: { programa, periodo },
      });
      return r.data;
    } catch (err) {
      console.warn('riesgoService.sync: no disponible', err);
      return null;
    }
  },

  /** Jefe de plan: riesgo del programa completo. */
  async porPrograma(programa: string, periodo: string = PERIODO_ACTUAL): Promise<RiesgoListResponse | null> {
    try {
      const r = await alertsApi.get<RiesgoListResponse>(API_ENDPOINTS.alerts.porPrograma(programa), {
        params: { periodo },
      });
      return r.data;
    } catch (err) {
      console.warn('riesgoService.porPrograma: no disponible', err);
      return null;
    }
  },

  /** Docente: riesgo de sus estudiantes. */
  async porDocente(codigoDocente: string, periodo: string = PERIODO_ACTUAL): Promise<RiesgoListResponse | null> {
    try {
      const r = await alertsApi.get<RiesgoListResponse>(API_ENDPOINTS.alerts.porDocente(codigoDocente), {
        params: { periodo },
      });
      return r.data;
    } catch (err) {
      console.warn('riesgoService.porDocente: no disponible', err);
      return null;
    }
  },

  /** Vicerrector/admin: todos los estudiantes. */
  async todos(periodo: string = PERIODO_ACTUAL): Promise<RiesgoListResponse | null> {
    try {
      const r = await alertsApi.get<RiesgoListResponse>(API_ENDPOINTS.alerts.todos, {
        params: { periodo },
      });
      return r.data;
    } catch (err) {
      console.warn('riesgoService.todos: no disponible', err);
      return null;
    }
  },
};
