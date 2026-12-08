import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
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
    nombreDocente: 'María López Vargas',
    correoDocente: 'maria.lopez@ufps.edu.co',
    cortes: {
      corte1: 4.4,
      corte2: 3.5,
      corte3: 2.6,
      examenFinal: null,
      habilitacion: 3.4,
      definitiva: 3.5,
    },
  },
  {
    codigo: '090400',
    nombre: 'BASE DE DATOS I',
    creditos: 4,
    semestre: 4,
    grupo: '1',
    horario: 'LMV 11:00-13:00',
    codigoDocente: '10000008',
    nombreDocente: 'Felipe Torres Aguirre',
    correoDocente: 'felipe.torres@ufps.edu.co',
    cortes: {
      corte1: 3.8,
      corte2: 4.0,
      corte3: 3.9,
      examenFinal: 4.1,
      habilitacion: null,
      definitiva: 4.0,
    },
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

  it('muestra materias con 1P..DEF y despliega detalle en linea debajo de la fila con datos del docente', async () => {
    vi.spyOn(estudiantePortalService, 'getCoursesWithGrades').mockResolvedValue({
      data: sampleCourses,
      isDemo: false,
    });

    const user = userEvent.setup();
    const { container } = renderPage();

    expect(await screen.findByText('ESTRUCTURAS DE DATOS')).toBeInTheDocument();
    expect(screen.getByText('BASE DE DATOS I')).toBeInTheDocument();
    expect(screen.getAllByText('EH').length).toBe(2);

    const firstRow = screen.getByTestId('course-row-080300');
    const secondRow = screen.getByTestId('course-row-090400');

    expect(firstRow.querySelectorAll('[data-grade-category="verde"]').length).toBe(1);
    expect(firstRow.querySelectorAll('[data-grade-category="amarillo"]').length).toBe(3);
    expect(firstRow.querySelectorAll('[data-grade-category="rojo"]').length).toBe(1);
    expect(firstRow.querySelectorAll('[data-grade-category="gris"]').length).toBe(1);

    await user.click(firstRow);
    const detail = await screen.findByTestId('course-detail-panel');

    // El detalle se abre inmediatamente debajo de la fila seleccionada y antes de la siguiente fila
    expect(firstRow.compareDocumentPosition(detail) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(detail.compareDocumentPosition(secondRow) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

    expect(detail.textContent).toContain('ESTRUCTURAS DE DATOS');
    expect(detail.textContent).toContain('María López Vargas');
    expect(detail.textContent).toContain('10000002');
    expect(detail.textContent).toContain('maria.lopez@ufps.edu.co');
    expect(detail.textContent).toContain('MJ 14:00-16:00');
    expect(detail.textContent).toContain('Habilitación');
    expect(container).toBeTruthy();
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
