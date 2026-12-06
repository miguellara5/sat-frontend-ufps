import { describe, it, expect, vi, beforeEach } from 'vitest';
import { siaDocenteService, mapNivelRiesgoSnapshot } from './siaDocenteService';
import { siaApi } from '../../../lib/axios';
import { riesgoService, type EstudianteRiesgoSnapshot } from '../../alerts/services/riesgoService';

vi.mock('../../../lib/axios', () => ({
  siaApi: {
    get: vi.fn(),
  },
  alertsApi: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

function makeSnapshot(
  codigoEstudiante: string,
  nivelRiesgo: EstudianteRiesgoSnapshot['nivelRiesgo'],
  esAc012 = false,
): EstudianteRiesgoSnapshot {
  return {
    codigoEstudiante,
    documento: codigoEstudiante,
    nombre: 'Nombre',
    apellido: 'Apellido',
    programa: '2118',
    nombrePrograma: 'INGENIERIA DE SISTEMAS',
    nivelRiesgo,
    nivelRiesgoLabel: nivelRiesgo,
    promedio: 3.0,
    esAc012,
    estado: 'MATRICULADO',
    periodo: '2026-I',
  };
}

describe('mapNivelRiesgoSnapshot', () => {
  it('mapea ROJO, NARANJA, AMARILLO, VERDE y AC012 segun especificacion oficial', () => {
    expect(mapNivelRiesgoSnapshot('ROJO', false)).toBe('Crítico');
    expect(mapNivelRiesgoSnapshot('NARANJA', false)).toBe('Moderado');
    expect(mapNivelRiesgoSnapshot('AMARILLO', false)).toBe('Leve');
    expect(mapNivelRiesgoSnapshot('VERDE', false)).toBeNull();
    expect(mapNivelRiesgoSnapshot('AC012', false)).toBe('AC012');
    expect(mapNivelRiesgoSnapshot('VERDE', true)).toBe('AC012');
    expect(mapNivelRiesgoSnapshot('ROJO', true)).toBe('AC012');
    expect(mapNivelRiesgoSnapshot(undefined, false)).toBeNull();
  });
});

describe('siaDocenteService.getEstudiantesEnCurso', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('toma nivelRiesgo y esAc012 del snapshot porDocente y deja sin nivel a quienes no estan en el snapshot', async () => {
    vi.mocked(siaApi.get).mockResolvedValueOnce({
      data: {
        totalPaginas: 1,
        estudiantes: [
          { codigo: '0115001', documento: '1', nombre: 'Ana', apellido: 'Roja', correo: 'a@ufps.edu.co', programa: '2118', estado: 'MATRICULADO', ac012: 'N', promedio: 4.9 },
          { codigo: '115002', documento: '2', nombre: 'Luis', apellido: 'Naranja', correo: 'l@ufps.edu.co', programa: '2118', estado: 'MATRICULADO', ac012: 'N', promedio: 4.8 },
          { codigo: '115003', documento: '3', nombre: 'Sara', apellido: 'Amarilla', correo: 's@ufps.edu.co', programa: '2118', estado: 'MATRICULADO', ac012: 'N', promedio: 4.7 },
          { codigo: '115004', documento: '4', nombre: 'Juan', apellido: 'Verde', correo: 'j@ufps.edu.co', programa: '2118', estado: 'MATRICULADO', ac012: 'N', promedio: 1.5 },
          { codigo: '115005', documento: '5', nombre: 'Eva', apellido: 'Ac012', correo: 'e@ufps.edu.co', programa: '2118', estado: 'MATRICULADO', ac012: 'N', promedio: 4.5 },
          { codigo: '115006', documento: '6', nombre: 'Pedro', apellido: 'SinSnapshot', correo: 'p@ufps.edu.co', programa: '2118', estado: 'MATRICULADO', ac012: 'S', promedio: 1.2, cancelaciones: 3, semestreActual: 1 },
        ],
      },
    });

    const spyPorDocente = vi.spyOn(riesgoService, 'porDocente').mockResolvedValueOnce({
      periodo: '2026-I',
      semaforo: { sinRiesgo: 1, leve: 1, moderado: 1, critico: 1, ac012: 1 },
      total: 5,
      estudiantes: [
        makeSnapshot('115001', 'ROJO', false),
        makeSnapshot('115002', 'NARANJA', false),
        makeSnapshot('115003', 'AMARILLO', false),
        makeSnapshot('115004', 'VERDE', false),
        makeSnapshot('115005', 'AC012', true),
      ],
    });

    const result = await siaDocenteService.getEstudiantesEnCurso('2118', '070200', 'A', 'DOC-100', '2026-I');

    expect(spyPorDocente).toHaveBeenCalledWith('DOC-100', '2026-I');
    expect(result.map((e) => ({ codigo: e.codigo, nivelRiesgo: e.nivelRiesgo, esAc012: e.esAc012 }))).toEqual([
      { codigo: '0115001', nivelRiesgo: 'Crítico', esAc012: false },
      { codigo: '115002', nivelRiesgo: 'Moderado', esAc012: false },
      { codigo: '115003', nivelRiesgo: 'Leve', esAc012: false },
      { codigo: '115004', nivelRiesgo: null, esAc012: false },
      { codigo: '115005', nivelRiesgo: 'AC012', esAc012: true },
      { codigo: '115006', nivelRiesgo: null, esAc012: false },
    ]);
  });

  it('si falla porDocente o no se envia codigoDocente nunca inventa un nivel de riesgo', async () => {
    vi.mocked(siaApi.get).mockResolvedValue({
      data: {
        totalPaginas: 1,
        estudiantes: [
          { codigo: '115099', documento: '99', nombre: 'Diego', apellido: 'Bajo', correo: 'd@ufps.edu.co', programa: '2118', estado: 'MATRICULADO', ac012: 'S', promedio: 1.1, cancelaciones: 2, semestreActual: 1 },
        ],
      },
    });

    vi.spyOn(riesgoService, 'porDocente').mockRejectedValueOnce(new Error('Sin snapshot'));

    const conError = await siaDocenteService.getEstudiantesEnCurso('2118', '070200', 'A', 'DOC-100', '2026-I');
    expect(conError[0].nivelRiesgo).toBeNull();
    expect(conError[0].esAc012).toBe(false);

    const sinDocente = await siaDocenteService.getEstudiantesEnCurso('2118', '070200', 'A');
    expect(sinDocente[0].nivelRiesgo).toBeNull();
    expect(sinDocente[0].esAc012).toBe(false);
  });
});
