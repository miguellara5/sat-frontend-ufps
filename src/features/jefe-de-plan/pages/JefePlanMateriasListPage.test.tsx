import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { JefePlanMateriasListPage } from './JefePlanMateriasListPage';
import { siaApi } from '../../../lib/axios';
import { riesgoService } from '../../alerts/services/riesgoService';
import { useAuthStore } from '../../../store/authStore';

vi.mock('../../../lib/axios', () => ({
  siaApi: {
    get: vi.fn(),
  },
}));

vi.mock('../../alerts/services/riesgoService', () => ({
  riesgoService: {
    porPrograma: vi.fn(),
  },
}));

function renderWithQuery() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <JefePlanMateriasListPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('JefePlanMateriasListPage - todos los semestres y aviso de simulados', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useAuthStore.setState({
      user: {
        id: 'jp-1',
        username: 'jefe.plan@ufps.edu.co',
        email: 'jefe.plan@ufps.edu.co',
        nombre: 'Jefe de Plan',
        rol: 'JEFE_DE_PLAN',
        programa: '2119',
      },
      token: 'jwt-test',
    });
    vi.mocked(riesgoService.porPrograma).mockResolvedValue({
      periodo: '2026-I',
      semaforo: { sinRiesgo: 5, leve: 2, moderado: 1, critico: 1, ac012: 1 },
      total: 10,
      estudiantes: [],
    });
  });

  it('carga semestres del programa de la sesión, agrupa por semestre y permite filtrar con selector', async () => {
    const user = userEvent.setup();
    vi.mocked(siaApi.get).mockImplementation(async (url: string) => {
      if (url === '/sia/programas/2119/semestres') {
        return { data: { semestres: 2 } } as never;
      }
      if (url === '/sia/programas/2119/semestres/1/cursos') {
        return {
          data: [
            {
              codCarMat: '2119',
              codigo: '2119101',
              nombre: 'CÁLCULO DIFERENCIAL',
              creditos: 4,
              semestre: 1,
              grupo: 'A',
              fuenteDatos: 'SIA',
            },
          ],
        } as never;
      }
      if (url === '/sia/programas/2119/semestres/2/cursos') {
        return {
          data: [
            {
              codCarMat: '2119',
              codigo: '2119201',
              nombre: 'FÍSICA MECÁNICA',
              creditos: 4,
              semestre: 2,
              grupo: 'B',
              fuenteDatos: 'MOCK',
            },
          ],
        } as never;
      }
      throw new Error(`Unexpected URL ${url}`);
    });

    renderWithQuery();

    await waitFor(() => {
      expect(screen.getByTestId('semestre-group-1')).toBeInTheDocument();
      expect(screen.getByTestId('semestre-group-2')).toBeInTheDocument();
    });

    // Programa leído de la sesión y aclaración de docente/grupo simulados visible
    expect(screen.getByText(/Programa 2119/)).toBeInTheDocument();
    expect(screen.getByText(/docente y grupo/i)).toBeInTheDocument();
    expect(screen.queryByTestId('datos-simulados-banner')).not.toBeInTheDocument();

    // Agrupación y badges de fuente SIA / SIMULADO
    const g1 = screen.getByTestId('semestre-group-1');
    expect(g1).toHaveTextContent('CÁLCULO DIFERENCIAL');
    expect(within(g1).getByText('SIA')).toBeInTheDocument();

    const g2 = screen.getByTestId('semestre-group-2');
    expect(g2).toHaveTextContent('FÍSICA MECÁNICA');
    expect(within(g2).getByText('SIMULADO')).toBeInTheDocument();

    // Selector de semestre (por defecto "TODOS") permite filtrar a Semestre 2
    const select = screen.getByLabelText('Filtrar por semestre');
    expect(select).toHaveValue('TODOS');
    await user.selectOptions(select, '2');

    await waitFor(() => {
      expect(screen.queryByTestId('semestre-group-1')).not.toBeInTheDocument();
      expect(screen.getByTestId('semestre-group-2')).toBeInTheDocument();
    });
  });

  it('muestra aviso visible "Datos simulados" cuando falla la consulta al SIA', async () => {
    vi.mocked(siaApi.get).mockRejectedValue(new Error('502 Bad Gateway'));

    renderWithQuery();

    await waitFor(() => {
      expect(screen.getByTestId('datos-simulados-banner')).toHaveTextContent(
        'Datos simulados',
      );
    });
    expect(screen.getAllByText('SIMULADO').length).toBeGreaterThanOrEqual(1);
  });
});
