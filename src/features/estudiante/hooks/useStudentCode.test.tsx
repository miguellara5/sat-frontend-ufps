import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import axios from 'axios';
import { authService, extractUserFromToken } from '../../auth/services/authService';
import { useAuthStore } from '../../../store/authStore';
import { resolveStudentCode, useStudentCode } from './useStudentCode';
import { DatosPersonalesPage } from '../pages/DatosPersonalesPage';
import { EstudianteDashboardPage } from '../pages/EstudianteDashboardPage';
import { estudiantePortalService } from '../services/estudiantePortalService';

function buildUnsignedJwt(payload: Record<string, unknown>): string {
  const encode = (obj: Record<string, unknown>) => {
    const bytes = new TextEncoder().encode(JSON.stringify(obj));
    let binary = '';
    bytes.forEach((b) => {
      binary += String.fromCharCode(b);
    });
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  };
  return `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode(payload)}.signature`;
}

function CodeProbe() {
  const codigo = useStudentCode();
  return <div data-testid="resolved-code">{codigo || 'VACIO'}</div>;
}

function renderWithProviders(ui: React.ReactElement) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>{ui}</MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('extractUserFromToken, tryRefresh y useStudentCode', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    useAuthStore.getState().logout();
  });

  it('extrae el claim codigo del JWT de estudiante manteniendo username como correo', () => {
    const token = buildUnsignedJwt({
      sub: '66f1a2b3c4d5e6f7a8b9c0d5',
      username: 'valentina.castro@ufps.edu.co',
      codigo: '1066000005',
      nombre: 'Valentina',
      roles: ['ESTUDIANTE'],
      hasPassword: true,
    });

    const user = extractUserFromToken(token);

    expect(user).not.toBeNull();
    expect(user?.codigo).toBe('1066000005');
    expect(user?.username).toBe('valentina.castro@ufps.edu.co');
    expect(user?.email).toBe('valentina.castro@ufps.edu.co');
    expect(user?.rol).toBe('ESTUDIANTE');
  });

  it('nunca devuelve un correo electronico cuando falta el claim codigo tras refresh', async () => {
    const legacyToken = buildUnsignedJwt({
      sub: '66f1a2b3c4d5e6f7a8b9c0d5',
      username: 'valentina.castro@ufps.edu.co',
      nombre: 'Valentina',
      roles: ['ESTUDIANTE'],
      hasPassword: true,
    });

    vi.spyOn(axios, 'post').mockResolvedValueOnce({
      data: {
        accessToken: legacyToken,
        expiresIn: 900,
        sessionExpiresAt: Math.floor(Date.now() / 1000) + 3600,
      },
    });

    const ok = await authService.tryRefresh();
    expect(ok).toBe(true);
    expect(useAuthStore.getState().user?.username).toBe('valentina.castro@ufps.edu.co');
    expect(useAuthStore.getState().user?.codigo).toBeUndefined();
    expect(resolveStudentCode(useAuthStore.getState().user)).toBe('');

    render(<CodeProbe />);
    expect(screen.getByTestId('resolved-code')).toHaveTextContent('VACIO');
  });

  it('restaura el codigo SIA tras tryRefresh y las vistas del estudiante consultan con el codigo y nunca con el correo', async () => {
    const refreshedToken = buildUnsignedJwt({
      sub: '66f1a2b3c4d5e6f7a8b9c0d5',
      username: 'valentina.castro@ufps.edu.co',
      codigo: '1066000005',
      nombre: 'Valentina',
      roles: ['ESTUDIANTE'],
      hasPassword: true,
    });

    vi.spyOn(axios, 'post').mockResolvedValueOnce({
      data: {
        accessToken: refreshedToken,
        expiresIn: 900,
        sessionExpiresAt: Math.floor(Date.now() / 1000) + 3600,
      },
    });

    const getPersonalInfoSpy = vi.spyOn(estudiantePortalService, 'getPersonalInfo').mockResolvedValue({
      data: {
        codigo: '1066000005',
        documento: '1066000005',
        primerNombre: 'Valentina',
        segundoNombre: 'Isabel',
        primerApellido: 'Castro',
        segundoApellido: 'Vega',
        correo: 'valentina.castro@ufps.edu.co',
        programa: 'INGENIERÍA DE SISTEMAS',
        semestre: '4',
        telefono: null,
        direccion: null,
        correoPersonal: null,
        contactoEmergencia: null,
        actualizadoEn: null,
        edicionDisponible: true,
      },
      isDemo: false,
    });
    vi.spyOn(estudiantePortalService, 'getAcademicRecord').mockResolvedValue({
      data: {
        codigo: '1066000005',
        fechaIngreso: '2024-1',
        estadoMatricula: 'MATRICULADO',
        semestresCursados: 4,
        promedioPonderado: 3.8,
        creditosAprobados: 34,
        periodos: [],
      },
      isDemo: false,
    });
    vi.spyOn(estudiantePortalService, 'getCourses').mockResolvedValue({ data: [], isDemo: false });
    vi.spyOn(estudiantePortalService, 'getRiskOverview').mockResolvedValue({
      data: {
        factors: [],
        esAc012: false,
        academicLevel: 'VERDE',
        programaCodigo: '2118',
        nombrePrograma: 'INGENIERÍA DE SISTEMAS',
        promedioSnapshot: 3.8,
        periodoSnapshot: '2026-I',
      },
      isDemo: false,
    });
    const getStatusSpy = vi.spyOn(estudiantePortalService, 'getStudentStatusData').mockResolvedValue({
      riskOverview: {
        factors: [],
        esAc012: false,
        academicLevel: 'VERDE',
        programaCodigo: '2118',
        nombrePrograma: 'INGENIERÍA DE SISTEMAS',
        promedioSnapshot: 3.8,
        periodoSnapshot: '2026-I',
      },
      academicSummary: {
        promedio: 3.8,
        creditos: 34,
        materias: 10,
      },
      applications: [],
      activities: [],
      riskHistory: [],
      binnacle: [],
      benefits: [],
      timeline: [],
    });

    const ok = await authService.tryRefresh();
    expect(ok).toBe(true);
    expect(useAuthStore.getState().user?.codigo).toBe('1066000005');

    renderWithProviders(<DatosPersonalesPage />);
    await waitFor(() => {
      expect(getPersonalInfoSpy).toHaveBeenCalledWith('1066000005');
    });
    expect(getPersonalInfoSpy).not.toHaveBeenCalledWith('valentina.castro@ufps.edu.co');

    renderWithProviders(<EstudianteDashboardPage />);
    await waitFor(() => {
      expect(getStatusSpy).toHaveBeenCalledWith('1066000005');
    });
    expect(getStatusSpy).not.toHaveBeenCalledWith('valentina.castro@ufps.edu.co');
  });
});
