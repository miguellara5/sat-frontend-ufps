import type { ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { riesgoService, type PeriodoSia } from '../../alerts/services/riesgoService';
import {
  FALLBACK_PERIODO_ACTUAL,
  usePeriodoActual,
} from './usePeriodoActual';

vi.mock('../../alerts/services/riesgoService', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../alerts/services/riesgoService')>();
  return {
    ...actual,
    riesgoService: {
      ...actual.riesgoService,
      getPeriodos: vi.fn(),
    },
  };
});

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    );
  };
}

describe('usePeriodoActual', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('retorna el periodo con esActual=true desde /sia/periodos', async () => {
    const catalogo: PeriodoSia[] = [
      { id: '2026-II', nombre: '2026-II (Actual)', esActual: true, ano: 2026, semestre: 2, estado: 'ACTIVO' },
      { id: '2026-I', nombre: '2026-I', esActual: false, ano: 2026, semestre: 1, estado: 'CERRADO' },
    ];
    vi.mocked(riesgoService.getPeriodos).mockResolvedValueOnce(catalogo);

    const { result } = renderHook(() => usePeriodoActual(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isFallback).toBe(false);
    });

    expect(result.current.periodoActual).toBe('2026-II');
    expect(result.current.periodos).toEqual(catalogo);
  });

  it('usa el fallback configurable 2026-II cuando /sia/periodos falla', async () => {
    vi.mocked(riesgoService.getPeriodos).mockRejectedValueOnce(new Error('SIA no disponible'));

    const { result } = renderHook(() => usePeriodoActual(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.isFallback).toBe(true);
    expect(result.current.periodoActual).toBe(FALLBACK_PERIODO_ACTUAL);
    expect(result.current.periodoActual).toBe('2026-II');
    expect(result.current.periodos.find((p) => p.esActual)?.id).toBe('2026-II');
  });

  it('anti-regresión: ninguna vista, servicio o configuración deja 2026-I fijo', () => {
    const rawSources = import.meta.glob<string>('../../**/*.{ts,tsx,json}', {
      query: '?raw',
      import: 'default',
      eager: true,
    });

    const hardcoded2026I: string[] = [];
    for (const [filePath, content] of Object.entries(rawSources)) {
      if (filePath.includes('.test.') || filePath.endsWith('/usePeriodoActual.ts')) {
        continue;
      }
      if (/2026-I(?![I\w])/.test(content)) {
        hardcoded2026I.push(filePath);
      }
    }

    expect(hardcoded2026I).toEqual([]);
  });
});
