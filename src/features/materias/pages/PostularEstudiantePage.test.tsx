import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { PostularEstudiantePage } from './PostularEstudiantePage';
import { followupApi, studentApi } from '../../../lib/axios';
import { API_ENDPOINTS } from '../../../config/apiEndpoints';
import { postulacionService } from '../services/postulacionService';
import { useAuthStore } from '../../../store/authStore';

vi.mock('../../../lib/axios', () => ({
  followupApi: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
  },
  studentApi: {
    get: vi.fn(),
  },
}));

vi.mock('react-hot-toast', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

describe('PostularEstudiantePage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useAuthStore.setState({
      user: {
        id: 'doc-1',
        username: 'docente@ufps.edu.co',
        email: 'docente@ufps.edu.co',
        nombre: 'Juan García',
        rol: 'DOCENTE',
        roles: ['DOCENTE'],
      },
      token: 'jwt-test',
    });
  });

  it('consulta student-service y envia studentName, studentEmail y programCode reales', async () => {
    vi.mocked(studentApi.get).mockResolvedValueOnce({
      data: {
        codigo: '1066000005',
        documento: '1066000005',
        primerNombre: 'Valentina',
        segundoNombre: 'Isabel',
        primerApellido: 'Castro',
        segundoApellido: 'Vega',
        correo: 'valentina.castro@ufps.edu.co',
        programa: 'INGENIERÍA DE SISTEMAS',
        semestre: '5',
      },
    });
    vi.spyOn(postulacionService, 'porEstudiante').mockResolvedValue([]);
    const spyCrear = vi.spyOn(postulacionService, 'crear').mockResolvedValueOnce({
      id: 'post-doc-1',
      studentCode: '1066000005',
      studentName: 'Valentina Isabel Castro Vega',
      programCode: 'INGENIERÍA DE SISTEMAS',
      applicantCode: 'docente@ufps.edu.co',
      applicantRole: 'DOCENTE',
      servicio: 'PSICOLOGIA',
      reason: '[Académico] Inasistencia reiterada',
      status: 'SIN_ATENDER',
    });
    vi.mocked(followupApi.post).mockResolvedValueOnce({ data: {} });

    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/materias/2118-070200-1/estudiante/1066000005/postular']}>
        <Routes>
          <Route
            path="/materias/:materiaId/estudiante/:estudianteId/postular"
            element={<PostularEstudiantePage />}
          />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByPlaceholderText('Describa brevemente la situación...')).toBeInTheDocument();
    });

    expect(studentApi.get).toHaveBeenCalledWith(API_ENDPOINTS.students.byCode('1066000005'));
    expect(screen.getByText('valentina.castro@ufps.edu.co')).toBeInTheDocument();

    await user.type(
      screen.getByPlaceholderText('Describa brevemente la situación...'),
      'Inasistencia reiterada',
    );
    await user.click(screen.getByRole('button', { name: /^postular$/i }));

    await waitFor(() => {
      expect(spyCrear).toHaveBeenCalledTimes(1);
    });

    expect(spyCrear).toHaveBeenCalledWith({
      studentCode: '1066000005',
      studentName: 'Valentina Isabel Castro Vega',
      programCode: 'INGENIERÍA DE SISTEMAS',
      applicantCode: 'docente@ufps.edu.co',
      applicantRole: 'DOCENTE',
      reason: '[Académico] Inasistencia reiterada',
      studentEmail: 'valentina.castro@ufps.edu.co',
      servicio: 'PSICOLOGIA',
      applicantEmail: 'docente@ufps.edu.co',
    });
  });

  it('impide enviar y muestra ErrorState con Reintentar cuando student-service falla', async () => {
    vi.mocked(studentApi.get)
      .mockRejectedValueOnce(new Error('Network error'))
      .mockResolvedValueOnce({
        data: {
          codigo: '1066000005',
          documento: '1066000005',
          primerNombre: 'Valentina',
          segundoNombre: null,
          primerApellido: 'Castro',
          segundoApellido: null,
          correo: 'valentina.castro@ufps.edu.co',
          programa: 'INGENIERÍA DE SISTEMAS',
          semestre: '',
        },
      });
    vi.spyOn(postulacionService, 'porEstudiante').mockResolvedValue([]);

    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/materias/2118-070200-1/estudiante/1066000005/postular']}>
        <Routes>
          <Route
            path="/materias/:materiaId/estudiante/:estudianteId/postular"
            element={<PostularEstudiantePage />}
          />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /reintentar/i })).toBeInTheDocument();
    });
    expect(screen.queryByRole('button', { name: /^postular$/i })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /reintentar/i }));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /^postular$/i })).toBeInTheDocument();
    });
  });
});
