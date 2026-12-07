import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { BeneficiosPage } from './BeneficiosPage';
import { estudiantePortalService } from '../services/estudiantePortalService';
import { MOCK_BENEFITS } from '../mocks/estudianteMocks';

function renderPage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/estudiante/beneficios']}>
        <Routes>
          <Route path="/estudiante/beneficios" element={<BeneficiosPage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('BeneficiosPage', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('separa los beneficios en actuales, anteriores y disponibles con su informacion completa', async () => {
    vi.spyOn(estudiantePortalService, 'getBenefits').mockResolvedValue({
      data: MOCK_BENEFITS,
      isDemo: true,
    });

    renderPage();

    const actuales = await screen.findByTestId('benefits-section-actual');
    const anteriores = screen.getByTestId('benefits-section-anterior');
    const disponibles = screen.getByTestId('benefits-section-disponible');

    expect(within(actuales).getByText('Servicio de almuerzo')).toBeInTheDocument();
    expect(within(actuales).getByText('Amigos académicos')).toBeInTheDocument();
    expect(within(anteriores).getByText('Grupos representativos')).toBeInTheDocument();
    expect(within(disponibles).getByText('Beca trabajo')).toBeInTheDocument();

    const timeline = screen.getByTestId('benefits-timeline');
    expect(within(timeline).getByText('Línea de tiempo de beneficios')).toBeInTheDocument();
    expect(within(timeline).getByText('Servicio de almuerzo')).toBeInTheDocument();
    expect(within(timeline).getByText('Socioeconómico')).toBeInTheDocument();
  });

  it('muestra estado vacio cuando no hay beneficios disponibles', async () => {
    vi.spyOn(estudiantePortalService, 'getBenefits').mockResolvedValue({
      data: [],
      isDemo: false,
    });

    renderPage();

    expect(
      await screen.findByText(/No se encontraron beneficios registrados/i),
    ).toBeInTheDocument();
  });

  it('muestra estado de error si falla la carga', async () => {
    vi.spyOn(estudiantePortalService, 'getBenefits').mockRejectedValue(
      new Error('Error servicio'),
    );

    renderPage();

    expect(
      await screen.findByText(/No se pudieron cargar los beneficios/i),
    ).toBeInTheDocument();
  });
});
