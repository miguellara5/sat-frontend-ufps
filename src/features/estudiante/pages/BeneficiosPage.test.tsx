import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { BeneficiosPage } from './BeneficiosPage';
import { estudiantePortalService } from '../services/estudiantePortalService';
import { MOCK_BENEFITS } from '../mocks/estudianteMocks';
import type { StudentBenefit } from '../types/estudianteTypes';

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

  it('elimina Anteriores, muestra Actuales en tarjetas, Disponibles en acordeon cerrado e Historico agrupado por periodo con filtro', async () => {
    const user = userEvent.setup();
    vi.spyOn(estudiantePortalService, 'getBenefits').mockResolvedValue({
      data: MOCK_BENEFITS,
      isDemo: true,
    });

    renderPage();

    const actuales = await screen.findByTestId('benefits-section-actual');
    const disponibles = screen.getByTestId('benefits-section-disponible');
    const historico = screen.getByTestId('benefits-timeline');

    // No existe sección separada de Beneficios anteriores
    expect(screen.queryByTestId('benefits-section-anterior')).not.toBeInTheDocument();

    // Actuales visibles como tarjetas
    expect(within(actuales).getByText('Servicio de almuerzo')).toBeInTheDocument();
    expect(within(actuales).getByText('Amigos académicos')).toBeInTheDocument();

    // Disponibles cerrado por defecto y desplegable
    expect(screen.getByTestId('benefits-accordion-disponible')).toHaveAttribute(
      'aria-expanded',
      'false',
    );
    expect(within(disponibles).queryByText('Beca trabajo')).not.toBeInTheDocument();
    await user.click(screen.getByTestId('benefits-accordion-disponible'));
    expect(within(disponibles).getByText('Beca trabajo')).toBeInTheDocument();

    // Histórico agrupado por periodo académico: el más reciente abierto y los anteriores cerrados
    expect(screen.getByTestId('benefits-period-toggle-2026-II')).toHaveAttribute(
      'aria-expanded',
      'true',
    );
    expect(screen.getByTestId('benefits-period-toggle-2026-I')).toHaveAttribute(
      'aria-expanded',
      'false',
    );
    expect(screen.getByTestId('benefits-period-toggle-2025-II')).toHaveAttribute(
      'aria-expanded',
      'false',
    );

    // Filtrar por Finalizados muestra el beneficio finalizado
    await user.click(screen.getByTestId('benefits-filter-anterior'));
    expect(within(historico).getByText('Grupos representativos')).toBeInTheDocument();
    expect(within(historico).queryByText('Servicio de almuerzo')).not.toBeInTheDocument();
  });

  it('pagina el Historico de beneficios de 10 en 10 con boton Ver mas', async () => {
    const user = userEvent.setup();
    const manyBenefits: StudentBenefit[] = Array.from({ length: 12 }, (_, idx) => ({
      id: `ben-many-${idx + 1}`,
      nombre: `Apoyo ${idx + 1}`,
      descripcion: 'Descripción de apoyo',
      categoria: 'ACTUAL',
      fechaInicio: `2026-03-${String(20 - idx).padStart(2, '0')}`,
      fechaFin: '2026-06-30',
      riesgoMitigado: 'Académico',
    }));
    vi.spyOn(estudiantePortalService, 'getBenefits').mockResolvedValue({
      data: manyBenefits,
      isDemo: true,
    });

    renderPage();

    const initialItems = await screen.findAllByTestId('benefits-historic-item');
    expect(initialItems).toHaveLength(10);

    const loadMoreBtn = screen.getByTestId('benefits-load-more');
    expect(loadMoreBtn.textContent).toContain('Ver más');
    await user.click(loadMoreBtn);

    expect(screen.getAllByTestId('benefits-historic-item')).toHaveLength(12);
    expect(screen.queryByTestId('benefits-load-more')).not.toBeInTheDocument();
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
