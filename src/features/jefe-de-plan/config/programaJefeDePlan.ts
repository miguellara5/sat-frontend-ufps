import {
  FALLBACK_PERIODO_ACTUAL,
  buildFallbackPeriodos,
} from '../../shared/hooks/usePeriodoActual';

/** Configuración de respaldo del programa del jefe de plan cuando no llega en la sesión. */
export const NOMBRE_PROGRAMA_JEFE = 'Ingeniería de Sistemas';

export const PERIODO_SISTEMA: string = FALLBACK_PERIODO_ACTUAL;

export const PERIODOS_PROGRAMA: string[] = buildFallbackPeriodos().map((p) => p.id);
export type PeriodoPrograma = string;

export const COD_PROGRAMA_JEFE = '115';
