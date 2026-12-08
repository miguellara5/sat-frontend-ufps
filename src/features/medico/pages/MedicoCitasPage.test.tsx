import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import MedicoCitasPage from './MedicoCitasPage';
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

describe('MedicoCitasPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useAuthStore.setState({
      user: {
        id: 'med-1',
        username: 'medico@ufps.edu.co',
        nombre: 'Dr. Medico',
        rol: 'MEDICO',
      },
      token: 'jwt-test',
    });
    vi.mocked(followupApi.get).mockResolvedValue({ data: [] });
  });

  it('envia profesionalEmail al pasar a NOTIFICADO_PARA_CITA al crear cita medica', async () => {
    vi.mocked(followupApi.post).mockResolvedValueOnce({ data: { id: 'med-app-1' } });
    vi.mocked(followupApi.put).mockResolvedValue({ data: {} });

    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <MedicoCitasPage />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /nueva cita/i })).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /nueva cita/i }));
    await user.type(screen.getByPlaceholderText('Ej: 1152465'), '1152999');
    await user.type(screen.getByPlaceholderText('Describe el motivo de la cita médica...'), 'Valoracion medica');
    await user.click(screen.getByRole('button', { name: /crear cita/i }));

    await waitFor(() => {
      expect(followupApi.put).toHaveBeenCalledTimes(2);
    });

    const estadoUrl = API_ENDPOINTS.followup.postulacionEstado('med-app-1');
    expect(vi.mocked(followupApi.put).mock.calls[0]).toEqual([
      estadoUrl,
      {
        estado: 'EN_REVISION',
        observacion: null,
        actorRole: 'MEDICO',
        actorCode: 'medico@ufps.edu.co',
      },
    ]);
    expect(vi.mocked(followupApi.put).mock.calls[1]).toEqual([
      estadoUrl,
      {
        estado: 'NOTIFICADO_PARA_CITA',
        observacion: null,
        profesionalEmail: 'medico@ufps.edu.co',
        actorRole: 'MEDICO',
        actorCode: 'medico@ufps.edu.co',
      },
    ]);
  });
});
