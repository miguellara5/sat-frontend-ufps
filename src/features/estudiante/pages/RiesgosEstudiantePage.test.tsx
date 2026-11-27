import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { RiesgosEstudiantePage } from './RiesgosEstudiantePage';
import { estudiantePortalService } from '../services/estudiantePortalService';
import { MOCK_RISK_FACTORS } from '../mocks/estudianteMocks';
import { useAuthStore } from '../../../store/authStore';

function renderPage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/estudiante/riesgos']}>
        <Routes>
          <Route path="/estudiante/riesgos" element={<RiesgosEstudiantePage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('RiesgosEstudiantePage', () => {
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

  it('muestra los cuatro factores con su semaforo y permite ver variables, mitigacion y beneficios al abrir uno', async () => {
    const user = userEvent.setup();
    vi.spyOn(estudiantePortalService, 'getRiskFactors').mockResolvedValue({
      data: MOCK_RISK_FACTORS,
      isDemo: true,
    });

    renderPage();

    expect(await screen.findByTestId('factor-card-academico')).toBeInTheDocument();
    expect(screen.getByTestId('factor-card-individual')).toBeInTheDocument();
    expect(screen.getByTestId('factor-card-socioeconomico')).toBeInTheDocument();
    expect(screen.getByTestId('factor-card-institucional')).toBeInTheDocument();

    // Seleccionar socioeconomico y verificar variables, mitigacion y enlace a beneficios
    await user.click(screen.getByTestId('factor-card-socioeconomico'));

    expect(screen.getByText('Estrato')).toBeInTheDocument();
    expect(screen.getByText('Situación laboral')).toBeInTheDocument();
    expect(screen.getByText(/Postularse a convocatorias de Bienestar/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Servicio de almuerzo/i })).toHaveAttribute(
      'href',
      '/estudiante/beneficios',
    );
  });

  it('muestra estado de error si falla la consulta de riesgos', async () => {
    vi.spyOn(estudiantePortalService, 'getRiskFactors').mockRejectedValue(
      new Error('Error servicio'),
    );

    renderPage();

    expect(
      await screen.findByText(/No se pudo cargar la evaluación de riesgos/i),
    ).toBeInTheDocument();
  });
});
