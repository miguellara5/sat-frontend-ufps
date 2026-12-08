import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { JefePlanPostularEstudiantePage } from './JefePlanPostularEstudiantePage';
import { followupApi, studentApi } from '../../../lib/axios';
import { API_ENDPOINTS } from '../../../config/apiEndpoints';
import { postulacionService } from '../../materias/services/postulacionService';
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

describe('JefePlanPostularEstudiantePage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useAuthStore.setState({
      user: {
        id: 'jp-1',
        username: 'luis.fuentes@ufps.edu.co',
        email: 'luis.fuentes@ufps.edu.co',
        nombre: 'Luis Fuentes',
        rol: 'JEFE_DE_PLAN',
        roles: ['JEFE_DE_PLAN'],
      },
      token: 'jwt-test',
    });
  });

  it('toma datos reales de student-service y envia payload real y role JEFE_DE_PLAN a la bitacora', async () => {
    vi.mocked(studentApi.get).mockResolvedValueOnce({
      data: {
        codigo: '1066000006',
        documento: '1066000006',
        primerNombre: 'Daniela',
        segundoNombre: 'Patricia',
        primerApellido: 'Ortega',
        segundoApellido: 'Leal',
        correo: 'daniela.ortega.real@ufps.edu.co',
        programa: 'INGENIERÍA DE SISTEMAS',
        semestre: '5',
      },
    });
    vi.spyOn(postulacionService, 'porEstudiante').mockResolvedValueOnce([]);
    const spyCrear = vi.spyOn(postulacionService, 'crear').mockResolvedValueOnce({
      id: 'post-jp-1',
      studentCode: '1066000006',
      studentName: 'Daniela Patricia Ortega Leal',
      programCode: 'INGENIERÍA DE SISTEMAS',
      applicantCode: 'luis.fuentes@ufps.edu.co',
      applicantRole: 'JEFE_DE_PLAN',
      servicio: 'PSICOLOGIA',
      reason: '[Académico] Bajo rendimiento en primer corte',
      status: 'SIN_ATENDER',
    });
    const spyEstado = vi
      .spyOn(postulacionService, 'actualizarEstado')
      .mockResolvedValueOnce({
        id: 'post-jp-1',
        studentCode: '1066000006',
        studentName: 'Daniela Patricia Ortega Leal',
        programCode: 'INGENIERÍA DE SISTEMAS',
        applicantCode: 'luis.fuentes@ufps.edu.co',
        applicantRole: 'JEFE_DE_PLAN',
        servicio: 'PSICOLOGIA',
        reason: '[Académico] Bajo rendimiento en primer corte',
        status: 'EN_REVISION',
      });
    vi.mocked(followupApi.post).mockResolvedValueOnce({ data: {} });

    const user = userEvent.setup();
    render(
      <MemoryRouter
        initialEntries={[
          {
            pathname: '/director/materias/2118-070200-1/estudiante/1066000006/postular',
            state: {
              codigo: '1066000006',
              nombres: 'NombreNavState',
              apellidos: 'ApellidoNavState',
              nivelRiesgo: 'Moderado',
            },
          },
        ]}
      >
        <Routes>
          <Route
            path="/director/materias/:materiaId/estudiante/:estudianteId/postular"
            element={<JefePlanPostularEstudiantePage />}
          />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(
        screen.getByPlaceholderText('Describa brevemente la situación del estudiante...'),
      ).toBeInTheDocument();
    });

    expect(studentApi.get).toHaveBeenCalledWith(API_ENDPOINTS.students.byCode('1066000006'));

    await user.type(
      screen.getByPlaceholderText('Describa brevemente la situación del estudiante...'),
      'Bajo rendimiento en primer corte',
    );
    await user.click(screen.getByRole('button', { name: /postular y aprobar/i }));

    await waitFor(() => {
      expect(followupApi.post).toHaveBeenCalledTimes(1);
    });

    expect(spyCrear).toHaveBeenCalledWith(
      expect.objectContaining({
        studentCode: '1066000006',
        studentName: 'Daniela Patricia Ortega Leal',
        studentEmail: 'daniela.ortega.real@ufps.edu.co',
        programCode: 'INGENIERÍA DE SISTEMAS',
        applicantRole: 'JEFE_DE_PLAN',
        servicio: 'PSICOLOGIA',
      }),
    );
    expect(spyEstado).toHaveBeenCalledWith('post-jp-1', 'EN_REVISION');
    expect(followupApi.post).toHaveBeenCalledWith(
      API_ENDPOINTS.followup.binnacle,
      expect.objectContaining({
        student: '1066000006',
        role: 'JEFE_DE_PLAN',
      }),
    );
  });

  it('bloquea el envio y muestra ErrorState con Reintentar si student-service falla', async () => {
    vi.mocked(studentApi.get).mockRejectedValueOnce(new Error('502 Bad Gateway'));
    vi.spyOn(postulacionService, 'porEstudiante').mockResolvedValue([]);

    render(
      <MemoryRouter initialEntries={['/director/materias/2118-070200-1/estudiante/1066000006/postular']}>
        <Routes>
          <Route
            path="/director/materias/:materiaId/estudiante/:estudianteId/postular"
            element={<JefePlanPostularEstudiantePage />}
          />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /reintentar/i })).toBeInTheDocument();
    });
    expect(screen.queryByRole('button', { name: /postular y aprobar/i })).not.toBeInTheDocument();
  });
});
