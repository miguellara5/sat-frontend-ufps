import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { JefePlanHomePage } from './JefePlanHomePage';
import { riesgoService } from '../../alerts/services/riesgoService';
import { useAuthStore } from '../../../store/authStore';

vi.mock('../../alerts/services/riesgoService', () => ({
  riesgoService: {
    sync: vi.fn(),
    porPrograma: vi.fn(),
  },
}));

describe('JefePlanHomePage - carga rápida de snapshots', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useAuthStore.setState({
      user: {
        id: 'jp-1',
        username: 'jefe.plan@ufps.edu.co',
        email: 'jefe.plan@ufps.edu.co',
        nombre: 'Jefe de Plan',
        rol: 'JEFE_DE_PLAN',
        programa: '115',
      },
      token: 'jwt-test',
    });
    vi.mocked(riesgoService.sync).mockResolvedValue({
      programa: '115',
      periodo: '2026-I',
      sincronizados: 10,
    });
  });

  it('no llama sync al montar cuando ya hay datos y sí lo llama al pulsar Sincronizar SIA', async () => {
    const user = userEvent.setup();
    vi.mocked(riesgoService.porPrograma).mockResolvedValue({
      periodo: '2026-I',
      semaforo: { sinRiesgo: 5, leve: 2, moderado: 1, critico: 1, ac012: 1 },
      total: 10,
      estudiantes: [],
      ultimaSincronizacion: '2026-12-09T05:30:00',
    });

    render(
      <MemoryRouter>
        <JefePlanHomePage />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText(/última sincronización:/i)).toBeInTheDocument();
    });
    expect(riesgoService.sync).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: /sincronizar sia/i }));
    await waitFor(() => {
      expect(riesgoService.sync).toHaveBeenCalledWith('115', '2026-I');
    });
  });

  it('llama sync automáticamente al montar cuando porPrograma retorna total 0', async () => {
    vi.mocked(riesgoService.porPrograma)
      .mockResolvedValueOnce({
        periodo: '2026-I',
        semaforo: { sinRiesgo: 0, leve: 0, moderado: 0, critico: 0, ac012: 0 },
        total: 0,
        estudiantes: [],
      })
      .mockResolvedValueOnce({
        periodo: '2026-I',
        semaforo: { sinRiesgo: 5, leve: 2, moderado: 1, critico: 1, ac012: 1 },
        total: 10,
        estudiantes: [],
      });

    render(
      <MemoryRouter>
        <JefePlanHomePage />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(riesgoService.sync).toHaveBeenCalledWith('115', '2026-I');
    });
  });
});
