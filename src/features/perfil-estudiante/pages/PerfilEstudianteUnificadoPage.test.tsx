import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { PerfilEstudianteUnificadoPage } from './PerfilEstudianteUnificadoPage';
import { perfilEstudianteService } from '../services/perfilEstudianteService';
import { useAuthStore } from '../../../store/authStore';
import type {
  AcademicRecord,
  StudentCourseWithGrades,
  StudentPersonalInfo,
} from '../../estudiante/types/estudianteTypes';

vi.mock('../services/perfilEstudianteService', () => ({
  perfilEstudianteService: {
    getPersonalInfo: vi.fn(),
    getCourses: vi.fn(),
    getAcademicRecord: vi.fn(),
    getRiskData: vi.fn(),
    getFollowupData: vi.fn(),
    getPsychologistHistories: vi.fn(),
  },
}));

const MOCK_PERSONAL: StudentPersonalInfo = {
  codigo: '1066000005',
  documento: '1066000005',
  primerNombre: 'Valentina',
  segundoNombre: 'Isabel',
  primerApellido: 'Castro',
  segundoApellido: 'Vega',
  correo: 'valentina.castro@ufps.edu.co',
  programa: 'INGENIERÍA DE SISTEMAS',
  semestre: '5',
  telefono: '3159990001',
  direccion: 'Calle 15 # 4-20',
  correoPersonal: null,
  contactoEmergencia: null,
  actualizadoEn: null,
  edicionDisponible: false,
};

const MOCK_COURSES: StudentCourseWithGrades[] = [
  {
    codigo: '070200',
    nombre: 'CÁLCULO I',
    creditos: 4,
    semestre: 1,
    grupo: '1',
    horario: 'LMV 07:00-09:00',
    codigoDocente: '10000001',
    nombreDocente: 'Juan García Montaño',
    correoDocente: 'juan.garcia@ufps.edu.co',
    cortes: {
      corte1: 3.8,
      corte2: 4.0,
      corte3: 3.9,
      examenFinal: 4.1,
      habilitacion: null,
      definitiva: 4.0,
    },
  },
];

const MOCK_RECORD: AcademicRecord = {
  codigo: '1066000005',
  fechaIngreso: '2024-I',
  estadoMatricula: 'MATRICULADO',
  semestresCursados: 4,
  promedioPonderado: 3.85,
  creditosAprobados: 64,
  periodos: [{ periodo: '2025-II', estado: 'CURSADO', promedio: 3.9, creditos: 16 }],
};

