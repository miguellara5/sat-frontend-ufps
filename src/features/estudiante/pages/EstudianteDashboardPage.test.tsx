import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { EstudianteDashboardPage } from './EstudianteDashboardPage';
import { estudiantePortalService } from '../services/estudiantePortalService';
import { useAuthStore } from '../../../store/authStore';
import { MOCK_BENEFITS, MOCK_RISK_FACTORS } from '../mocks/estudianteMocks';
import type { StudentStatusData } from '../types/estudianteTypes';
import { buildStudentTimeline } from '../utils/estudianteUtils';

function buildStatusFixture(esAc012: boolean): StudentStatusData {
  const applications = [
    {
      id: 'app-1',
      studentCode: '1066000001',
      studentName: 'Laura Suárez',
      programCode: '2118',
      applicantCode: '1066000001',
      applicantRole: 'ESTUDIANTE',
      servicio: 'PSICOLOGIA',
      reason: 'Apoyo en hábitos de estudio',
      status: 'NOTIFICADO_PARA_CITA',
      profesionalEmail: 'psicologo@ufps.edu.co',
      historialEstados: [
        {
          estado: 'SIN_ATENDER',
          fecha: '2026-06-01T10:00:00Z',
          rolActor: 'ESTUDIANTE',
          observacion: 'Autopostulación inicial',
        },
        {
          estado: 'NOTIFICADO_PARA_CITA',
          fecha: '2026-06-10T15:00:00Z',
          rolActor: 'PSICOLOGO',
          observacion: 'Cita martes 10:00 AM',
        },
      ],
      createdAt: '2026-06-01T10:00:00Z',
    },
  ];
  const activities = [
    {
      id: 'act-1',
      fecha: '2026-06-12',
      hora: '10:00',
      nombre: 'Taller de técnicas de estudio',
      riesgo: 'Académico',
      asistencia: 'ASISTIO' as const,
      proxima: false,
      lugar: 'Auditorio',
    },
  ];
  const riskHistory = [
    {
      id: 'rh-1',
      codigoEstudiante: '1066000001',
      nivelRiesgo: 'ROJO' as const,
      nivelRiesgoLabel: 'Crítico',
      esAc012: false,
      periodo: '2026-I',
      fecha: '2026-05-01T08:00:00Z',
    },
    {
      id: 'rh-2',
      codigoEstudiante: '1066000001',
      nivelRiesgo: 'NARANJA' as const,
      nivelRiesgoLabel: 'Moderado',
      esAc012,
      periodo: '2026-I',
      fecha: '2026-06-15T08:00:00Z',
    },
  ];
  const binnacle = [
    {
      id: 'bit-1',
      fecha: '2026-06-14',
      hora: '09:30',
      fechaIso: '2026-06-14T09:30:00Z',
      descripcion: 'Seguimiento completo en bitácora.',
      rol: 'PSICOLOGO',
    },
  ];

  return {
    riskOverview: {
      factors: MOCK_RISK_FACTORS.map((f) =>
        f.id === 'academico' ? { ...f, nivel: 'NARANJA', simulado: false } : f,
      ),
      esAc012,
      academicLevel: 'NARANJA',
      programaCodigo: '2118',
      nombrePrograma: 'INGENIERÍA DE SISTEMAS',
      promedioSnapshot: 2.85,
      periodoSnapshot: '2026-I',
    },
    academicSummary: {
      promedio: 2.85,
      creditos: 48,
      materias: 5,
      periodo: '2026-I',
      nombrePrograma: 'INGENIERÍA DE SISTEMAS',
    },
    applications,
    activities,
    riskHistory,
    binnacle,
    benefits: MOCK_BENEFITS,
    timeline: buildStudentTimeline({
      applications,
      activities,
      riskHistory,
      binnacle,
      benefits: MOCK_BENEFITS,
    }),
  };
}

