import { followupApi } from '../../../lib/axios';
import { API_ENDPOINTS } from '../../../config/apiEndpoints';

// ── Tipos ────────────────────────────────────────────────────────────────────

export type TipoActividad = 'REUNION' | 'EVENTO' | 'CAPACITACION' | 'OTRO';

export interface Actividad {
  id: string;
  titulo: string;
  descripcion?: string;
  fecha: string;           // yyyy-MM-dd
  hora?: string;           // HH:mm
  lugar?: string;
  tipo: TipoActividad;
  creadoPorCodigo: string;
  creadoPorNombre: string;
  creadoPorRol: string;
  fechaCreacion: string;
  fechaActualizacion: string;
}

export interface CrearActividadPayload {
  titulo: string;
  descripcion?: string;
  fecha: string;
  hora?: string;
  lugar?: string;
  tipo: TipoActividad;
  creadoPorCodigo: string;
  creadoPorNombre: string;
  creadoPorRol: string;
}

export interface ActualizarActividadPayload {
  titulo?: string;
  descripcion?: string;
  fecha?: string;
  hora?: string;
  lugar?: string;
  tipo?: TipoActividad;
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

  listar: async (tipo?: TipoActividad): Promise<Actividad[]> => {
    const { data } = await followupApi.get<Actividad[]>(
      API_ENDPOINTS.followup.actividades,
      tipo ? { params: { tipo } } : undefined
    );
    return data;
  },

  actualizar: async (id: string, payload: ActualizarActividadPayload): Promise<Actividad> => {
    const { data } = await followupApi.put<Actividad>(
      API_ENDPOINTS.followup.actividadById(id),
      payload
    );
    return data;
  },

  eliminar: async (id: string): Promise<void> => {
    await followupApi.delete(API_ENDPOINTS.followup.actividadById(id));
  },
};
