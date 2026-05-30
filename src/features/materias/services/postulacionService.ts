/**
 * Servicio de postulaciones → applications.
 * Llama al followup-service (/api/applications).
 * Fallback al store local si la API no responde (offline / dev sin backend).
 */
import { followupApi } from '../../../lib/axios';
import { API_ENDPOINTS } from '../../../config/apiEndpoints';
import type { Postulacion, EstadoPostulacion } from '../types';

// ── Tipos del backend (Application CQRS) ────────────────────────────────────

export interface PostulacionBackend {
  id: string;
  studentCode: string;
  studentName: string;
  programCode: string;
  applicantCode: string;
  applicantRole: string;
  servicio?: string;  // PSICOLOGIA | MEDICINA | ...
  reason: string;
  status: string;   // PENDING | IN_REVIEW | APPOINTMENT_SCHEDULED | ATTENDED | REJECTED
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
}

/** Mapea el estado del backend al EstadoPostulacion del frontend. */
function toEstadoFrontend(status: string): EstadoPostulacion {
  if (status === 'REJECTED'  || status === 'RECHAZADO')                              return 'RECHAZADA';
  if (status === 'ATTENDED'  || status === 'ATENDIDO'
   || status === 'APPOINTMENT_SCHEDULED' || status === 'NOTIFICADO_PARA_CITA')       return 'APROBADA';
  return 'PENDIENTE';
}

/** Convierte una PostulacionBackend a Postulacion (formato frontend). */
function toPostulacion(b: PostulacionBackend): Postulacion {
  return {
    id:                  b.id,
    estudianteId:        b.studentCode,
    estudianteNombres:   b.studentName.split(' ')[0] ?? b.studentName,
    estudianteApellidos: b.studentName.split(' ').slice(1).join(' ') || '',
    estudianteCodigo:    b.studentCode,
    materiaId:           '',
    materiaNombre:       '',
    materiaGrupo:        '',
    docenteUsername:     b.applicantCode,
    docenteNombre:       b.applicantCode,
    carrera:             b.programCode,
    categoria:           'Académico',
    justificacion:       b.reason,
    estado:              toEstadoFrontend(b.status),
    fechaPostulacion:    b.createdAt ? new Date(b.createdAt).getTime() : Date.now(),
    fechaResolucion:     b.updatedAt ? new Date(b.updatedAt).getTime() : undefined,
    observacion:         b.notes,
  };
}

// ── Interfaz de creación ─────────────────────────────────────────────────────

export interface CrearPostulacionPayload {
  studentCode: string;
  studentName: string;
  programCode: string;
  applicantCode: string;
  applicantRole: string;
  reason: string;
  studentEmail?: string;
  servicio?: string;  // PSICOLOGIA (default) | MEDICINA | ...
}

// ── Interfaz de actualización de estado ──────────────────────────────────────

export interface ActualizarEstadoPayload {
  status: string;   // PENDING | IN_REVIEW | APPOINTMENT_SCHEDULED | ATTENDED | REJECTED
  notes?: string;
}

// ── Servicio ─────────────────────────────────────────────────────────────────

export const postulacionService = {
  /** Crea una postulación en el backend. Lanza error si falla. */
  async crear(payload: CrearPostulacionPayload): Promise<PostulacionBackend> {
    const r = await followupApi.post<PostulacionBackend>(API_ENDPOINTS.followup.applications, payload);
    return r.data;
  },

  /** Lista postulaciones con filtros opcionales. Retorna [] si falla. */
  async listar(params?: { program?: string; status?: string; servicio?: string }): Promise<Postulacion[]> {
    try {
      const r = await followupApi.get<PostulacionBackend[]>(API_ENDPOINTS.followup.applicationsGet, { params });
      return r.data.map(toPostulacion);
    } catch (err) {
      console.warn('postulacionService.listar: API no disponible', err);
      return [];
    }
  },

  /** Postulaciones de un estudiante específico. Retorna [] si falla. */
  async porEstudiante(codigo: string): Promise<Postulacion[]> {
    try {
      const r = await followupApi.get<PostulacionBackend[]>(API_ENDPOINTS.followup.applicationsByStudent(codigo));
      return r.data.map(toPostulacion);
    } catch (err) {
      console.warn('postulacionService.porEstudiante: API no disponible', err);
      return [];
    }
  },

  /**
   * Actualiza el estado de una postulación.
   * estados backend válidos: IN_REVIEW | APPOINTMENT_SCHEDULED | ATTENDED | REJECTED
   */
  async actualizarEstado(
    id: string,
    status: string,
    notes?: string,
  ): Promise<PostulacionBackend | null> {
    try {
      const r = await followupApi.put<PostulacionBackend>(API_ENDPOINTS.followup.postulacionEstado(id), {
        estado: status,
        observacion: notes ?? null,
      });
      return r.data;
    } catch (err) {
      console.warn('postulacionService.actualizarEstado: API no disponible', err);
      return null;
    }
  },
};
