import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import DashboardPage from './DashboardPage';
import { riesgoService } from '../../alerts/services/riesgoService';
import { postulacionService } from '../../materias/services/postulacionService';
import { useAuthStore } from '../../../store/authStore';

vi.mock('../../alerts/services/riesgoService', () => ({
  riesgoService: {
    getFacultades: vi.fn(),
    getProgramas: vi.fn(),
    getPeriodos: vi.fn(),
    sync: vi.fn(),
    todos: vi.fn(),
    porPrograma: vi.fn(),
  },
}));

vi.mock('../../materias/services/postulacionService', () => ({
  postulacionService: {
    ejecutarPostulacionAutomaticaAc012: vi.fn(),
  },
}));

describe('DashboardPage - Sincronizar SIA y postulación automática AC012', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useAuthStore.setState({
      user: {
        id: 'vic-1',
        username: 'vicerrector@ufps.edu.co',
        email: 'vicerrector@ufps.edu.co',
        nombre: 'Vicerrector Bienestar',
        rol: 'VICERRECTOR',
      },
      token: 'jwt-test',
    });
    vi.mocked(riesgoService.getFacultades).mockResolvedValue([
      { id: 'FING', nombre: 'Facultad de Ingenierías', programas: [{ codigo: '115', nombre: 'INGENIERÍA DE SISTEMAS' }] },
    ]);
    vi.mocked(riesgoService.getProgramas).mockResolvedValue(['115']);
    vi.mocked(riesgoService.getPeriodos).mockResolvedValue([
      { id: '2026-I', nombre: '2026-I', esActual: true },
    ]);
    vi.mocked(riesgoService.sync).mockResolvedValue({ programa: '115', periodo: '2026-I', sincronizados: 109 });
    vi.mocked(riesgoService.todos).mockResolvedValue({
      periodo: '2026-I',
      semaforo: { sinRiesgo: 10, leve: 3, moderado: 2, critico: 1, ac012: 93 },
      total: 109,
      estudiantes: [],
      ultimaSincronizacion: '2026-12-09T05:30:00',
    });
  });

  it('no llama sync al montar si hay snapshots, muestra última sincronización y sí llama sync + POST /ac012/auto al pulsar Sincronizar SIA', async () => {
    const user = userEvent.setup();
    vi.mocked(postulacionService.ejecutarPostulacionAutomaticaAc012).mockResolvedValueOnce({
      periodo: '2026-I',
      consultados: 98,
      creadas: 88,
      omitidasYaExistentes: 3,
      omitidasConPostulacionAbierta: 1,
      omitidasPorPrograma: 4,
      omitidasPorEstado: 2,
      porPrograma: { '115': 88 },
    });

    render(
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText('Facultad de Ingenierías')).toBeInTheDocument();
    });

    // Al montar con datos en MongoDB (total > 0), no debe llamar sync
    expect(riesgoService.sync).not.toHaveBeenCalled();
    expect(screen.getByText(/última sincronización:/i)).toBeInTheDocument();

    // Solo debe existir el botón Sincronizar SIA, sin botón nuevo separado para AC012
    const syncButtons = screen.getAllByRole('button', { name: /sincronizar sia/i });
    expect(syncButtons).toHaveLength(1);

    await user.click(syncButtons[0]);

    await waitFor(() => {
      expect(riesgoService.sync).toHaveBeenCalledWith('115', '2026-I');
      expect(postulacionService.ejecutarPostulacionAutomaticaAc012).toHaveBeenCalledWith('2026-I');
    });

    expect(screen.getByRole('status')).toHaveTextContent(
      'Postulaciones AC012 (2026-I): 88 creadas, 3 omitidas por existir, 1 por postulación abierta, 4 por programa y 2 por estado.',
    );
  });

  it('llama sync automáticamente al montar cuando todos retorna total 0', async () => {
    vi.mocked(riesgoService.todos)
      .mockResolvedValueOnce({
        periodo: '2026-I',
        semaforo: { sinRiesgo: 0, leve: 0, moderado: 0, critico: 0, ac012: 0 },
        total: 0,
        estudiantes: [],
      })
      .mockResolvedValueOnce({
        periodo: '2026-I',
        semaforo: { sinRiesgo: 10, leve: 3, moderado: 2, critico: 1, ac012: 93 },
        total: 109,
        estudiantes: [],
      });

    render(
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(riesgoService.sync).toHaveBeenCalledWith('115', '2026-I');
    });
  });

  it('muestra aviso claro si falla POST /ac012/auto sin romper el dashboard', async () => {
    const user = userEvent.setup();
    vi.mocked(postulacionService.ejecutarPostulacionAutomaticaAc012).mockRejectedValueOnce(new Error('502'));

    render(
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText('Facultad de Ingenierías')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /sincronizar sia/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(
        'no se pudieron generar las postulaciones automáticas AC012',
      );
    });
  });
});
