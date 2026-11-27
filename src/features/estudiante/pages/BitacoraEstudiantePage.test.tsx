import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { BitacoraEstudiantePage } from './BitacoraEstudiantePage';
import { estudiantePortalService } from '../services/estudiantePortalService';
import { useAuthStore } from '../../../store/authStore';
import type { StudentBinnacleItem } from '../types/estudianteTypes';

const unsortedEntries: StudentBinnacleItem[] = [
  {
    id: 'b-old',
    fecha: '2026-09-10',
    hora: '09:00',
    fechaIso: '2026-09-10T09:00:00Z',
    descripcion: 'Registro antiguo de seguimiento inicial',
    rol: 'PSICOLOGO',
  },
  {
    id: 'b-new',
    fecha: '2026-11-20',
    hora: '15:30',
    fechaIso: '2026-11-20T15:30:00Z',
    descripcion: 'Registro mas reciente del docente',
    rol: 'DOCENTE',
  },
];

function renderPage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/estudiante/bitacora']}>
        <Routes>
          <Route path="/estudiante/bitacora" element={<BitacoraEstudiantePage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('BitacoraEstudiantePage', () => {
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

  it('ordena los registros de la mas reciente a la mas antigua en modo solo lectura', async () => {
    vi.spyOn(estudiantePortalService, 'getBinnacle').mockResolvedValue({
      data: unsortedEntries,
      isDemo: false,
    });

    renderPage();

    const items = await screen.findAllByTestId('binnacle-entry');
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent('Registro mas reciente del docente');
    expect(items[0]).toHaveTextContent('2026-11-20');
    expect(items[0]).toHaveTextContent('15:30');
    expect(items[1]).toHaveTextContent('Registro antiguo de seguimiento inicial');
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  });

  it('muestra estado vacio cuando no hay registros', async () => {
    vi.spyOn(estudiantePortalService, 'getBinnacle').mockResolvedValue({
      data: [],
      isDemo: false,
    });

    renderPage();

    expect(
      await screen.findByText(/Aún no tienes anotaciones registradas/i),
    ).toBeInTheDocument();
  });

  it('muestra estado de error si falla la consulta', async () => {
    vi.spyOn(estudiantePortalService, 'getBinnacle').mockRejectedValue(
      new Error('Error servidor'),
    );

    renderPage();

    expect(
      await screen.findByText(/No se pudo cargar tu bitácora de seguimiento/i),
    ).toBeInTheDocument();
  });
});
