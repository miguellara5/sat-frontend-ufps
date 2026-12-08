import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import MedicoPostuladosPage from './MedicoPostuladosPage';
import { followupApi } from '../../../lib/axios';
import { API_ENDPOINTS } from '../../../config/apiEndpoints';
import { useAuthStore } from '../../../store/authStore';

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

describe('MedicoPostuladosPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useAuthStore.setState({
      user: {
        id: 'med-1',
        username: 'medico.bienestar@ufps.edu.co',
        nombre: 'Dr. Medico',
        rol: 'MEDICO',
      },
      token: 'jwt-test',
    });
    vi.mocked(followupApi.get).mockResolvedValue({
      data: [
        {
          id: 'med-post-1',
          studentCode: '1150010',
          studentName: 'Carlos Ruiz',
          programCode: '115',
          applicantCode: 'PSI01',
          applicantRole: 'PSICOLOGO',
          servicio: 'MEDICINA',
          reason: 'Derivacion medica',
          status: 'EN_REVISION',
          createdAt: '2026-12-01T10:00:00',
        },
      ],
    });
    vi.mocked(followupApi.put).mockResolvedValue({ data: {} });
  });

  it('envia profesionalEmail del medico autenticado al agendar cita', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <MedicoPostuladosPage />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText('Carlos Ruiz')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /agendar cita/i }));

    await waitFor(() => {
      expect(followupApi.put).toHaveBeenCalledWith(
        API_ENDPOINTS.followup.postulacionEstado('med-post-1'),
        {
          estado: 'NOTIFICADO_PARA_CITA',
          observacion: null,
          profesionalEmail: 'medico.bienestar@ufps.edu.co',
          actorRole: 'MEDICO',
          actorCode: 'medico.bienestar@ufps.edu.co',
        },
      );
    });
  });
});
