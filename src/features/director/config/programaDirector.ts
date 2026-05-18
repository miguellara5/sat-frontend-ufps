/** Nombre del plan de estudio (programa) atendido por el director en los datos de demostración. */
export const NOMBRE_PROGRAMA_DIRECTOR = 'Ingeniería de Sistemas';

/**
 * Código SIA del programa (prefijo de materiaId, e.g. "2118-…").
 * Usado para consultar postulaciones filtradas por programa en el backend.
 */
export const COD_PROGRAMA_DIRECTOR = '2118';

/**
 * Período académico en el que el sistema está en funcionamiento.
 * Se usa como vista inicial al entrar a la home del director.
 */
export const PERIODO_SISTEMA = '2026-I' as const;

/** Períodos disponibles para navegación (orden cronológico). */
export const PERIODOS_PROGRAMA = ['2024-II', '2025-I', '2025-II', '2026-I'] as const;

export type PeriodoPrograma = (typeof PERIODOS_PROGRAMA)[number];
