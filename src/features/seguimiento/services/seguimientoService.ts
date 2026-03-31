import { followupApi } from '../../../lib/axios';
import type { Seguimiento, RegistrarSeguimientoRequest } from '../types';
import mockBitacora from '../mocks/bitacora.json';

const bitacoraMock = mockBitacora as Seguimiento[];

export const seguimientoService = {
  getTodos: async () => {
    try {
      return await followupApi.get<Seguimiento[]>('/bitacora');
    } catch {
      return { data: bitacoraMock };
    }
  },

  getByEstudiante: async (codigoEstudiante: string) => {
    try {
      return await followupApi.get<Seguimiento[]>(`/bitacora/${codigoEstudiante}`);
    } catch {
      const filtered = bitacoraMock.filter((b) => b.codigoEstudiante === codigoEstudiante);
      return { data: filtered };
    }
  },

  crear: (data: RegistrarSeguimientoRequest) =>
    followupApi.post<Seguimiento>('/bitacora', data),
};
