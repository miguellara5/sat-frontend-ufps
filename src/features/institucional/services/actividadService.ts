import { followupApi } from '../../../lib/axios';
import { API_ENDPOINTS } from '../../../config/apiEndpoints';

// ── Tipos ────────────────────────────────────────────────────────────────────

export type TipoActividad = 'MEETING' | 'EVENT' | 'TRAINING' | 'OTHER';
export type TipoRiesgo    = 'ACADEMICO' | 'GLOBAL';
export type NivelRiesgo   = 'LEVE' | 'MODERADO' | 'CRITICO' | 'AC012';

export interface Actividad {
  id: string;
  title: string;
  description?: string;
  date: string;                 // yyyy-MM-dd
  time?: string;                // HH:mm
  location?: string;
  type: TipoActividad;
  tipoRiesgo?: TipoRiesgo;
  nivelRiesgo?: NivelRiesgo;
  activo: boolean;
  cantidadAsistentes?: number;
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
  tipoRiesgo?: TipoRiesgo;
  nivelRiesgo?: NivelRiesgo;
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
  tipoRiesgo?: TipoRiesgo;
  nivelRiesgo?: NivelRiesgo;
}

export interface ReprogramarActividadPayload {
  date?: string;
  time?: string;
  location?: string;
}

export interface AsistenteActividad {
  codigoEstudiante: string;
  nombre?: string;
  apellido?: string;
  registradoEn?: string;
}

// ── API calls ────────────────────────────────────────────────────────────────

export const actividadService = {
  crear: async (payload: CrearActividadPayload): Promise<Actividad> => {
    const { data } = await followupApi.post<Actividad>(
      API_ENDPOINTS.followup.actividades,
      payload
    );
    return data;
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

  activar: async (id: string): Promise<void> => {
    await followupApi.post(API_ENDPOINTS.followup.actividadActivar(id));
  },

  desactivar: async (id: string): Promise<void> => {
    await followupApi.post(API_ENDPOINTS.followup.actividadDesactivar(id));
  },

  reprogramar: async (id: string, payload: ReprogramarActividadPayload): Promise<void> => {
    await followupApi.patch(API_ENDPOINTS.followup.actividadReprogramar(id), payload);
  },

  getAsistentes: async (id: string): Promise<AsistenteActividad[]> => {
    const { data } = await followupApi.get<AsistenteActividad[]>(
      API_ENDPOINTS.followup.actividadAsistentes(id)
    );
    return data;
  },

  registrarAsistencia: async (id: string, codigoEstudiante: string): Promise<void> => {
    await followupApi.post(API_ENDPOINTS.followup.actividadAsistentes(id), { codigoEstudiante });
  },
};
