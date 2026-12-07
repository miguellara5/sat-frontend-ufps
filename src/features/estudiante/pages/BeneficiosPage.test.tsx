import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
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

  it('muestra secciones actuales, anteriores, disponibles e Historico en acordeon con contadores', async () => {
    const user = userEvent.setup();
    vi.spyOn(estudiantePortalService, 'getBenefits').mockResolvedValue({
      data: MOCK_BENEFITS,
      isDemo: true,
    });

    renderPage();

    const actuales = await screen.findByTestId('benefits-section-actual');
    const anteriores = screen.getByTestId('benefits-section-anterior');
    const disponibles = screen.getByTestId('benefits-section-disponible');
    const historico = screen.getByTestId('benefits-timeline');

    // Actuales inicia abierto; anteriores, disponibles e Histórico inician plegados
    expect(screen.getByTestId('benefits-accordion-actual')).toHaveAttribute('aria-expanded', 'true');
    expect(within(actuales).getByText('Servicio de almuerzo')).toBeInTheDocument();
    expect(within(actuales).getByText('Amigos académicos')).toBeInTheDocument();

    expect(screen.getByTestId('benefits-accordion-anterior')).toHaveAttribute('aria-expanded', 'false');
    expect(within(anteriores).queryByText('Grupos representativos')).not.toBeInTheDocument();
    await user.click(screen.getByTestId('benefits-accordion-anterior'));
    expect(screen.getByTestId('benefits-accordion-anterior')).toHaveAttribute('aria-expanded', 'true');
    expect(within(anteriores).getByText('Grupos representativos')).toBeInTheDocument();

    await user.click(screen.getByTestId('benefits-accordion-disponible'));
    expect(within(disponibles).getByText('Beca trabajo')).toBeInTheDocument();

    expect(within(historico).getByText('Histórico')).toBeInTheDocument();
    expect(within(historico).queryByText('Servicio de almuerzo')).not.toBeInTheDocument();
    await user.click(screen.getByTestId('benefits-accordion-historico'));
    expect(screen.getByTestId('benefits-accordion-historico')).toHaveAttribute('aria-expanded', 'true');
    expect(within(historico).getByText('Servicio de almuerzo')).toBeInTheDocument();
    expect(within(historico).getByText('Socioeconómico')).toBeInTheDocument();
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
