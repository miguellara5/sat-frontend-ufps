/**
 * Servicio de postulaciones.
 * Llama al followup-service (/api/postulaciones).
 * Fallback al store local si la API no responde (offline / dev sin backend).
 */
import { followupApi } from '../../../lib/axios';
import { API_ENDPOINTS } from '../../../config/apiEndpoints';
import type { Postulacion, EstadoPostulacion } from '../types';

// ── Tipos del backend ────────────────────────────────────────────────────────

export interface PostulacionBackend {
  id: string;
  codigoEstudiante: string;
  nombreEstudiante: string;
  programa: string;
  codigoRemitente: string;
  rolRemitente: string;
  motivo: string;
  estado: string;           // SIN_ATENDER | EN_REVISION | NOTIFICADO_PARA_CITA | ATENDIDO | RECHAZADO
  observacion?: string;
  fechaCreacion?: string;
  fechaActualizacion?: string;
}

/** Mapea el estado del backend al EstadoPostulacion del frontend. */
function toEstadoFrontend(estado: string): EstadoPostulacion {
  if (estado === 'RECHAZADO') return 'RECHAZADA';
  if (estado === 'ATENDIDO' || estado === 'NOTIFICADO_PARA_CITA') return 'APROBADA';
  return 'PENDIENTE';
}

/** Convierte una PostulacionBackend a Postulacion (formato frontend). */
function toPostulacion(b: PostulacionBackend): Postulacion {
  return {
    id:                  b.id,
    estudianteId:        b.codigoEstudiante,
    estudianteNombres:   b.nombreEstudiante.split(' ')[0] ?? b.nombreEstudiante,
    estudianteApellidos: b.nombreEstudiante.split(' ').slice(1).join(' ') || '',
    estudianteCodigo:    b.codigoEstudiante,
    materiaId:           '',          // el backend no almacena materiaId aún
    materiaNombre:       '',
    materiaGrupo:        '',
    docenteUsername:     b.codigoRemitente,
    docenteNombre:       b.codigoRemitente,
    carrera:             b.programa,
    categoria:           'Académico', // el backend solo tiene "motivo"
    justificacion:       b.motivo,
    estado:              toEstadoFrontend(b.estado),
    fechaPostulacion:    b.fechaCreacion ? new Date(b.fechaCreacion).getTime() : Date.now(),
    fechaResolucion:     b.fechaActualizacion ? new Date(b.fechaActualizacion).getTime() : undefined,
    observacion:         b.observacion,
  };
}

// ── Interfaz de creación ─────────────────────────────────────────────────────

export interface CrearPostulacionPayload {
  codigoEstudiante: string;
  nombreEstudiante: string;
  programa: string;
  codigoRemitente: string;
  rolRemitente: string;
  motivo: string;
}

// ── Servicio ─────────────────────────────────────────────────────────────────

export const postulacionService = {
  /** Crea una postulación en el backend. Lanza error si falla. */
  async crear(payload: CrearPostulacionPayload): Promise<PostulacionBackend> {
    const r = await followupApi.post<PostulacionBackend>(API_ENDPOINTS.followup.postulaciones, payload);
    return r.data;
  },

  /** Lista postulaciones con filtros opcionales. Retorna [] si falla. */
  async listar(params?: { programa?: string; estado?: string }): Promise<Postulacion[]> {
    try {
      const r = await followupApi.get<PostulacionBackend[]>(API_ENDPOINTS.followup.postulaciones, { params });
      return r.data.map(toPostulacion);
    } catch (err) {
      console.warn('postulacionService.listar: API no disponible', err);
      return [];
    }
  },

  /** Postulaciones de un estudiante específico. Retorna [] si falla. */
  async porEstudiante(codigo: string): Promise<Postulacion[]> {
    try {
      const r = await followupApi.get<PostulacionBackend[]>(API_ENDPOINTS.followup.postulacionesEstudiante(codigo));
      return r.data.map(toPostulacion);
    } catch (err) {
      console.warn('postulacionService.porEstudiante: API no disponible', err);
      return [];
    }
  },

  /**
   * Actualiza el estado de una postulación.
   * estados backend válidos: EN_REVISION | NOTIFICADO_PARA_CITA | ATENDIDO | RECHAZADO
   */
  async actualizarEstado(
    id: string,
    estado: string,
    observacion?: string,
  ): Promise<PostulacionBackend | null> {
    try {
      const r = await followupApi.put<PostulacionBackend>(API_ENDPOINTS.followup.postulacionEstado(id), {
        estado,
        observacion: observacion ?? null,
      });
      return r.data;
    } catch (err) {
      console.warn('postulacionService.actualizarEstado: API no disponible', err);
      return null;
    }
  },
};
