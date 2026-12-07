import { followupApi } from '../../../lib/axios';
import { API_ENDPOINTS } from '../../../config/apiEndpoints';

// ── Tipos ────────────────────────────────────────────────────────────────────

export type TipoActividad = 'MEETING' | 'EVENT' | 'TRAINING' | 'OTHER';
export type TipoRiesgo    = 'ACADEMICO' | 'GLOBAL';
export type NivelRiesgo   = 'LEVE' | 'MODERADO' | 'CRITICO' | 'AC012';
export type EstadoAsistencia = 'ASISTIO' | 'NO_ASISTIO' | 'PENDIENTE';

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
  attendees?: string[];
  attendance?: Record<string, EstadoAsistencia>;
  creatorCode: string;
  creatorName: string;
  creatorRole: string;
  // Profesional asignado (médico o psicólogo)
  profesionalCode?: string;
  profesionalRole?: 'MEDICO' | 'PSICOLOGO';
  profesionalName?: string;
  // Estudiante objetivo (citas individuales)
  estudianteCode?: string;
  estudianteNombre?: string;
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
  // Profesional asignado (médico o psicólogo)
  profesionalCode?: string;
  profesionalRole?: 'MEDICO' | 'PSICOLOGO';
  profesionalName?: string;
  // Estudiante objetivo (citas individuales)
  estudianteCode?: string;
  estudianteNombre?: string;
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
  profesionalCode?: string;
  profesionalRole?: 'MEDICO' | 'PSICOLOGO';
  profesionalName?: string;
  estudianteCode?: string;
  estudianteNombre?: string;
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
  estadoAsistencia?: EstadoAsistencia;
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
    await followupApi.put(API_ENDPOINTS.followup.actividadActivar(id));
  },

  desactivar: async (id: string): Promise<void> => {
    await followupApi.put(API_ENDPOINTS.followup.actividadDesactivar(id));
  },

  reprogramar: async (id: string, payload: ReprogramarActividadPayload): Promise<void> => {
    // Backend espera PUT con {newDate}; time y location no soportados aún
    await followupApi.put(API_ENDPOINTS.followup.actividadReprogramar(id), {
      newDate: payload.date,
    });
  },

  getAsistentes: async (id: string): Promise<AsistenteActividad[]> => {
    // Backend devuelve List<String> (códigos de estudiante); mapeamos a AsistenteActividad
    const { data } = await followupApi.get<string[]>(
      API_ENDPOINTS.followup.actividadAsistentes(id)
    );
    return (data ?? []).map((codigo) => ({ codigoEstudiante: codigo }));
  },

  registrarAsistencia: async (id: string, codigoEstudiante: string): Promise<void> => {
    // Backend espera { attendees: string[] }
    await followupApi.post(API_ENDPOINTS.followup.actividadAsistentes(id), {
      attendees: [codigoEstudiante],
    });
  },

  marcarAsistencia: async (
    id: string,
    studentCode: string,
    status: 'ASISTIO' | 'NO_ASISTIO',
  ): Promise<void> => {
    await followupApi.put(API_ENDPOINTS.followup.actividadAsistencia(id), {
      studentCode,
      status,
    });
  },
};

// ── Servicio de Citas (colección "citas" separada) ────────────────────────────

export const citaService = {
  crear: async (payload: CrearActividadPayload): Promise<Actividad> => {
    const { data } = await followupApi.post<Actividad>(
      API_ENDPOINTS.followup.citas,
      { ...payload, type: 'MEETING' }
    );
    return data;
  },

  listar: async (): Promise<Actividad[]> => {
    const { data } = await followupApi.get<Actividad[]>(
      API_ENDPOINTS.followup.citas
    );
    return data;
  },

  actualizar: async (id: string, payload: ActualizarActividadPayload): Promise<void> => {
    await followupApi.put(API_ENDPOINTS.followup.citaById(id), payload);
  },

  eliminar: async (id: string): Promise<void> => {
    await followupApi.delete(API_ENDPOINTS.followup.citaById(id));
  },

  reprogramar: async (id: string, payload: ReprogramarActividadPayload): Promise<void> => {
    await followupApi.put(API_ENDPOINTS.followup.citaReprogramar(id), {
      newDate: payload.date,
    });
  },

  getAsistentes: async (id: string): Promise<AsistenteActividad[]> => {
    const { data } = await followupApi.get<string[]>(API_ENDPOINTS.followup.citaAsistentes(id));
    return (data ?? []).map((codigo) => ({ codigoEstudiante: codigo }));
  },
};
