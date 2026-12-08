import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { ActividadesEstudiantePage } from './ActividadesEstudiantePage';
import { estudiantePortalService } from '../services/estudiantePortalService';
import { useAuthStore } from '../../../store/authStore';
import type { StudentActivityItem } from '../types/estudianteTypes';

const sampleActivities: StudentActivityItem[] = [
  {
    id: 'act-1',
    fecha: '2026-12-20',
    hora: '10:00',
    nombre: 'Taller de técnicas de estudio y manejo del tiempo',
    descripcion: 'Sesión práctica con ejercicios de planificación semanal.',
    riesgo: 'Académico',
    asistencia: 'PENDIENTE',
    proxima: true,
    lugar: 'Auditorio Eustorgio Colmenares',
    creador: 'Bienestar Universitario',
  },
  {
    id: 'act-2',
    fecha: '2026-09-18',
    hora: '09:00',
    nombre: 'Sesión de orientación socio-ocupacional',
    descripcion: 'Orientación vocacional personalizada.',
    riesgo: 'Académico',
    asistencia: 'ASISTIO',
    proxima: false,
    lugar: 'Sala 204',
  },
  {
    id: 'act-3',
    fecha: '2026-08-10',
    hora: '14:00',
    nombre: 'Jornada de hábitos saludables',
    riesgo: 'Individual',
    asistencia: 'NO_ASISTIO',
    proxima: false,
    lugar: 'Bloque B',
  },
];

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

  it('separa actividades proximas e historicas con asistencia real y permite desplegar detalle', async () => {
    const spy = vi.spyOn(estudiantePortalService, 'getActivities').mockResolvedValue({
      data: sampleActivities,
      isDemo: false,
    });
    const user = userEvent.setup();

    renderPage();

    const upcoming = await screen.findByTestId('activities-upcoming');
    const history = screen.getByTestId('activities-history');

    expect(spy).toHaveBeenCalledWith('1066000001');
    expect(
      within(upcoming).getByText('Taller de técnicas de estudio y manejo del tiempo'),
    ).toBeInTheDocument();
    expect(within(upcoming).getByText('Pendiente')).toBeInTheDocument();
    expect(within(history).getByText('Asistió')).toBeInTheDocument();
    expect(within(history).getByText('No asistió')).toBeInTheDocument();

    const detailButtons = screen.getAllByRole('button', { name: /Detalle/i });
    await user.click(detailButtons[0]);
    expect(await screen.findByTestId('activity-detail-act-1')).toHaveTextContent(
      'Sesión práctica con ejercicios de planificación semanal.',
    );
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