function renderPage(route: string, pathPattern: string) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[route]}>
        <Routes>
          <Route path={pathPattern} element={<PerfilEstudianteUnificadoPage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('PerfilEstudianteUnificadoPage por rol', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(perfilEstudianteService.getPersonalInfo).mockResolvedValue({
      personalInfo: MOCK_PERSONAL,
      contactUnavailable: false,
    });
    vi.mocked(perfilEstudianteService.getCourses).mockResolvedValue(MOCK_COURSES);
    vi.mocked(perfilEstudianteService.getAcademicRecord).mockResolvedValue(MOCK_RECORD);
    vi.mocked(perfilEstudianteService.getRiskData).mockResolvedValue({
      overview: {
        factors: [
          {
            id: 'academico',
            titulo: 'Riesgo Académico',
            nivel: 'AMARILLO',
            resumen: 'Seguimiento preventivo',
            explicacion: 'Evalúa promedio y materias',
            mitigacion: 'Tutorías académicas',
            variables: ['Promedio', 'Créditos'],
            beneficiosSugeridos: ['Tutorías'],
            simulado: false,
            sinDatos: false,
          },
        ],
        esAc012: false,
        academicLevel: 'AMARILLO',
        programaCodigo: '2118',
        nombrePrograma: 'INGENIERÍA DE SISTEMAS',
        promedioSnapshot: 3.35,
        periodoSnapshot: '2026-I',
      },
      history: [
        {
          id: 'rh-1',
          codigoEstudiante: '1066000005',
          periodo: '2026-I',
          nivelRiesgo: 'AMARILLO',
          nivelRiesgoLabel: 'Riesgo leve',
          esAc012: false,
          fecha: '2026-12-01T10:00:00Z',
        },
      ],
    });
    vi.mocked(perfilEstudianteService.getFollowupData).mockResolvedValue({
      applications: [],
      binnacle: [],
      timeline: [],
    });
    vi.mocked(perfilEstudianteService.getPsychologistHistories).mockResolvedValue({
      psychological: [],
      family: null,
    });
  });

  it('DOCENTE ve 4 pestañas (sin Historias), acciones Postular y Registrar en bitácora y datos reales', async () => {
    useAuthStore.setState({
      user: {
        id: 'doc-1',
        username: 'docente@ufps.edu.co',
        email: 'docente@ufps.edu.co',
        nombre: 'Juan García',
        rol: 'DOCENTE',
      },
      token: 'jwt-doc',
    });

    renderPage(
      '/materias/070200/estudiante/1066000005',
      '/materias/:materiaId/estudiante/:estudianteId',
    );

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: 'Valentina Isabel Castro Vega' }),
      ).toBeInTheDocument();
    });

    expect(screen.getByTestId('profile-tab-resumen')).toBeInTheDocument();
    expect(screen.getByTestId('profile-tab-academico')).toBeInTheDocument();
    expect(screen.getByTestId('profile-tab-riesgo')).toBeInTheDocument();
    expect(screen.getByTestId('profile-tab-seguimiento')).toBeInTheDocument();
    expect(screen.queryByTestId('profile-tab-historias')).not.toBeInTheDocument();

    const headerActions = screen.getByTestId('profile-header-actions');
    expect(headerActions).toHaveTextContent('Postular');
    expect(headerActions).toHaveTextContent('Registrar en bitácora');
    expect(headerActions).not.toHaveTextContent('Enviar al profesional');
    expect(headerActions).not.toHaveTextContent('Agendar cita');
    expect(screen.getByText('3159990001')).toBeInTheDocument();
  });

  it('JEFE_DE_PLAN ve 4 pestañas (sin Historias) y acciones Postular y Registrar en bitácora', async () => {
    useAuthStore.setState({
      user: {
        id: 'jp-1',
        username: 'luis.fuentes@ufps.edu.co',
        email: 'luis.fuentes@ufps.edu.co',
        nombre: 'Luis Fuentes',
        rol: 'JEFE_DE_PLAN',
      },
      token: 'jwt-jp',
    });

    renderPage('/director/estudiante/1066000005', '/director/estudiante/:estudianteId');

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: 'Valentina Isabel Castro Vega' }),
      ).toBeInTheDocument();
    });

    expect(screen.queryByTestId('profile-tab-historias')).not.toBeInTheDocument();
    const headerActions = screen.getByTestId('profile-header-actions');
    expect(headerActions).toHaveTextContent('Postular');
    expect(headerActions).toHaveTextContent('Registrar en bitácora');
  });

  it('VICERRECTOR ve 4 pestañas (sin Historias) y Enviar al profesional cuando hay postulación EN_REVISION', async () => {
    useAuthStore.setState({
      user: {
        id: 'vic-1',
        username: 'letrujil@ufps.edu.co',
        email: 'letrujil@ufps.edu.co',
        nombre: 'Vicerrector',
        rol: 'VICERRECTOR',
      },
      token: 'jwt-vic',
    });

    vi.mocked(perfilEstudianteService.getFollowupData).mockResolvedValue({
      applications: [
        {
          id: 'app-vic-1',
          studentCode: '1066000005',
          studentName: 'Valentina Castro',
          programCode: '2118',
          applicantCode: 'docente@ufps.edu.co',
          applicantRole: 'DOCENTE',
          servicio: 'PSICOLOGIA',
          reason: 'Bajo rendimiento',
          status: 'EN_REVISION',
          createdAt: '2026-12-05T10:00:00Z',
        },
      ],
      binnacle: [],
      timeline: [],
    });

    renderPage('/facultades/estudiante/1066000005', '/facultades/estudiante/:estudianteId');

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: 'Valentina Isabel Castro Vega' }),
      ).toBeInTheDocument();
    });

    expect(screen.queryByTestId('profile-tab-historias')).not.toBeInTheDocument();
    const headerActions = screen.getByTestId('profile-header-actions');
    expect(headerActions).toHaveTextContent('Enviar al profesional');
    expect(headerActions).toHaveTextContent('Registrar en bitácora');
    expect(headerActions).not.toHaveTextContent('Postular');
  });

  it('PSICOLOGO ve las 5 pestañas incluida Historias con enlaces de edición y acciones Agendar cita / Marcar atendido', async () => {
    useAuthStore.setState({
      user: {
        id: 'psi-1',
        username: 'carolina.vasquez@ufps.edu.co',
        email: 'carolina.vasquez@ufps.edu.co',
        nombre: 'Carolina Vásquez',
        rol: 'PSICOLOGO',
      },
      token: 'jwt-psi',
    });

    vi.mocked(perfilEstudianteService.getFollowupData).mockResolvedValue({
      applications: [
        {
          id: 'app-psi-1',
          studentCode: '1066000005',
          studentName: 'Valentina Castro',
          programCode: '2118',
          applicantCode: 'docente@ufps.edu.co',
          applicantRole: 'DOCENTE',
          servicio: 'PSICOLOGIA',
          reason: 'Seguimiento emocional',
          status: 'NOTIFICADO_PARA_CITA',
          createdAt: '2026-12-05T10:00:00Z',
        },
      ],
      binnacle: [],
      timeline: [],
    });

    const user = userEvent.setup();
    renderPage('/dashboard/estudiante/1066000005', '/dashboard/estudiante/:estudianteId');

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: 'Valentina Isabel Castro Vega' }),
      ).toBeInTheDocument();
    });

    expect(screen.getByTestId('profile-tab-historias')).toBeInTheDocument();
    const headerActions = screen.getByTestId('profile-header-actions');
    expect(headerActions).toHaveTextContent('Marcar atendido');
    expect(headerActions).toHaveTextContent('Registrar en bitácora');

    await user.click(screen.getByTestId('profile-tab-historias'));

    await waitFor(() => {
      expect(screen.getByTestId('tab-panel-historias')).toBeInTheDocument();
    });
    expect(screen.getByRole('link', { name: /editar historia psicológica/i })).toHaveAttribute(
      'href',
      '/psicologo/historia-psicologica/1066000005',
    );
    expect(screen.getByRole('link', { name: /editar historia familiar/i })).toHaveAttribute(
      'href',
      '/psicologo/historia-familiar/1066000005',
    );
  });

  it('muestra No disponible con Reintentar cuando fallan los datos sin inventar mocks sintéticos', async () => {
    useAuthStore.setState({
      user: {
        id: 'doc-1',
        username: 'docente@ufps.edu.co',
        email: 'docente@ufps.edu.co',
        nombre: 'Juan García',
        rol: 'DOCENTE',
      },
      token: 'jwt-doc',
    });

    vi.mocked(perfilEstudianteService.getPersonalInfo).mockRejectedValue(
      new Error('Error 502'),
    );
    vi.mocked(perfilEstudianteService.getAcademicRecord).mockRejectedValue(
      new Error('Error 403'),
    );

    const user = userEvent.setup();
    renderPage(
      '/materias/070200/estudiante/1066000005',
      '/materias/:materiaId/estudiante/:estudianteId',
    );

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /reintentar/i })).toBeInTheDocument();
    });
    expect(screen.queryByText(/C\.C\./i)).not.toBeInTheDocument();

    await user.click(screen.getByTestId('profile-tab-academico'));
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /reintentar/i })).toBeInTheDocument();
    });
  });
});