function renderPage() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <MemoryRouter initialEntries={['/estudiante']}>
        <EstudianteDashboardPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('EstudianteDashboardPage (Mi estado)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    useAuthStore.setState({
      token: 'fake-token',
      user: {
        id: '1',
        username: '1066000001',
        nombre: 'Laura Suárez',
        email: 'laura@ufps.edu.co',
        rol: 'ESTUDIANTE',
      },
    });
  });

  it('muestra las 4 tarjetas de riesgo con estado academico y oculta AC012 cuando esAc012 es false', async () => {
    vi.spyOn(estudiantePortalService, 'getStudentStatusData').mockResolvedValueOnce(
      buildStatusFixture(false),
    );

    renderPage();

    const academicCard = await screen.findByTestId('risk-card-academico');
    expect(academicCard.getAttribute('data-risk-level')).toBe('NARANJA');
    expect(screen.getByTestId('risk-card-individual')).toBeTruthy();
    expect(screen.getByTestId('risk-card-socioeconomico')).toBeTruthy();
    expect(screen.getByTestId('risk-card-institucional')).toBeTruthy();
    expect(screen.queryByTestId('risk-card-ac012')).toBeNull();

    const summary = screen.getByTestId('academic-card-summary');
    expect(summary.textContent).toContain('2.85');
    expect(summary.textContent).toContain('48');
    expect(summary.textContent).toContain('5');
  });

  it('muestra la tarjeta AC012 con texto verificable cuando esAc012 es true', async () => {
    vi.spyOn(estudiantePortalService, 'getStudentStatusData').mockResolvedValueOnce(
      buildStatusFixture(true),
    );

    renderPage();

    const ac012Card = await screen.findByTestId('risk-card-ac012');
    expect(ac012Card.textContent).toContain('Tienes matriculada una materia del módulo AC012.');
  });

  it('muestra linea de tiempo ordenada de mas reciente a mas antigua y bitacora completa debajo', async () => {
    vi.spyOn(estudiantePortalService, 'getStudentStatusData').mockResolvedValueOnce(
      buildStatusFixture(false),
    );

    renderPage();

    const events = await screen.findAllByTestId('timeline-event');
    expect(events.length).toBeGreaterThanOrEqual(5);
    expect(events[0].textContent).toContain('Cambio de riesgo académico');

    const binnacleEntries = screen.getAllByTestId('binnacle-entry');
    expect(binnacleEntries).toHaveLength(1);
    expect(binnacleEntries[0].textContent).toContain('Seguimiento completo en bitácora.');
  });

  it('permite abrir Solicitar ayuda y enviar autopostulacion de estudiante', async () => {
    const user = userEvent.setup();
    vi.spyOn(estudiantePortalService, 'getStudentStatusData').mockResolvedValue(
      buildStatusFixture(false),
    );
    const createSpy = vi
      .spyOn(estudiantePortalService, 'createSelfPostulation')
      .mockResolvedValueOnce({
        id: 'app-new',
        studentCode: '1066000001',
        studentName: 'Laura Suárez',
        programCode: '2118',
        applicantCode: '1066000001',
        applicantRole: 'ESTUDIANTE',
        servicio: 'MEDICINA',
        reason: 'Necesito valoración médica',
        status: 'SIN_ATENDER',
      });

    renderPage();

    await screen.findByTestId('risk-card-academico');
    await user.click(screen.getByRole('button', { name: /solicitar ayuda/i }));
    await user.click(screen.getByRole('button', { name: /medicina/i }));
    await user.type(
      screen.getByLabelText(/motivo de la solicitud/i),
      'Necesito valoración médica',
    );
    await user.click(screen.getByRole('button', { name: /lunes mañana/i }));
    await user.click(screen.getByRole('button', { name: /enviar solicitud/i }));

    await waitFor(() => {
      expect(createSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          studentCode: '1066000001',
          servicio: 'MEDICINA',
          reason: 'Necesito valoración médica',
          franjasPreferidas: ['Lunes mañana (8:00 - 12:00)'],
        }),
      );
    });
    expect(await screen.findByText(/solicitud enviada/i)).toBeTruthy();
  });
});
