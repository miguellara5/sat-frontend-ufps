import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { EstudianteLayout } from '../../../layouts/EstudianteLayout';
import { estudiantePortalService } from '../services/estudiantePortalService';
import { useAuthStore } from '../../../store/authStore';
import { MOCK_RISK_FACTORS } from '../mocks/estudianteMocks';
import {
  readStudentReadNotificationIds,
  saveStudentReadNotificationIds,
} from '../utils/studentNotificationsStorage';

function renderLayout() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <MemoryRouter initialEntries={['/estudiante']}>
        <Routes>
          <Route element={<EstudianteLayout />}>
            <Route path="/estudiante" element={<div>Contenido estudiante</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('Notificaciones de estudiante en EstudianteLayout', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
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
  });

  it('calcula no leidas desde la linea de tiempo y persiste lo leido en localStorage', async () => {
    const user = userEvent.setup();
    vi.spyOn(estudiantePortalService, 'getStudentStatusData').mockResolvedValueOnce({
      riskOverview: {
        factors: MOCK_RISK_FACTORS,
        esAc012: false,
        academicLevel: 'AMARILLO',
        programaCodigo: '2118',
        nombrePrograma: 'INGENIERÍA DE SISTEMAS',
        promedioSnapshot: 3.1,
        periodoSnapshot: '2026-I',
      },
      academicSummary: { promedio: 3.1, creditos: 40, materias: 4 },
      applications: [],
      activities: [],
      riskHistory: [],
      binnacle: [],
      benefits: [],
      timeline: [
        {
          id: 'ev-cita-1',
          tipo: 'CITA',
          fecha: '10 jun 2026',
          fechaIso: '2026-06-10T10:00:00Z',
          titulo: 'Cita agendada (Psicología)',
          detalle: 'Consultorio 2',
        },
        {
          id: 'ev-riesgo-1',
          tipo: 'RIESGO',
          fecha: '09 jun 2026',
          fechaIso: '2026-06-09T10:00:00Z',
          titulo: 'Cambio de riesgo académico: Moderado → Leve',
          detalle: 'Periodo 2026-I',
        },
      ],
    });

    renderLayout();

    const bell = screen.getByRole('button', { name: 'Notificaciones' });
    await waitFor(() => expect(bell.textContent).toContain('2'));

    await user.click(bell);
    expect(await screen.findByText('Cita agendada (Psicología)')).toBeInTheDocument();

    await user.click(screen.getByTestId('student-notif-item-ev-cita-1'));
    expect(screen.getByTestId('student-notif-item-ev-cita-1').getAttribute('data-read')).toBe(
      'true',
    );
    expect(readStudentReadNotificationIds('1066000001')).toContain('ev-cita-1');

    await user.click(screen.getByRole('button', { name: /Leídas/i }));
    expect(readStudentReadNotificationIds('1066000001')).toEqual(['ev-cita-1', 'ev-riesgo-1']);
  });

  it('no falla si localStorage lanza excepcion (try/catch)', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('Storage blocked');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Storage blocked');
    });

    expect(readStudentReadNotificationIds('1066000001')).toEqual([]);
    expect(() => saveStudentReadNotificationIds('1066000001', ['ev-1'])).not.toThrow();
  });
});
