import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import VicerrectorPostuladosPage from './VicerrectorPostuladosPage';
import { followupApi } from '../../../lib/axios';
import { API_ENDPOINTS } from '../../../config/apiEndpoints';
import { useAuthStore } from '../../../store/authStore';
import type { PostulacionBackend } from '../../materias/services/postulacionService';

vi.mock('../../../lib/axios', () => ({
  followupApi: {
    get: vi.fn(),
    put: vi.fn(),
  },
}));

vi.mock('react-hot-toast', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

const MOCK_POSTULACIONES: PostulacionBackend[] = [
  {
    id: 'p-sin-atender',
    studentCode: '1150001',
    studentName: 'Estudiante Sin Atender',
    programCode: '115',
    applicantCode: 'DOC01',
    applicantRole: 'DOCENTE',
    servicio: 'PSICOLOGIA',
    reason: 'Motivo inicial',
    status: 'SIN_ATENDER',
    createdAt: '2026-12-01T10:00:00',
  },
  {
    id: 'p-en-revision',
    studentCode: '1150002',
    studentName: 'Estudiante En Revision',
    programCode: '115',
    applicantCode: 'DOC02',
    applicantRole: 'JEFE_DE_PLAN',
    servicio: 'PSICOLOGIA',
    reason: 'Motivo en revision',
    status: 'EN_REVISION',
    createdAt: '2026-12-02T10:00:00',
  },
  {
    id: 'p-notificado',
    studentCode: '1150003',
    studentName: 'Estudiante Notificado',
    programCode: '115',
    applicantCode: 'DOC03',
    applicantRole: 'DOCENTE',
    servicio: 'PSICOLOGIA',
    reason: 'Motivo notificado',
    status: 'NOTIFICADO_PARA_CITA',
    createdAt: '2026-12-03T10:00:00',
  },
];

describe('VicerrectorPostuladosPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useAuthStore.setState({
      user: {
        id: 'vic-1',
        username: 'vicerrector@ufps.edu.co',
        email: 'vicerrector@ufps.edu.co',
        nombre: 'Vicerrector Bienestar',
        rol: 'VICERRECTOR',
      },
      token: 'jwt-test',
    });
    vi.mocked(followupApi.get).mockResolvedValue({ data: MOCK_POSTULACIONES });
    vi.mocked(followupApi.put).mockResolvedValue({ data: {} });
  });

  it('muestra "Enviar al profesional" solo en EN_REVISION y "Rechazar" en SIN_ATENDER y EN_REVISION', async () => {
    render(
      <MemoryRouter>
        <VicerrectorPostuladosPage />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText('Estudiante Sin Atender')).toBeInTheDocument();
    });

    const filaSinAtender = screen.getByText('Estudiante Sin Atender').closest('tr')!;
    expect(within(filaSinAtender).queryByRole('button', { name: /enviar al profesional/i })).not.toBeInTheDocument();
    expect(within(filaSinAtender).getByRole('button', { name: /rechazar/i })).toBeInTheDocument();

    const filaEnRevision = screen.getByText('Estudiante En Revision').closest('tr')!;
    expect(within(filaEnRevision).getByRole('button', { name: /enviar al profesional/i })).toBeInTheDocument();
    expect(within(filaEnRevision).getByRole('button', { name: /rechazar/i })).toBeInTheDocument();

    const filaNotificado = screen.getByText('Estudiante Notificado').closest('tr')!;
    expect(within(filaNotificado).queryByRole('button', { name: /enviar al profesional/i })).not.toBeInTheDocument();
    expect(within(filaNotificado).queryByRole('button', { name: /rechazar/i })).not.toBeInTheDocument();
    expect(within(filaNotificado).getByRole('button', { name: /marcar atendido/i })).toBeInTheDocument();
  });

  it('al enviar al profesional desde EN_REVISION actualiza a NOTIFICADO_PARA_CITA sin profesionalEmail', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <VicerrectorPostuladosPage />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText('Estudiante En Revision')).toBeInTheDocument();
    });

    const filaEnRevision = screen.getByText('Estudiante En Revision').closest('tr')!;
    await user.click(within(filaEnRevision).getByRole('button', { name: /enviar al profesional/i }));
    await user.click(screen.getByRole('button', { name: /enviar a la psicóloga/i }));

    await waitFor(() => {
      expect(followupApi.put).toHaveBeenCalledWith(
        API_ENDPOINTS.followup.postulacionEstado('p-en-revision'),
        {
          estado: 'NOTIFICADO_PARA_CITA',
          observacion: null,
          actorRole: 'VICERRECTOR',
          actorCode: 'vicerrector@ufps.edu.co',
        },
      );
    });
  });

  it('muestra badge Automática · AC012 y filtra por origen en Vicerrector', async () => {
    const user = userEvent.setup();
    vi.mocked(followupApi.get).mockResolvedValueOnce({
      data: [
        ...MOCK_POSTULACIONES,
        {
          id: 'p-ac012',
          studentCode: '1152100',
          studentName: 'Estudiante AC012 Auto',
          programCode: '115',
          applicantCode: 'SISTEMA_AC012',
          applicantRole: 'SISTEMA',
          servicio: 'POR_ASIGNAR',
          reason: 'Postulación automática por matrícula condicional AC012 (2026-I)',
          status: 'SIN_ATENDER',
          origin: 'SISTEMA_AC012',
          period: '2026-I',
          createdAt: '2026-12-04T10:00:00',
        },
      ],
    });

    render(
      <MemoryRouter>
        <VicerrectorPostuladosPage />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText('Estudiante AC012 Auto')).toBeInTheDocument();
    });

    const filaAuto = screen.getByText('Estudiante AC012 Auto').closest('tr')!;
    expect(within(filaAuto).getByText('Automática · AC012')).toBeInTheDocument();

    // Contador "Pendientes de revisión" incluye SIN_ATENDER (manual + automática AC012) + EN_REVISION = 3
    const cardPendientes = screen.getByText('Pendientes de revisión').closest('div')!;
    const statsGrid = cardPendientes.parentElement!;
    const cardCita = within(statsGrid).getByText('Cita agendada').closest('div')!;
    expect(cardPendientes).toHaveTextContent('3');
    expect(cardCita).toHaveTextContent('1');

    // Al filtrar por origen Automática · AC012 los contadores respetan el filtro
    await user.selectOptions(screen.getByLabelText('Filtrar por origen'), 'SISTEMA_AC012');
    expect(screen.getByText('Estudiante AC012 Auto')).toBeInTheDocument();
    expect(screen.queryByText('Estudiante En Revision')).not.toBeInTheDocument();
    expect(cardPendientes).toHaveTextContent('1');
    expect(cardCita).toHaveTextContent('0');

    // Al volver a todos y filtrar por botón "Pendiente revisión", incluye SIN_ATENDER y EN_REVISION
    await user.selectOptions(screen.getByLabelText('Filtrar por origen'), '');
    await user.click(screen.getByRole('button', { name: 'Pendiente revisión' }));
    expect(screen.getByText('Estudiante AC012 Auto')).toBeInTheDocument();
    expect(screen.getByText('Estudiante Sin Atender')).toBeInTheDocument();
    expect(screen.getByText('Estudiante En Revision')).toBeInTheDocument();
    expect(screen.queryByText('Estudiante Notificado')).not.toBeInTheDocument();
  });
});
