import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { PostulacionesListPage } from './PostulacionesListPage';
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

vi.mock('react-hot-toast', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

describe('PostulacionesListPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useAuthStore.setState({
      user: {
        id: 'jp-1',
        username: 'jefe.plan@ufps.edu.co',
        email: 'jefe.plan@ufps.edu.co',
        nombre: 'Luis Fuentes',
        rol: 'JEFE_DE_PLAN',
      },
      token: 'jwt-test',
    });
    vi.mocked(followupApi.get).mockResolvedValue({
      data: [
        {
          id: 'jp-post-1',
          studentCode: '1066000005',
          studentName: 'Valentina Castro',
          programCode: '2118',
          applicantCode: 'docente@ufps.edu.co',
          applicantRole: 'DOCENTE',
          servicio: 'PSICOLOGIA',
          reason: 'Acompañamiento académico',
          status: 'SIN_ATENDER',
          createdAt: '2026-12-01T10:00:00',
        },
      ],
    });
    vi.mocked(followupApi.put).mockResolvedValue({ data: {} });
    vi.mocked(followupApi.post).mockResolvedValue({ data: {} });
  });

  it('envia actorRole y actorCode al aprobar una postulacion desde Jefe de Plan', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <PostulacionesListPage />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText('Valentina Castro')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /aprobar/i }));
    await user.click(screen.getByRole('button', { name: /aprobar y enviar/i }));

    await waitFor(() => {
      expect(followupApi.put).toHaveBeenCalledWith(
        API_ENDPOINTS.followup.postulacionEstado('jp-post-1'),
        {
          estado: 'EN_REVISION',
          observacion: null,
          actorRole: 'JEFE_DE_PLAN',
          actorCode: 'jefe.plan@ufps.edu.co',
        },
      );
    });
  });
});
