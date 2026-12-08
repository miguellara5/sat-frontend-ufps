import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import DashboardPage from '../../dashboard/pages/DashboardPage';
import PsicologoCitasPage from './PsicologoCitasPage';
import PsicologoCasosPage from '../../dashboard/pages/PsicologoCasosPage';
import MedicoCasosPage from '../../medico/pages/MedicoCasosPage';
import { useAuthStore } from '../../../store/authStore';
import { riesgoService } from '../../alerts/services/riesgoService';
import { followupApi } from '../../../lib/axios';

vi.mock('../../../lib/axios', () => ({
  followupApi: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
  },
}));

vi.mock('../../alerts/services/riesgoService', () => ({
  riesgoService: {
    getProgramas: vi.fn(),
    sync: vi.fn(),
    todos: vi.fn(),
  },
}));

describe('Accesos Ver perfil del psicólogo (y exclusión de médico)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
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
  });

  it('PsicologoDashboard muestra botón Ver perfil junto a Psicológica y Familiar', async () => {
    vi.mocked(riesgoService.getProgramas).mockResolvedValue(['2118']);
    vi.mocked(riesgoService.sync).mockResolvedValue({
      programa: '2118',
      periodo: '2026-I',
      sincronizados: 1,
      semaforo: { sinRiesgo: 0, leve: 0, moderado: 0, critico: 1, ac012: 0 },
    } as Awaited<ReturnType<typeof riesgoService.sync>>);
    vi.mocked(riesgoService.todos).mockResolvedValue({
      periodo: '2026-I',
      total: 1,
      semaforo: { sinRiesgo: 0, leve: 0, moderado: 0, critico: 1, ac012: 0 },
      estudiantes: [
        {
          codigoEstudiante: '1066000005',
          documento: '1066000005',
          nombre: 'Valentina',
          apellido: 'Castro',
          programa: '2118',
          nombrePrograma: 'INGENIERÍA DE SISTEMAS',
          nivelRiesgo: 'ROJO',
          nivelRiesgoLabel: 'Crítico',
          esAc012: false,
          promedio: 2.3,
          estado: 'ACTIVO',
          periodo: '2026-I',
        },
      ],
    });

    render(
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText('Valentina Castro')).toBeInTheDocument();
    });
    const row = screen.getByText('Valentina Castro').closest('tr')!;
    expect(within(row).getByRole('button', { name: /ver perfil/i })).toBeInTheDocument();
    expect(within(row).getByRole('button', { name: /psicológica/i })).toBeInTheDocument();
    expect(within(row).getByRole('button', { name: /familiar/i })).toBeInTheDocument();
  });

  it('PsicologoCitasPage muestra botón Ver perfil junto a las historias', async () => {
    vi.mocked(followupApi.get).mockResolvedValue({
      data: [
        {
          id: 'cita-1',
          studentCode: '1066000005',
          studentName: 'Valentina Castro',
          programCode: '2118',
          applicantCode: 'docente@ufps.edu.co',
          applicantRole: 'DOCENTE',
          servicio: 'PSICOLOGIA',
          reason: 'Seguimiento',
          status: 'NOTIFICADO_PARA_CITA',
          createdAt: '2026-12-01T10:00:00Z',
        },
      ],
    });

    render(
      <MemoryRouter>
        <PsicologoCitasPage />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText('Valentina Castro')).toBeInTheDocument();
    });
    expect(screen.getByRole('button', { name: /ver perfil/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /hist\. psicológica/i })).toBeInTheDocument();
  });

  it('PsicologoCasosPage muestra Ver perfil pero MedicoCasosPage NO lo muestra', async () => {
    vi.mocked(followupApi.get).mockResolvedValue({
      data: [
        {
          id: 'caso-1',
          studentCode: '1066000005',
          studentName: 'Valentina Castro',
          programCode: '2118',
          applicantCode: 'docente@ufps.edu.co',
          applicantRole: 'DOCENTE',
          servicio: 'PSICOLOGIA',
          reason: 'Seguimiento',
          status: 'EN_REVISION',
          createdAt: '2026-12-01T10:00:00Z',
        },
      ],
    });

    const { unmount } = render(
      <MemoryRouter>
        <PsicologoCasosPage />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText('Valentina Castro')).toBeInTheDocument();
    });
    expect(screen.getByRole('button', { name: /ver perfil/i })).toBeInTheDocument();
    unmount();

    useAuthStore.setState({
      user: {
        id: 'med-1',
        username: 'medico@ufps.edu.co',
        email: 'medico@ufps.edu.co',
        nombre: 'Médico',
        rol: 'MEDICO',
      },
      token: 'jwt-med',
    });

    render(
      <MemoryRouter>
        <MedicoCasosPage />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText('Valentina Castro')).toBeInTheDocument();
    });
    expect(screen.queryByRole('button', { name: /ver perfil/i })).not.toBeInTheDocument();
  });
});
