import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { CasosBienestarPage, type CasosBienestarConfig } from './CasosBienestarPage';
import { followupApi } from '../../../lib/axios';
import { postulacionService } from '../../materias/services/postulacionService';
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

const CONFIG: CasosBienestarConfig = {
  title: 'Casos psicológicos',
  subtitle: 'Gestión de casos',
  bitacoraPath: (codigo) => `/psicologo/bitacora/${codigo}`,
  binnacleRole: 'psicologo',
  agendarBitacoraLabel: '[Cita psicológica agendada]',
  atenderBitacoraLabel: '[Atención psicológica]',
};

describe('CasosBienestarPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useAuthStore.setState({
      user: {
        id: 'psi-1',
        username: 'psicologo.casos@ufps.edu.co',
        nombre: 'Psicologo',
        rol: 'PSICOLOGO',
      },
      token: 'jwt-test',
    });
    vi.mocked(followupApi.get).mockResolvedValue({
      data: [
        {
          id: 'caso-1',
          studentCode: '1150020',
          studentName: 'Laura Diaz',
          programCode: '115',
          applicantCode: 'DOC01',
          applicantRole: 'DOCENTE',
          servicio: 'PSICOLOGIA',
          reason: 'Apoyo psicologico',
          status: 'NOTIFICADO_PARA_CITA',
          createdAt: '2026-12-01T10:00:00',
        },
      ],
    });
    vi.mocked(followupApi.post).mockResolvedValue({ data: {} });
  });

  it('envia profesionalEmail del usuario autenticado al agendar reunion en handleAgendar', async () => {
    const spyActualizar = vi
      .spyOn(postulacionService, 'actualizarEstado')
      .mockResolvedValue({
        id: 'caso-1',
        studentCode: '1150020',
        studentName: 'Laura Diaz',
        programCode: '115',
        applicantCode: 'DOC01',
        applicantRole: 'DOCENTE',
        reason: 'Apoyo psicologico',
        status: 'NOTIFICADO_PARA_CITA',
      });

    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <CasosBienestarPage config={CONFIG} />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText('Laura Diaz')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /agendar reunión/i }));

    const dateInput = document.querySelector('input[type="date"]') as HTMLInputElement;
    const timeInput = document.querySelector('input[type="time"]') as HTMLInputElement;
    fireEvent.change(dateInput, { target: { value: '2026-12-20' } });
    fireEvent.change(timeInput, { target: { value: '10:30' } });

    await user.click(screen.getByRole('button', { name: /confirmar reunión/i }));

    await waitFor(() => {
      expect(spyActualizar).toHaveBeenCalledWith(
        'caso-1',
        'NOTIFICADO_PARA_CITA',
        expect.stringContaining('[Reunión agendada]'),
        'psicologo.casos@ufps.edu.co',
      );
    });
  });
});
