import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { ReunionesEstudiantePage } from './ReunionesEstudiantePage';
import { estudiantePortalService } from '../services/estudiantePortalService';
import { useAuthStore } from '../../../store/authStore';
import type { StudentMeetingItem } from '../types/estudianteTypes';

const sampleMeetings: StudentMeetingItem[] = [
  {
    id: 'app-1',
    fecha: '2026-12-08',
    hora: '15:00',
    lugar: 'Bienestar Universitario · Psicología',
    profesional: 'psicologo@ufps.edu.co',
    servicio: 'Psicología',
    estado: 'Cita agendada',
    observaciones: 'Asistir 10 minutos antes al consultorio 2.',
    asistencia: 'PENDIENTE',
    proxima: true,
  },
  {
    id: 'app-2',
    fecha: '2026-10-14',
    hora: '10:30',
    lugar: 'Bienestar Universitario · Medicina',
    profesional: 'medico@ufps.edu.co',
    servicio: 'Medicina',
    estado: 'Atendido',
    observaciones: 'Valoración general completada sin novedades.',
    asistencia: 'ASISTIO',
    proxima: false,
  },
];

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

  it('muestra citas agendadas y atendidas con profesional, servicio, estado y observaciones', async () => {
    vi.spyOn(estudiantePortalService, 'getMeetings').mockResolvedValue({
      data: sampleMeetings,
      isDemo: false,
    });

    renderPage();

    const upcoming = await screen.findByTestId('meetings-upcoming');
    const history = screen.getByTestId('meetings-history');

    expect(within(upcoming).getByText('psicologo@ufps.edu.co')).toBeInTheDocument();
    expect(within(upcoming).getByText('Psicología')).toBeInTheDocument();
    expect(within(upcoming).getByText('Cita agendada')).toBeInTheDocument();
    expect(within(upcoming).getByText(/Asistir 10 minutos antes/)).toBeInTheDocument();

    expect(within(history).getByText('medico@ufps.edu.co')).toBeInTheDocument();
    expect(within(history).getByText('Medicina')).toBeInTheDocument();
    expect(within(history).getByText('Atendido')).toBeInTheDocument();
    expect(within(history).getByText(/Valoración general completada/)).toBeInTheDocument();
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
