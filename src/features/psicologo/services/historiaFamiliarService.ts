import { followupApi } from '../../../lib/axios';
import { API_ENDPOINTS } from '../../../config/apiEndpoints';

// ── Tipos ─────────────────────────────────────────────────────────────────────

export interface HistoriaFamiliar {
  id: string;
  studentCode: string;
  studentName?: string;
  composicionFamiliar: string;
  relacionesFamiliares: string;
  antecedentesRelevantes: string;
  observaciones?: string;
  psicologoCode: string;
  updatedAt: string;
}

export interface CrearHistoriaFamiliarPayload {
  studentCode: string;
  composicionFamiliar: string;
  relacionesFamiliares: string;
  antecedentesRelevantes: string;
  observaciones?: string;
  psicologoCode: string;
}

// ── Servicio ─────────────────────────────────────────────────────────────────

export const historiaFamiliarService = {
  obtenerPorEstudiante: async (studentCode: string): Promise<HistoriaFamiliar | null> => {
    try {
      const { data } = await followupApi.get<HistoriaFamiliar>(
        API_ENDPOINTS.followup.psicologoHistoriaFamiliarByStudent(studentCode),
      );
      return data;
    } catch {
      return null;
    }
  },

  crear: async (payload: CrearHistoriaFamiliarPayload): Promise<HistoriaFamiliar> => {
    const { data } = await followupApi.post<HistoriaFamiliar>(
      API_ENDPOINTS.followup.psicologoHistoriaFamiliar,
      payload,
    );
    return data;
  },

  actualizar: async (id: string, payload: Partial<CrearHistoriaFamiliarPayload>): Promise<HistoriaFamiliar> => {
    const { data } = await followupApi.put<HistoriaFamiliar>(
      API_ENDPOINTS.followup.psicologoHistoriaFamiliarById(id),
      payload,
    );
    return data;
  },
};
