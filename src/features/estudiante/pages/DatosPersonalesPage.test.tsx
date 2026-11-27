import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AxiosError, AxiosHeaders } from 'axios';
import { DatosPersonalesPage } from './DatosPersonalesPage';
import { estudiantePortalService } from '../services/estudiantePortalService';
import { useAuthStore } from '../../../store/authStore';
import RoleRoute from '../../../routes/RoleRoute';
import type { StudentPersonalInfo } from '../types/estudianteTypes';

function renderWithProviders(initialPath = '/estudiante/datos-personales') {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[initialPath]}>
        <Routes>
          <Route path="/estudiante" element={<div>Panel estudiante</div>} />
          <Route path="/materias" element={<div>Vista docente</div>} />
          <Route element={<RoleRoute roles={['ESTUDIANTE']} />}>
            <Route path="/estudiante/datos-personales" element={<DatosPersonalesPage />} />
          </Route>
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

function samplePersonalInfo(overrides?: Partial<StudentPersonalInfo>): StudentPersonalInfo {
  return {
    codigo: '1066000001',
    documento: '1090123456',
    primerNombre: 'Andrea',
    segundoNombre: 'Sofía',
    primerApellido: 'Gómez',
    segundoApellido: 'Pérez',
    correo: 'andrea.gomez@ufps.edu.co',
    programa: 'INGENIERÍA DE SISTEMAS',
    semestre: '5',
    telefono: '3151234567',
    direccion: 'Av. Gran Colombia No. 12E-96',
    correoPersonal: 'andrea.personal@gmail.com',
    contactoEmergencia: {
      nombre: 'Carlos Gómez',
      telefono: '3104567890',
    },
    actualizadoEn: '2026-09-15T14:30:00Z',
    edicionDisponible: true,
    ...overrides,
  };
}

