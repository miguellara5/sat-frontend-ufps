import { followupApi } from '../../../lib/axios';
import { API_ENDPOINTS } from '../../../config/apiEndpoints';

// ── Tipos ────────────────────────────────────────────────────────────────────

export type TipoActividad = 'MEETING' | 'EVENT' | 'TRAINING' | 'OTHER';

export interface Actividad {
  id: string;
  title: string;
  description?: string;
  date: string;            // yyyy-MM-dd
  time?: string;           // HH:mm
  location?: string;
  type: TipoActividad;
  creatorCode: string;
  creatorName: string;
  creatorRole: string;
  createdAt: string;
  updatedAt: string;
}

export interface CrearActividadPayload {
  title: string;
  description?: string;
  date: string;
  time?: string;
  location?: string;
  type: TipoActividad;
  creatorCode: string;
  creatorName: string;
  creatorRole: string;
}

export interface ActualizarActividadPayload {
  title?: string;
  description?: string;
  date?: string;
  time?: string;
  location?: string;
  type?: TipoActividad;
}

// ── API calls ────────────────────────────────────────────────────────────────

export const actividadService = {
  crear: async (payload: CrearActividadPayload): Promise<void> => {
    await followupApi.post(
      API_ENDPOINTS.followup.actividades,
      payload
    );
  },

  listar: async (type?: TipoActividad): Promise<Actividad[]> => {
    const { data } = await followupApi.get<Actividad[]>(
      API_ENDPOINTS.followup.actividades,
      type ? { params: { type } } : undefined
    );
    return data;
  },

  actualizar: async (id: string, payload: ActualizarActividadPayload): Promise<void> => {
    await followupApi.put(
      API_ENDPOINTS.followup.actividadById(id),
      payload
    );
  },

  eliminar: async (id: string): Promise<void> => {
    await followupApi.delete(API_ENDPOINTS.followup.actividadById(id));
  },
};
