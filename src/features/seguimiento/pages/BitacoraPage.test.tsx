import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { BitacoraPage } from './BitacoraPage';
import { followupApi, studentApi } from '../../../lib/axios';
import { API_ENDPOINTS } from '../../../config/apiEndpoints';
import { useAuthStore } from '../../../store/authStore';

vi.mock('../../../lib/axios', () => ({
  followupApi: {
    get: vi.fn(),
    post: vi.fn(),
  },
  studentApi: {
    get: vi.fn(),
  },
}));

describe('BitacoraPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useAuthStore.setState({
      user: {
        id: 'doc-1',
        username: 'docente@ufps.edu.co',
        email: 'docente@ufps.edu.co',
        nombre: 'Juan García',
        rol: 'DOCENTE',
      },
      token: 'jwt-test',
    });
  });

  it('usa el codigo de la ruta sin generar datos sinteticos si student-service no responde', async () => {
    vi.mocked(followupApi.get).mockImplementation(async (url: string) => {
      if (url === API_ENDPOINTS.followup.binnacleByStudent('1066000005')) {
        return {
          data: [
            {
              id: 'b-1',
              codigoEstudiante: '1066000005',
              texto: 'Seguimiento en clase',
              rol: 'DOCENTE',
              fechaRegistro: '2026-12-08T10:00:00Z',
            },
          ],
        };
      }
      return { data: [] };
    });
    vi.mocked(studentApi.get).mockRejectedValueOnce(new Error('502'));

    render(
      <MemoryRouter initialEntries={['/materias/2118-070200-1/estudiante/1066000005/bitacora']}>
        <Routes>
          <Route
            path="/materias/:materiaId/estudiante/:estudianteId/bitacora"
            element={<BitacoraPage />}
          />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText('Seguimiento en clase')).toBeInTheDocument();
    });
    expect(followupApi.get).toHaveBeenCalledWith(API_ENDPOINTS.followup.binnacleByStudent('1066000005'));
    expect(screen.getByText('1066000005')).toBeInTheDocument();
    expect(screen.queryByText(/C\.C\./i)).not.toBeInTheDocument();
  });
});