describe('DatosPersonalesPage', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    useAuthStore.setState({
      token: 'jwt-token',
      user: {
        id: '1066000001',
        username: '1066000001',
        nombre: 'Andrea Gómez',
        rol: 'ESTUDIANTE',
        email: 'andrea.gomez@ufps.edu.co',
      },
      isInitialized: true,
    });
  });

  it('muestra estado de carga mientras consulta el servicio', () => {
    vi.spyOn(estudiantePortalService, 'getPersonalInfo').mockReturnValue(
      new Promise(() => {}),
    );

    renderWithProviders();

    expect(screen.getByText('Cargando datos personales...')).toBeInTheDocument();
  });

  it('muestra datos SIA de solo lectura y deshabilita edicion cuando edicionDisponible es false', async () => {
    vi.spyOn(estudiantePortalService, 'getPersonalInfo').mockResolvedValueOnce({
      data: samplePersonalInfo({ edicionDisponible: false }),
      isDemo: true,
    });

    renderWithProviders();

    expect(await screen.findByText('Andrea Sofía Gómez Pérez')).toBeInTheDocument();
    expect(screen.getByText('Solo lectura · SIA')).toBeInTheDocument();
    expect(screen.queryByText('Datos de demostración')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Guardar cambios/i })).toBeDisabled();
  });

  it('muestra estado de error ante 403 sin reemplazar por datos simulados', async () => {
    const headers = new AxiosHeaders();
    const err403 = new AxiosError('Forbidden', 'ERR_BAD_RESPONSE', undefined, undefined, {
      status: 403,
      statusText: 'Forbidden',
      headers,
      config: { headers },
      data: { message: 'Acceso denegado para este estudiante' },
    });
    vi.spyOn(estudiantePortalService, 'getPersonalInfo').mockRejectedValueOnce(err403);

    renderWithProviders();

    expect(await screen.findByText('Acceso denegado para este estudiante')).toBeInTheDocument();
    expect(screen.queryByText('Andrea Sofía Gómez Pérez')).not.toBeInTheDocument();
  });

  it('valida telefono, direccion y correo en cliente antes de enviar PATCH', async () => {
    vi.spyOn(estudiantePortalService, 'getPersonalInfo').mockResolvedValueOnce({
      data: samplePersonalInfo({ edicionDisponible: true }),
      isDemo: false,
    });
    const updateSpy = vi.spyOn(estudiantePortalService, 'updatePersonalInfo');

    renderWithProviders();
    const user = userEvent.setup();

    const phoneInput = await screen.findByPlaceholderText('Ej. 3151234567');
    const addressInput = screen.getByPlaceholderText('Ej. Av. Gran Colombia No. 12E-96');
    const emailInput = screen.getByPlaceholderText('Ej. estudiante@correo.com');

    await user.clear(phoneInput);
    await user.type(phoneInput, '123');
    await user.clear(addressInput);
    await user.type(addressInput, 'Cll');
    await user.clear(emailInput);
    await user.type(emailInput, 'correo-invalido');

    await user.click(screen.getByRole('button', { name: /Guardar cambios/i }));

    expect(
      await screen.findByText('El teléfono debe tener entre 7 y 10 dígitos numéricos.'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('La dirección debe tener entre 5 y 120 caracteres.'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Ingresa un correo electrónico personal válido.'),
    ).toBeInTheDocument();
    expect(updateSpy).not.toHaveBeenCalled();
  });

  it('envia PATCH valido y muestra confirmacion visible de guardado', async () => {
    const initial = samplePersonalInfo({ edicionDisponible: true });
    const updated = samplePersonalInfo({
      telefono: '3189990000',
      edicionDisponible: true,
    });
    vi.spyOn(estudiantePortalService, 'getPersonalInfo').mockResolvedValueOnce({
      data: initial,
      isDemo: false,
    });
    const updateSpy = vi
      .spyOn(estudiantePortalService, 'updatePersonalInfo')
      .mockResolvedValueOnce(updated);

    renderWithProviders();
    const user = userEvent.setup();

    const phoneInput = await screen.findByPlaceholderText('Ej. 3151234567');
    await user.clear(phoneInput);
    await user.type(phoneInput, '3189990000');

    await user.click(screen.getByRole('button', { name: /Guardar cambios/i }));

    await waitFor(() => {
      expect(updateSpy).toHaveBeenCalledWith(
        '1066000001',
        expect.objectContaining({ telefono: '3189990000' }),
      );
    });
    expect(
      await screen.findByText('Tus datos de contacto se actualizaron correctamente.'),
    ).toBeInTheDocument();
  });

  it('muestra error visible cuando el servidor rechaza la actualizacion', async () => {
    vi.spyOn(estudiantePortalService, 'getPersonalInfo').mockResolvedValueOnce({
      data: samplePersonalInfo({ edicionDisponible: true }),
      isDemo: false,
    });
    const headers = new AxiosHeaders();
    const err503 = new AxiosError('Unavailable', 'ERR_BAD_RESPONSE', undefined, undefined, {
      status: 503,
      statusText: 'Service Unavailable',
      headers,
      config: { headers },
      data: { message: 'Contact profile updates are currently disabled' },
    });
    vi.spyOn(estudiantePortalService, 'updatePersonalInfo').mockRejectedValueOnce(err503);

    renderWithProviders();
    const user = userEvent.setup();

    await screen.findByPlaceholderText('Ej. 3151234567');
    await user.click(screen.getByRole('button', { name: /Guardar cambios/i }));

    expect(
      await screen.findByText('Contact profile updates are currently disabled'),
    ).toBeInTheDocument();
  });

  it('bloquea acceso a roles distintos de ESTUDIANTE mediante RoleRoute', async () => {
    useAuthStore.setState({
      token: 'jwt-docente',
      user: {
        id: '10000001',
        username: 'docente@ufps.edu.co',
        nombre: 'Juan García',
        rol: 'DOCENTE',
      },
      isInitialized: true,
    });

    renderWithProviders();

    expect(await screen.findByText('Vista docente')).toBeInTheDocument();
    expect(screen.queryByText('Datos personales')).not.toBeInTheDocument();
  });
});
