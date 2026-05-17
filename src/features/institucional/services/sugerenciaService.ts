import { followupApi } from '../../../lib/axios';
import { API_ENDPOINTS } from '../../../config/apiEndpoints';

// ── Tipos ────────────────────────────────────────────────────────────────────

export type EstadoSugerencia = 'PENDIENTE' | 'REVISADA';

export interface Sugerencia {
  id: string;
  texto: string;
  autorCodigo: string;
  autorNombre: string;
  autorRol: string;
  estado: EstadoSugerencia;
  fechaCreacion: string;
  fechaActualizacion: string;
}

export interface CrearSugerenciaPayload {
  texto: string;
  autorCodigo: string;
  autorNombre: string;
  autorRol: string;
}

// ── API calls ────────────────────────────────────────────────────────────────

export const sugerenciaService = {
  crear: async (payload: CrearSugerenciaPayload): Promise<Sugerencia> => {
    const { data } = await followupApi.post<Sugerencia>(
      API_ENDPOINTS.followup.sugerencias,
      payload
    );
    return data;
  },

  listar: async (params?: {
    autorCodigo?: string;
    rol?: string;
    estado?: string;
  }): Promise<Sugerencia[]> => {
    const { data } = await followupApi.get<Sugerencia[]>(
      API_ENDPOINTS.followup.sugerencias,
      { params }
    );
    return data;
  },

  marcarRevisada: async (id: string): Promise<Sugerencia> => {
    const { data } = await followupApi.put<Sugerencia>(
      API_ENDPOINTS.followup.sugerenciaEstado(id)
    );
    return data;
  },
};
