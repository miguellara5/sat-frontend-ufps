import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import PsicologoCitasPage from './PsicologoCitasPage';
import { followupApi } from '../../../lib/axios';
import { API_ENDPOINTS } from '../../../config/apiEndpoints';
import { useAuthStore } from '../../../store/authStore';

vi.mock('../../../lib/axios', () => ({
  followupApi: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
  },
}));

describe('PsicologoCitasPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useAuthStore.setState({
      user: {
        id: 'psi-1',
        username: 'psicologo@ufps.edu.co',
        email: 'psicologo@ufps.edu.co',
        nombre: 'Dra. Psicologia',
        rol: 'PSICOLOGO',
        roles: ['PSICOLOGO'],
      },
      token: 'jwt-test',
    });
    vi.mocked(followupApi.get).mockResolvedValue({ data: [] });
  });

  it('pasa por EN_REVISION antes de NOTIFICADO_PARA_CITA al crear una nueva cita', async () => {
    vi.mocked(followupApi.post).mockResolvedValueOnce({ data: { id: 'app-new-1' } });
    vi.mocked(followupApi.put).mockResolvedValue({ data: {} });

    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <PsicologoCitasPage />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /nueva cita/i })).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /nueva cita/i }));
    await user.type(screen.getByPlaceholderText('Ej: 1152465'), '1152465');
    await user.type(screen.getByPlaceholderText('Describe el motivo de la cita...'), 'Seguimiento academico');
    await user.click(screen.getByRole('button', { name: /crear cita/i }));

    await waitFor(() => {
      expect(followupApi.put).toHaveBeenCalledTimes(2);
    });

    expect(followupApi.post).toHaveBeenCalledWith(
      API_ENDPOINTS.followup.applications,
      expect.objectContaining({
        studentCode: '1152465',
        applicantRole: 'PSICOLOGO',
        servicio: 'PSICOLOGIA',
      }),
    );

    const estadoUrl = API_ENDPOINTS.followup.postulacionEstado('app-new-1');
    expect(vi.mocked(followupApi.put).mock.calls[0]).toEqual([
      estadoUrl,
      {
        estado: 'EN_REVISION',
        observacion: null,
        actorRole: 'PSICOLOGO',
        actorCode: 'psicologo@ufps.edu.co',
      },
    ]);
    expect(vi.mocked(followupApi.put).mock.calls[1]).toEqual([
      estadoUrl,
      {
        estado: 'NOTIFICADO_PARA_CITA',
        observacion: null,
        profesionalEmail: 'psicologo@ufps.edu.co',
        actorRole: 'PSICOLOGO',
        actorCode: 'psicologo@ufps.edu.co',
      },
    ]);
  });

  it('usa username como profesionalEmail cuando user.email no esta definido', async () => {
    useAuthStore.setState({
      user: {
        id: 'psi-2',
        username: 'psi.bienestar@ufps.edu.co',
        nombre: 'Psicologa',
        rol: 'PSICOLOGO',
      },
      token: 'jwt-test',
    });
    vi.mocked(followupApi.post).mockResolvedValueOnce({ data: { id: 'app-new-2' } });
    vi.mocked(followupApi.put).mockResolvedValue({ data: {} });

    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <PsicologoCitasPage />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /nueva cita/i })).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /nueva cita/i }));
    await user.type(screen.getByPlaceholderText('Ej: 1152465'), '1152465');
    await user.type(screen.getByPlaceholderText('Describe el motivo de la cita...'), 'Seguimiento');
    await user.click(screen.getByRole('button', { name: /crear cita/i }));

    await waitFor(() => {
      expect(followupApi.put).toHaveBeenCalledTimes(2);
    });

    expect(vi.mocked(followupApi.put).mock.calls[1][1]).toEqual(
      expect.objectContaining({
        estado: 'NOTIFICADO_PARA_CITA',
        profesionalEmail: 'psi.bienestar@ufps.edu.co',
      }),
    );
  });

  it('al derivar al medico crea postulacion MEDICINA y la pasa a EN_REVISION', async () => {
    vi.mocked(followupApi.get).mockResolvedValue({
      data: [
        {
          id: 'cita-psi-1',
          studentCode: '1066000001',
          studentName: 'Laura Suarez',
          programCode: '2118',
          applicantCode: 'psicologo@ufps.edu.co',
          applicantRole: 'PSICOLOGO',
          servicio: 'PSICOLOGIA',
          reason: 'Seguimiento psicologico',
          status: 'NOTIFICADO_PARA_CITA',
          createdAt: '2026-12-01T10:00:00',
        },
      ],
    });
    vi.mocked(followupApi.post).mockResolvedValueOnce({ data: { id: 'med-deriv-1' } });
    vi.mocked(followupApi.put).mockResolvedValueOnce({ data: {} });

    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <PsicologoCitasPage />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText('Laura Suarez')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /derivar al médico/i }));
    await user.type(
      screen.getByPlaceholderText('Describe el motivo por el que se deriva al médico...'),
      'Valoracion medica prioritaria',
    );
    const submitButtons = screen.getAllByRole('button', { name: /derivar al médico/i });
    await user.click(submitButtons[submitButtons.length - 1]);

    await waitFor(() => {
      expect(followupApi.put).toHaveBeenCalledTimes(1);
    });

    expect(followupApi.post).toHaveBeenCalledWith(
      API_ENDPOINTS.followup.applications,
      expect.objectContaining({
        studentCode: '1066000001',
        studentName: 'Laura Suarez',
        programCode: '2118',
        applicantCode: 'psicologo@ufps.edu.co',
        applicantRole: 'PSICOLOGO',
        servicio: 'MEDICINA',
        reason: 'Valoracion medica prioritaria',
      }),
    );
    expect(followupApi.put).toHaveBeenCalledWith(
      API_ENDPOINTS.followup.postulacionEstado('med-deriv-1'),
      {
        estado: 'EN_REVISION',
        observacion: null,
        actorRole: 'PSICOLOGO',
        actorCode: 'psicologo@ufps.edu.co',
      },
    );
  });
});
