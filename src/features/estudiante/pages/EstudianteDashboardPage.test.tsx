import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { EstudianteDashboardPage } from './EstudianteDashboardPage';
import { estudiantePortalService } from '../services/estudiantePortalService';
import { followupApi } from '../../../lib/axios';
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
        f.id === 'academico' ? { ...f, nivel: 'NARANJA', simulado: false, sinDatos: false } : f,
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

  it('muestra la leyenda del semaforo encima de las tarjetas, Historico sin actividades ni beneficios y bitacora debajo', async () => {
    vi.spyOn(estudiantePortalService, 'getStudentStatusData').mockResolvedValueOnce(
      buildStatusFixture(false),
    );

    renderPage();

    const legend = await screen.findByTestId('semaphore-legend');
    const cardsGrid = screen.getByTestId('risk-cards-grid');
    // Leyenda del semáforo aparece antes en el DOM que la grilla de tarjetas
    expect(legend.compareDocumentPosition(cardsGrid) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

    const historicSection = screen.getByTestId('student-timeline');
    expect(historicSection.textContent).toContain('Histórico (4)');

    const events = screen.getAllByTestId('timeline-event');
    expect(events).toHaveLength(4);
    expect(events[0].textContent).toContain('Pasó a NARANJA el 15/06');
    expect(events.map((e) => e.getAttribute('data-event-type'))).not.toContain('ACTIVIDAD');
    expect(events.map((e) => e.getAttribute('data-event-type'))).not.toContain('BENEFICIO');
    expect(events.map((e) => e.getAttribute('data-event-type'))).not.toContain('BITACORA');
    expect(historicSection.textContent).not.toContain('Taller de técnicas de estudio');

    const binnacleEntries = screen.getAllByTestId('binnacle-entry');
    expect(binnacleEntries).toHaveLength(1);
    expect(binnacleEntries[0].textContent).toContain('Seguimiento completo en bitácora.');
  });

  it('permite abrir Solicitar ayuda con el mismo formulario de postulacion docente y enviar autopostulacion', async () => {
    const user = userEvent.setup();
    vi.spyOn(estudiantePortalService, 'getStudentStatusData').mockResolvedValue(
      buildStatusFixture(false),
    );
    vi.spyOn(followupApi, 'post').mockResolvedValue({ data: {} });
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
        reason: '[Económico] Dificultades para costear transporte y materiales',
        status: 'SIN_ATENDER',
      });

    renderPage();

    await screen.findByTestId('risk-card-academico');
    await user.click(screen.getByRole('button', { name: /solicitar ayuda/i }));
    const helpPanel = screen.getByTestId('self-postulation-panel');
    expect(within(helpPanel).getByText('Categorías de Riesgo Detectadas')).toBeTruthy();

    await user.click(within(helpPanel).getByRole('button', { name: /Económico/i }));
    await user.type(
      within(helpPanel).getByLabelText(/justificación del riesgo económico/i),
      'Dificultades para costear transporte y materiales',
    );
    await user.click(within(helpPanel).getByRole('button', { name: /^postular$/i }));

    await waitFor(() => {
      expect(createSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          studentCode: '1066000001',
          servicio: 'PSICOLOGIA',
          reason: '[Económico] Dificultades para costear transporte y materiales',
        }),
      );
    });
    expect(await screen.findByText(/postulación enviada/i)).toBeTruthy();
  });

  it('muestra el stepper horizontal de postulacion vigente encima del Historico y lo oculta si no hay postulaciones', async () => {
    const { unmount } = renderPage();
    unmount();

    // Con postulación vigente en NOTIFICADO_PARA_CITA
    vi.spyOn(estudiantePortalService, 'getStudentStatusData').mockResolvedValueOnce(
      buildStatusFixture(false),
    );
    const first = renderPage();
    const stepper = await screen.findByTestId('active-postulation-stepper');
    const historic = screen.getByTestId('student-timeline');
    expect(stepper.compareDocumentPosition(historic) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.getByTestId('stepper-step-NOTIFICADO_PARA_CITA')).toHaveAttribute(
      'data-step-state',
      'current',
    );
    first.unmount();

    // Sin postulaciones: no se muestra el stepper
    const emptyApps = {
      ...buildStatusFixture(false),
      applications: [],
    };
    vi.spyOn(estudiantePortalService, 'getStudentStatusData').mockResolvedValueOnce(emptyApps);
    renderPage();
    await screen.findByTestId('risk-card-academico');
    expect(screen.queryByTestId('active-postulation-stepper')).not.toBeInTheDocument();
  });

  it('filtra el Historico por tipo y pagina Historico y Bitacora de 10 en 10 con Ver mas', async () => {
    const user = userEvent.setup();
    const base = buildStatusFixture(false);
    const manyTimeline = Array.from({ length: 12 }, (_, idx) => ({
      id: `ev-${idx + 1}`,
      tipo: (idx % 3 === 0 ? 'RIESGO' : idx % 3 === 1 ? 'CITA' : 'POSTULACION') as
        | 'RIESGO'
        | 'CITA'
        | 'POSTULACION',
      fecha: `${String(20 - idx).padStart(2, '0')} may 2026`,
      fechaIso: `2026-05-${String(20 - idx).padStart(2, '0')}T10:00:00Z`,
      titulo: `Evento ${idx + 1}`,
      detalle: 'Detalle',
    }));
    const manyBinnacle = Array.from({ length: 12 }, (_, idx) => ({
      id: `bit-m-${idx + 1}`,
      fecha: `2026-05-${String(20 - idx).padStart(2, '0')}`,
      hora: '10:00',
      fechaIso: `2026-05-${String(20 - idx).padStart(2, '0')}T10:00:00Z`,
      descripcion: `Nota bitacora ${idx + 1}`,
      rol: idx % 2 === 0 ? 'DOCENTE' : 'PSICOLOGO',
    }));

    vi.spyOn(estudiantePortalService, 'getStudentStatusData').mockResolvedValueOnce({
      ...base,
      timeline: manyTimeline,
      binnacle: manyBinnacle,
    });

    renderPage();

    expect(await screen.findAllByTestId('timeline-event')).toHaveLength(10);
    await user.click(screen.getByTestId('historic-load-more'));
    expect(screen.getAllByTestId('timeline-event')).toHaveLength(12);

    // Filtrar Histórico solo por Riesgo (4 eventos de 12)
    await user.click(screen.getByTestId('historic-filter-riesgo'));
    expect(screen.getAllByTestId('timeline-event')).toHaveLength(4);

    // Bitácora paginada de 10 en 10
    expect(screen.getAllByTestId('binnacle-entry')).toHaveLength(10);
    await user.click(screen.getByTestId('binnacle-load-more'));
    expect(screen.getAllByTestId('binnacle-entry')).toHaveLength(12);
  });
});
