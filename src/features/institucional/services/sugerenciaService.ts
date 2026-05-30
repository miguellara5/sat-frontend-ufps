import { followupApi } from '../../../lib/axios';
import { API_ENDPOINTS } from '../../../config/apiEndpoints';

// ── Tipos ────────────────────────────────────────────────────────────────────

export type EstadoSugerencia = 'PENDING' | 'REVIEWED';

export interface Sugerencia {
  id: string;
  text: string;
  authorCode: string;
  authorName: string;
  authorRole: string;
  status: EstadoSugerencia;
  createdAt: string;
  updatedAt: string;
}

export interface CrearSugerenciaPayload {
  text: string;
  authorCode: string;
  authorName: string;
  authorRole: string;
}

// ── API calls ────────────────────────────────────────────────────────────────

export const sugerenciaService = {
  crear: async (payload: CrearSugerenciaPayload): Promise<void> => {
    await followupApi.post(
      API_ENDPOINTS.followup.sugerencias,
      payload
    );
  },

  listar: async (params?: {
    authorCode?: string;
    status?: string;
  }): Promise<Sugerencia[]> => {
    // The backend GET /suggestions endpoint has no query-param filtering.
    // When authorCode is provided, use the dedicated /author/{code} route.
    if (params?.authorCode) {
      return sugerenciaService.listarPorAutor(params.authorCode);
    }
    const { data } = await followupApi.get<Sugerencia[]>(
      API_ENDPOINTS.followup.sugerencias
    );
    return data;
  },

  listarPorAutor: async (authorCode: string): Promise<Sugerencia[]> => {
    const { data } = await followupApi.get<Sugerencia[]>(
      `${API_ENDPOINTS.followup.sugerencias}/author/${authorCode}`
    );
    return data;
  },

  marcarRevisada: async (id: string): Promise<void> => {
    await followupApi.put(API_ENDPOINTS.followup.sugerenciaEstado(id));
  },
};
