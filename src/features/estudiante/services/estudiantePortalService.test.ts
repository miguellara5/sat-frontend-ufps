import { describe, expect, it, vi, beforeEach } from 'vitest';
import { AxiosError, AxiosHeaders } from 'axios';
import { getGradeStyle, getSemaphoreStyle, shouldFallbackToMock } from '../utils/estudianteUtils';
import { estudiantePortalService } from '../services/estudiantePortalService';
import { studentApi, followupApi } from '../../../lib/axios';

function axiosErrorWithStatus(status?: number): AxiosError {
  const headers = new AxiosHeaders();
  if (status === undefined) {
    return new AxiosError('Network Error', 'ERR_NETWORK');
  }
  return new AxiosError(
    `Request failed with status ${status}`,
    'ERR_BAD_RESPONSE',
    undefined,
    undefined,
    {
      status,
      statusText: String(status),
      headers,
      config: { headers },
      data: { message: `Error ${status}` },
    },
  );
}

describe('estudianteUtils', () => {
  it('asigna colores de nota segun rangos del contrato', () => {
    expect(getGradeStyle(4.5).category).toBe('verde');
    expect(getGradeStyle(4.0).category).toBe('verde');
    expect(getGradeStyle(3.9).category).toBe('amarillo');
    expect(getGradeStyle(3.0).category).toBe('amarillo');
    expect(getGradeStyle(2.9).category).toBe('rojo');
    expect(getGradeStyle(null).category).toBe('gris');
  });

  it('asigna estilos del semaforo incluyendo AC012 en negro', () => {
    expect(getSemaphoreStyle('VERDE').label).toBe('Sin riesgo');
    expect(getSemaphoreStyle('AMARILLO').label).toBe('Riesgo leve');
    expect(getSemaphoreStyle('NARANJA').label).toBe('Riesgo moderado');
    expect(getSemaphoreStyle('ROJO').label).toBe('Riesgo crítico');
    expect(getSemaphoreStyle('AC012').bg).toBe('bg-gray-900');
  });

  it('usa fallback a mock solo en 404, 502, 503 o sin conexion, nunca en 400 ni 403', () => {
    expect(shouldFallbackToMock(axiosErrorWithStatus(404))).toBe(true);
    expect(shouldFallbackToMock(axiosErrorWithStatus(503))).toBe(true);
    expect(shouldFallbackToMock(axiosErrorWithStatus(undefined))).toBe(true);
    expect(shouldFallbackToMock(axiosErrorWithStatus(403))).toBe(false);
    expect(shouldFallbackToMock(axiosErrorWithStatus(400))).toBe(false);
  });
});

describe('estudiantePortalService', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('retorna datos reales de personal-info sin marca de demostracion', async () => {
    vi.spyOn(studentApi, 'get').mockResolvedValueOnce({
      data: {
        codigo: '1066000001',
        documento: '1066000001',
        primerNombre: 'Laura',
        segundoNombre: null,
        primerApellido: 'Suárez',
        segundoApellido: null,
        correo: 'laura@ufps.edu.co',
        programa: 'INGENIERÍA DE SISTEMAS',
        semestre: '5',
        telefono: '3151234567',
        direccion: null,
        correoPersonal: null,
        contactoEmergencia: null,
        actualizadoEn: null,
        edicionDisponible: true,
      },
    });

    const res = await estudiantePortalService.getPersonalInfo('1066000001');
    expect(res.isDemo).toBe(false);
    expect(res.data.primerNombre).toBe('Laura');
    expect(res.data.edicionDisponible).toBe(true);
  });

  it('consulta primero el perfil real en /v1/students/{codigo} cuando personal-info retorna 404', async () => {
    vi.spyOn(studentApi, 'get')
      .mockRejectedValueOnce(axiosErrorWithStatus(404))
      .mockResolvedValueOnce({
        data: {
          codigo: '1066000001',
          documento: '1090111222',
          primerNombre: 'Andrea',
          segundoNombre: null,
          primerApellido: 'Gómez',
          segundoApellido: null,
          correo: 'andrea@ufps.edu.co',
          programa: 'INGENIERÍA CIVIL',
          semestre: '4',
        },
      });

    const res = await estudiantePortalService.getPersonalInfo('1066000001');
    expect(res.isDemo).toBe(true);
    expect(res.data.primerNombre).toBe('Andrea');
    expect(res.data.programa).toBe('INGENIERÍA CIVIL');
  });

  it('usa datos de la sesion sin inventar programa ni identidad cuando ambos endpoints fallan por red', async () => {
    vi.spyOn(studentApi, 'get')
      .mockRejectedValueOnce(axiosErrorWithStatus(undefined))
      .mockRejectedValueOnce(axiosErrorWithStatus(undefined));

    const res = await estudiantePortalService.getPersonalInfo('1066000001', {
      nombre: 'Carlos Mora',
      email: 'carlos@ufps.edu.co',
    });
    expect(res.isDemo).toBe(true);
    expect(res.data.primerNombre).toBe('Carlos');
    expect(res.data.primerApellido).toBe('Mora');
    expect(res.data.programa).toBe('');
  });

  it('propaga error 403 sin reemplazar por mock', async () => {
    vi.spyOn(studentApi, 'get').mockRejectedValueOnce(axiosErrorWithStatus(403));

    await expect(estudiantePortalService.getPersonalInfo('1066000002')).rejects.toThrow();
  });

  it('ordena la bitacora de mas reciente a mas antigua', async () => {
    vi.spyOn(followupApi, 'get').mockResolvedValueOnce({
      data: [
        { id: '1', text: 'Antigua', role: 'docente', date: '2026-08-01T08:00:00Z' },
        { id: '2', text: 'Reciente', role: 'psicologo', date: '2026-11-20T15:00:00Z' },
      ],
    });

    const res = await estudiantePortalService.getBinnacle('1066000001');
    expect(res.isDemo).toBe(false);
    expect(res.data[0].descripcion).toBe('Reciente');
    expect(res.data[1].descripcion).toBe('Antigua');
  });
});
