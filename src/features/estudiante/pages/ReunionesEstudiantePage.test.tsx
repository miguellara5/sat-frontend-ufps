import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { ReunionesEstudiantePage } from './ReunionesEstudiantePage';
import { estudiantePortalService } from '../services/estudiantePortalService';
import { MOCK_MEETINGS } from '../mocks/estudianteMocks';
import { useAuthStore } from '../../../store/authStore';

function renderPage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/estudiante/reuniones']}>
        <Routes>
          <Route path="/estudiante/reuniones" element={<ReunionesEstudiantePage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('ReunionesEstudiantePage', () => {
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

  it('muestra reuniones proximas e historicas en modo solo consulta sin botones de aceptar o rechazar', async () => {
    vi.spyOn(estudiantePortalService, 'getMeetings').mockResolvedValue({
      data: MOCK_MEETINGS,
      isDemo: true,
    });

    renderPage();

    const upcoming = await screen.findByTestId('meetings-upcoming');
    const history = screen.getByTestId('meetings-history');

    expect(within(upcoming).getByText('Psicóloga de Bienestar')).toBeInTheDocument();
    expect(within(upcoming).getByText('Programada')).toBeInTheDocument();
    expect(within(history).getByText('Médico de Bienestar')).toBeInTheDocument();
    expect(within(history).getByText('Asistió')).toBeInTheDocument();

    expect(screen.queryByRole('button', { name: /aceptar/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /rechazar/i })).not.toBeInTheDocument();
  });

  it('muestra estado vacio cuando no hay reuniones', async () => {
    vi.spyOn(estudiantePortalService, 'getMeetings').mockResolvedValue({
      data: [],
      isDemo: false,
    });

    renderPage();

    expect(
      await screen.findByText(/No tienes reuniones o citas registradas actualmente/i),
    ).toBeInTheDocument();
  });

  it('muestra estado de error si falla la carga', async () => {
    vi.spyOn(estudiantePortalService, 'getMeetings').mockRejectedValue(
      new Error('Error servicio'),
    );

    renderPage();

    expect(
      await screen.findByText(/No se pudieron cargar tus reuniones/i),
    ).toBeInTheDocument();
  });
});
