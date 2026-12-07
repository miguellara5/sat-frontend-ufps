import { describe, expect, it, vi, beforeEach } from 'vitest';
import { AxiosError, AxiosHeaders } from 'axios';
import { riesgoService } from './riesgoService';
import { alertsApi } from '../../../lib/axios';

describe('riesgoService.porEstudiante', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('retorna el snapshot propio cuando el endpoint responde 200', async () => {
    const getSpy = vi.spyOn(alertsApi, 'get').mockResolvedValueOnce({
      data: {
        codigoEstudiante: '1066000005',
        documento: '1066000005',
        nombre: 'Sebastián',
        apellido: 'Peña',
        programa: '2118',
        nombrePrograma: 'INGENIERÍA DE SISTEMAS',
        nivelRiesgo: 'VERDE',
        nivelRiesgoLabel: 'Sin riesgo',
        promedio: 3.8,
        esAc012: false,
        estado: 'MATRICULADO',
        periodo: '2026-I',
      },
    });

    const result = await riesgoService.porEstudiante('1066000005');

    expect(getSpy).toHaveBeenCalledWith('/alertas/riesgo/estudiante/1066000005');
    expect(result?.nivelRiesgo).toBe('VERDE');
  });

  it('retorna null cuando el servidor responde 404 (sin datos)', async () => {
    const headers = new AxiosHeaders();
    const err404 = new AxiosError('Not Found', 'ERR_BAD_RESPONSE', undefined, undefined, {
      status: 404,
      statusText: 'Not Found',
      headers,
      config: { headers },
      data: { message: 'No risk snapshot was found' },
    });
    vi.spyOn(alertsApi, 'get').mockRejectedValueOnce(err404);

    const result = await riesgoService.porEstudiante('1066999999');

    expect(result).toBeNull();
  });
});
