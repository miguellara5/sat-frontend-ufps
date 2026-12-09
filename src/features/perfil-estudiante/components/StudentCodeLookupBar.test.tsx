import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AxiosError, AxiosHeaders } from 'axios';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { StudentCodeLookupBar } from './StudentCodeLookupBar';
import { perfilEstudianteService } from '../services/perfilEstudianteService';

vi.mock('../services/perfilEstudianteService', () => ({
  perfilEstudianteService: {
    lookupStudentByCode: vi.fn(),
  },
}));

function makeAxiosError(status: number) {
  return new AxiosError(
    `HTTP ${status}`,
    String(status),
    undefined,
    undefined,
    {
      status,
      statusText: String(status),
      headers: {},
      config: { headers: new AxiosHeaders() },
      data: {},
    },
  );
}

describe('StudentCodeLookupBar', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('navega al perfil del estudiante cuando el código existe en SIA', async () => {
    const user = userEvent.setup();
    vi.mocked(perfilEstudianteService.lookupStudentByCode).mockResolvedValueOnce({
      codigo: '1152001',
      primerNombre: 'Ana',
      primerApellido: 'Perez',
      codPrograma: '115',
      programa: 'INGENIERIA DE SISTEMAS',
    });

    render(
      <MemoryRouter initialEntries={['/director/inicio']}>
        <Routes>
          <Route
            path="/director/inicio"
            element={
              <StudentCodeLookupBar
                buildProfilePath={(c) => `/director/estudiante/${c}`}
                fromPath="/director/inicio"
              />
            }
          />
          <Route
            path="/director/estudiante/:codigo"
            element={<div>Perfil abierto</div>}
          />
        </Routes>
      </MemoryRouter>,
    );

    await user.type(screen.getByLabelText(/consultar por código/i), '1152001');
    await user.click(screen.getByRole('button', { name: /consultar/i }));

    await waitFor(() => {
      expect(screen.getByText('Perfil abierto')).toBeInTheDocument();
    });
    expect(perfilEstudianteService.lookupStudentByCode).toHaveBeenCalledWith('1152001');
  });

  it('muestra "Estudiante no encontrado." cuando SIA responde 404', async () => {
    const user = userEvent.setup();
    vi.mocked(perfilEstudianteService.lookupStudentByCode).mockRejectedValueOnce(
      makeAxiosError(404),
    );

    render(
      <MemoryRouter>
        <StudentCodeLookupBar
          buildProfilePath={(c) => `/facultades/estudiante/${c}`}
          fromPath="/facultades"
        />
      </MemoryRouter>,
    );

    await user.type(screen.getByLabelText(/consultar por código/i), '9999999');
    await user.click(screen.getByRole('button', { name: /consultar/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Estudiante no encontrado.');
    });
  });

  it('muestra aviso de permiso cuando SIA responde 403', async () => {
    const user = userEvent.setup();
    vi.mocked(perfilEstudianteService.lookupStudentByCode).mockRejectedValueOnce(
      makeAxiosError(403),
    );

    render(
      <MemoryRouter>
        <StudentCodeLookupBar
          buildProfilePath={(c) => `/director/estudiante/${c}`}
          fromPath="/director/inicio"
        />
      </MemoryRouter>,
    );

    await user.type(screen.getByLabelText(/consultar por código/i), '1162001');
    await user.click(screen.getByRole('button', { name: /consultar/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('fuera de tu alcance');
    });
  });
});
