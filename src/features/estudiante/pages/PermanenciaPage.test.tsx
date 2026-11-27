import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { PermanenciaPage } from './PermanenciaPage';
import { estudiantePortalService } from '../services/estudiantePortalService';
import { useAuthStore } from '../../../store/authStore';
import type { AcademicRecord } from '../types/estudianteTypes';

const sampleRecord: AcademicRecord = {
  codigo: '1152101',
  fechaIngreso: '2024-1',
  estadoMatricula: 'MATRICULADO',
  semestresCursados: 3,
  promedioPonderado: 3.74,
  creditosAprobados: 48,
  periodos: [
    { periodo: '2024-1', estado: 'CURSADO', promedio: 3.9, creditos: 16 },
    { periodo: '2024-2', estado: 'CANCELADO', promedio: null, creditos: 0 },
    { periodo: '2025-1', estado: 'CURSADO', promedio: 4.1, creditos: 16 },
  ],
};

function renderPage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/estudiante/permanencia']}>
        <Routes>
          <Route path="/estudiante/permanencia" element={<PermanenciaPage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('PermanenciaPage', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    useAuthStore.setState({
      token: 'fake-jwt',
      user: {
        id: '1152101',
        username: '1152101',
        nombre: 'Juan Perez',
        email: 'juan@ufps.edu.co',
        rol: 'ESTUDIANTE',
      },
    });
  });

  it('muestra indicadores de permanencia e historial con periodos cursados y cancelados', async () => {
    vi.spyOn(estudiantePortalService, 'getAcademicRecord').mockResolvedValue({
      data: sampleRecord,
      isDemo: false,
    });

    renderPage();

    expect(await screen.findByText('MATRICULADO')).toBeInTheDocument();
    expect(screen.getByText('3.74')).toBeInTheDocument();
    expect(screen.getByText('48')).toBeInTheDocument();
    expect(screen.getAllByText('CURSADO')).toHaveLength(2);
    expect(screen.getByText('CANCELADO')).toBeInTheDocument();
    expect(screen.getByText('Sin promedio')).toBeInTheDocument();
  });

  it('muestra estado vacio cuando el estudiante no tiene periodos registrados', async () => {
    vi.spyOn(estudiantePortalService, 'getAcademicRecord').mockResolvedValue({
      data: { ...sampleRecord, periodos: [] },
      isDemo: false,
    });

    renderPage();

    expect(
      await screen.findByText(/Aún no hay periodos académicos registrados/i),
    ).toBeInTheDocument();
  });

  it('muestra estado de error cuando falla la carga de permanencia', async () => {
    vi.spyOn(estudiantePortalService, 'getAcademicRecord').mockRejectedValue(
      new Error('Fallo de red'),
    );

    renderPage();

    expect(
      await screen.findByText(/No se pudo cargar tu registro de permanencia/i),
    ).toBeInTheDocument();
  });
});
