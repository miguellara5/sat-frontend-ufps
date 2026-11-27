import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { PerfilAcademicoEstudiantePage } from './PerfilAcademicoEstudiantePage';
import { estudiantePortalService } from '../services/estudiantePortalService';
import { useAuthStore } from '../../../store/authStore';
import RoleRoute from '../../../routes/RoleRoute';
import type { StudentCourseWithGrades } from '../types/estudianteTypes';

const sampleCourses: StudentCourseWithGrades[] = [
  {
    codigo: '080300',
    nombre: 'ESTRUCTURAS DE DATOS',
    creditos: 4,
    semestre: 3,
    grupo: '1',
    horario: 'MJ 14:00-16:00',
    codigoDocente: '10000002',
    cortes: { corte1: 4.4, corte2: 3.5, corte3: 2.6, examenFinal: null, definitiva: 3.5 },
  },
];

function renderPage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/estudiante/perfil-academico']}>
        <Routes>
          <Route path="/estudiante/perfil-academico" element={<PerfilAcademicoEstudiantePage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('PerfilAcademicoEstudiantePage', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    useAuthStore.setState({
      token: 'fake-jwt',
      user: {
        id: '1152101',
        username: '1152101',
        nombre: 'Juan Perez',
        email: 'juan@ufps.edu.co',
        rol: 'ESTUDIANTE',
      },
    });
  });

  it('muestra materias con sus datos y colores de notas segun la escala establecida', async () => {
    vi.spyOn(estudiantePortalService, 'getCoursesWithGrades').mockResolvedValue({
      data: sampleCourses,
      isDemo: true,
    });

    const { container } = renderPage();

    expect(await screen.findByText('ESTRUCTURAS DE DATOS')).toBeInTheDocument();
    expect(screen.getByText('4 créditos')).toBeInTheDocument();
    expect(screen.getByText(/Grupo 1/i)).toBeInTheDocument();
    expect(screen.getByText(/MJ 14:00-16:00/i)).toBeInTheDocument();
    expect(screen.getByText(/10000002/)).toBeInTheDocument();

    expect(container.querySelectorAll('[data-grade-category="verde"]').length).toBe(1);
    expect(container.querySelectorAll('[data-grade-category="naranja"]').length).toBe(2);
    expect(container.querySelectorAll('[data-grade-category="rojo"]').length).toBe(1);
    expect(container.querySelectorAll('[data-grade-category="gris"]').length).toBe(1);
  });

  it('muestra estado vacio cuando no hay materias inscritas', async () => {
    vi.spyOn(estudiantePortalService, 'getCoursesWithGrades').mockResolvedValue({
      data: [],
      isDemo: false,
    });

    renderPage();

    expect(
      await screen.findByText(/No tienes materias matriculadas registradas/i),
    ).toBeInTheDocument();
  });

  it('muestra estado de error cuando falla la consulta', async () => {
    vi.spyOn(estudiantePortalService, 'getCoursesWithGrades').mockRejectedValue(
      new Error('Error de red'),
    );

    renderPage();

    expect(
      await screen.findByText(/No se pudieron cargar tus asignaturas/i),
    ).toBeInTheDocument();
  });

  it('restringe el acceso a roles distintos de ESTUDIANTE', async () => {
    useAuthStore.setState({
      token: 'fake-jwt',
      user: {
        id: '2001',
        username: 'docente1',
        nombre: 'Docente Prueba',
        email: 'docente@ufps.edu.co',
        rol: 'DOCENTE',
      },
    });

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={['/estudiante/perfil-academico']}>
          <Routes>
            <Route element={<RoleRoute roles={['ESTUDIANTE']} />}>
              <Route
                path="/estudiante/perfil-academico"
                element={<PerfilAcademicoEstudiantePage />}
              />
            </Route>
            <Route path="/materias" element={<div>Redirigido a materias</div>} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>,
    );

    await waitFor(() => {
      expect(screen.getByText('Redirigido a materias')).toBeInTheDocument();
    });
  });
});
