import { useContext } from 'react';
import { QueryClient, QueryClientContext, useQuery } from '@tanstack/react-query';
import { riesgoService, type PeriodoSia } from '../../alerts/services/riesgoService';

const envPeriodo = (import.meta.env.VITE_PERIODO_ACTUAL as string | undefined)?.trim();

/** Único fallback configurable del periodo actual si `/sia/periodos` no responde. */
export const FALLBACK_PERIODO_ACTUAL: string = envPeriodo || '2026-II';

const BASE_PERIODOS_IDS = ['2026-II', '2026-I', '2025-II', '2025-I', '2024-II', '2024-I'];

export function buildFallbackPeriodos(actual: string = FALLBACK_PERIODO_ACTUAL): PeriodoSia[] {
  const normalizedActual = actual.trim() || '2026-II';
  const ids = BASE_PERIODOS_IDS.includes(normalizedActual)
    ? BASE_PERIODOS_IDS
    : [normalizedActual, ...BASE_PERIODOS_IDS];

  return ids.map((id) => {
    const [anoStr, semStr] = id.split('-');
    const esActual = id === normalizedActual;
    return {
      id,
      nombre: esActual ? `${id} (Actual)` : id,
      esActual,
      ano: Number.parseInt(anoStr, 10) || 2026,
      semestre: semStr === 'II' || semStr === '2' ? 2 : 1,
      estado: esActual ? 'ACTIVO' : 'CERRADO',
    };
  });
}

export function resolvePeriodoActual(periodos?: PeriodoSia[] | null): string {
  if (!periodos || periodos.length === 0) return FALLBACK_PERIODO_ACTUAL;
  return periodos.find((p) => p.esActual)?.id ?? periodos[0]?.id ?? FALLBACK_PERIODO_ACTUAL;
}

const fallbackQueryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      staleTime: 10 * 60 * 1000,
    },
  },
});

export interface UsePeriodoActualResult {
  periodoActual: string;
  periodos: PeriodoSia[];
  isLoading: boolean;
  isFallback: boolean;
}

/**
 * Fuente única del periodo académico actual en el frontend.
 * Consulta `GET /api/sia/periodos` con caché de TanStack Query y cae al
 * fallback único `VITE_PERIODO_ACTUAL` (por defecto `2026-II`) si falla.
 */
export function usePeriodoActual(): UsePeriodoActualResult {
  const contextClient = useContext(QueryClientContext);
  const query = useQuery<PeriodoSia[]>(
    {
      queryKey: ['sia', 'periodos'],
      queryFn: async () => {
        const list = await riesgoService.getPeriodos();
        if (!list || list.length === 0) {
          throw new Error('Sin periodos disponibles');
        }
        return list;
      },
      staleTime: 10 * 60 * 1000,
      retry: false,
    },
    contextClient ?? fallbackQueryClient,
  );

  const hasData = Boolean(query.data && query.data.length > 0);
  const periodos = hasData ? query.data! : buildFallbackPeriodos();
  const periodoActual = resolvePeriodoActual(periodos);

  return {
    periodoActual,
    periodos,
    isLoading: query.isLoading,
    isFallback: query.isError || !hasData,
  };
}
