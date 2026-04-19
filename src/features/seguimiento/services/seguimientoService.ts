import { followupApi } from '../../../lib/axios';
import type { Seguimiento, RegistrarSeguimientoRequest } from '../types';
import mockBitacora from '../mocks/bitacora.json';

const bitacoraMock = mockBitacora as Seguimiento[];

export const seguimientoService = {
  getTodos: async () => {
    try {
      return await followupApi.get<Seguimiento[]>('/api/v1/binnacle');
    } catch {
      return { data: bitacoraMock };
    }
  },

  getByEstudiante: async (codigoEstudiante: string) => {
    try {
      return await followupApi.get<Seguimiento[]>(`/api/v1/binnacle/${codigoEstudiante}`);
    } catch {
      const filtered = bitacoraMock.filter((b) => b.codigoEstudiante === codigoEstudiante);
      return { data: filtered };
    }
  },

  crear: (data: RegistrarSeguimientoRequest) =>
    followupApi.post<Seguimiento>('/api/v1/binnacle', {
      student: data.codigoEstudiante,
      text: data.texto,
      role: data.rol.toUpperCase(),
    }),

  actualizar: (id: string, data: { text: string; role: string }) =>
    followupApi.put(`/api/v1/binnacle/${id}`, data),

  actualizarEstado: (id: string, estadoAlerta: string) =>
    followupApi.patch(`/api/v1/binnacle/${id}`, { estadoAlerta }),
};
