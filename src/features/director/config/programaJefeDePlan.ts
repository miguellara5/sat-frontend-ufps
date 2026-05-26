/** Configuración del programa asignado al jefe de plan (demo / seed). */
export const NOMBRE_PROGRAMA_JEFE = 'Ingeniería de Sistemas';

export const PERIODO_SISTEMA = '2026-I';

export const PERIODOS_PROGRAMA = ['2026-I', '2025-II', '2025-I'] as const;
export type PeriodoPrograma = (typeof PERIODOS_PROGRAMA)[number];

export const COD_PROGRAMA_JEFE = '2118';
