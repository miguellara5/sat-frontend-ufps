import { followupApi } from '../../../lib/axios';
import { API_ENDPOINTS } from '../../../config/apiEndpoints';
import type { Seguimiento, RegistrarSeguimientoRequest } from '../types';
import mockBitacora from '../mocks/bitacora.json';

const bitacoraMock = mockBitacora as Seguimiento[];

/**
 * Mapea la respuesta del backend (campos en inglés: {id, student, text, role, date})
 * al tipo Seguimiento del frontend (campos en español: {id, codigoEstudiante, texto, rol, fechaRegistro}).
 * También acepta el formato español por si la respuesta ya viene mapeada.
 */
function mapBinnacle(raw: Record<string, unknown>): Seguimiento {
  return {
    id:               (raw.id               as string) ?? undefined,
    codigoEstudiante: (raw.student           as string) ?? (raw.codigoEstudiante as string) ?? '',
    texto:            (raw.text              as string) ?? (raw.texto            as string) ?? '',
    rol:              ((raw.role ?? raw.rol) as Seguimiento['rol']) ?? 'docente',
    fechaRegistro:    (raw.date              as string) ?? (raw.fechaRegistro    as string) ?? undefined,
  };
}

export const seguimientoService = {
  getTodos: async () => {
    try {
      const resp = await followupApi.get<Record<string, unknown>[]>(API_ENDPOINTS.followup.binnacle);
      return { data: resp.data.map(mapBinnacle) };
    } catch {
      return { data: bitacoraMock };
    }
  },

  getByEstudiante: async (codigoEstudiante: string) => {
    try {
      const resp = await followupApi.get<Record<string, unknown>[]>(
        API_ENDPOINTS.followup.binnacleByStudent(codigoEstudiante)
      );
      return { data: resp.data.map(mapBinnacle) };
    } catch {
      const filtered = bitacoraMock.filter((b) => b.codigoEstudiante === codigoEstudiante);
      return { data: filtered };
    }
  },

  crear: (data: RegistrarSeguimientoRequest) =>
    followupApi.post<Seguimiento>(API_ENDPOINTS.followup.binnacle, data),
};
