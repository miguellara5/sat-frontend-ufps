import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { ActividadesEstudiantePage } from './ActividadesEstudiantePage';
import { estudiantePortalService } from '../services/estudiantePortalService';
import { MOCK_ACTIVITIES } from '../mocks/estudianteMocks';

function renderPage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/estudiante/actividades']}>
        <Routes>
          <Route path="/estudiante/actividades" element={<ActividadesEstudiantePage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('ActividadesEstudiantePage', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('separa actividades proximas e historicas con fecha, riesgo y asistencia', async () => {
    vi.spyOn(estudiantePortalService, 'getActivities').mockResolvedValue({
      data: MOCK_ACTIVITIES,
      isDemo: true,
    });

    renderPage();

    const upcoming = await screen.findByTestId('activities-upcoming');
    const history = screen.getByTestId('activities-history');

    expect(
      within(upcoming).getByText('Taller de técnicas de estudio y manejo del tiempo'),
    ).toBeInTheDocument();
    expect(within(upcoming).getAllByText('Pendiente').length).toBeGreaterThanOrEqual(1);
    expect(
      within(history).getByText('Sesión de orientación socio-ocupacional'),
    ).toBeInTheDocument();
    expect(within(history).getByText('Asistió')).toBeInTheDocument();
  });

  it('muestra estado vacio cuando no hay actividades', async () => {
    vi.spyOn(estudiantePortalService, 'getActivities').mockResolvedValue({
      data: [],
      isDemo: false,
    });

    renderPage();

    expect(
      await screen.findByText(/No tienes actividades de acompañamiento registradas/i),
    ).toBeInTheDocument();
  });

  it('muestra estado de error si falla la carga', async () => {
    vi.spyOn(estudiantePortalService, 'getActivities').mockRejectedValue(
      new Error('Error servicio'),
    );

    renderPage();

    expect(
      await screen.findByText(/No se pudieron cargar las actividades/i),
    ).toBeInTheDocument();
  });
});
