import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { SolicitarCitaPage } from './SolicitarCitaPage';
import { estudiantePortalService } from '../services/estudiantePortalService';
import { useAuthStore } from '../../../store/authStore';
import { MOCK_RISK_FACTORS } from '../mocks/estudianteMocks';

function renderPage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/estudiante/solicitar-cita']}>
        <Routes>
          <Route path="/estudiante/solicitar-cita" element={<SolicitarCitaPage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('SolicitarCitaPage', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    useAuthStore.setState({
      token: 'fake-jwt',
      user: {
        id: '1066000001',
        username: '1066000001',
        nombre: 'Laura Suárez',
        email: 'laura@ufps.edu.co',
        rol: 'ESTUDIANTE',
      },
    });
    vi.spyOn(estudiantePortalService, 'getRiskOverview').mockResolvedValue({
      data: {
        factors: MOCK_RISK_FACTORS,
        esAc012: false,
        academicLevel: 'AMARILLO',
        programaCodigo: '2118',
        nombrePrograma: 'INGENIERÍA DE SISTEMAS',
        promedioSnapshot: 3.1,
        periodoSnapshot: '2026-I',
      },
      isDemo: false,
    });
  });

  it('envia autopostulacion con servicio, motivo y franjas preferidas', async () => {
    const user = userEvent.setup();
    const createSpy = vi
      .spyOn(estudiantePortalService, 'createSelfPostulation')
      .mockResolvedValueOnce({
        id: 'app-new',
        studentCode: '1066000001',
        studentName: 'Laura Suárez',
        programCode: '2118',
        applicantCode: '1066000001',
        applicantRole: 'ESTUDIANTE',
        servicio: 'PSICOLOGIA',
        reason: 'Necesito apoyo en manejo del tiempo',
        status: 'SIN_ATENDER',
      });

    renderPage();

    await user.type(
      screen.getByLabelText(/Motivo de la solicitud/i),
      'Necesito apoyo en manejo del tiempo',
    );
    await user.click(screen.getByRole('button', { name: /Martes tarde/i }));
    await user.click(screen.getByRole('button', { name: /Enviar solicitud/i }));

    await waitFor(() => {
      expect(createSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          studentCode: '1066000001',
          servicio: 'PSICOLOGIA',
          reason: 'Necesito apoyo en manejo del tiempo',
          franjasPreferidas: ['Martes tarde (14:00 - 18:00)'],
        }),
      );
    });
    expect(await screen.findByText(/Solicitud enviada/i)).toBeInTheDocument();
  });

  it('muestra error real si falla el guardado sin simular exito', async () => {
    const user = userEvent.setup();
    vi.spyOn(estudiantePortalService, 'createSelfPostulation').mockRejectedValueOnce(
      new Error('Error 500'),
    );

    renderPage();

    await user.type(screen.getByLabelText(/Motivo de la solicitud/i), 'Consulta médica');
    await user.click(screen.getByRole('button', { name: /Enviar solicitud/i }));

    expect(await screen.findByText(/No se pudo enviar/i)).toBeInTheDocument();
    expect(screen.queryByText(/Solicitud enviada/i)).not.toBeInTheDocument();
  });
});
