/**
 * Servicio de postulaciones → applications.
 * Llama al followup-service (/api/applications).
 * Fallback al store local si la API no responde (offline / dev sin backend).
 */
import { followupApi } from '../../../lib/axios';
import { API_ENDPOINTS } from '../../../config/apiEndpoints';
import { useAuthStore } from '../../../store/authStore';

export function getAuthenticatedActor(): { actorRole?: string; actorCode?: string } {
  const user = useAuthStore.getState().user;
  if (!user) return {};
  const actorRole = user.rol?.trim().toUpperCase() || undefined;
  const actorCode = user.email?.trim() || user.username?.trim() || undefined;
  return {
    ...(actorRole ? { actorRole } : {}),
    ...(actorCode ? { actorCode } : {}),
  };
}
import type { Postulacion, EstadoPostulacion, CategoriaRiesgo } from '../types';

const CATEGORIAS_VALIDAS: CategoriaRiesgo[] = ['Académico', 'Económico', 'Individual', 'Institucional'];

/** Extrae la categoría embebida como prefijo "[Categoria] ..." en el motivo, si existe. */
function parseCategoriaYJustificacion(reason: string): { categoria: CategoriaRiesgo; justificacion: string } {
  const match = reason?.match(/^\[(.+?)\]\s*/);
  const candidata = match?.[1] as CategoriaRiesgo | undefined;
  const categoria = candidata && CATEGORIAS_VALIDAS.includes(candidata) ? candidata : 'Académico';
  const justificacion = match ? reason.slice(match[0].length) : reason;
  return { categoria, justificacion };
}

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
  origin?: 'MANUAL' | 'SISTEMA_AC012' | string | null;
  period?: string | null;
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
  const { categoria, justificacion } = parseCategoriaYJustificacion(b.reason);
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
    categoria,
    justificacion,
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
  servicio?: string;       // PSICOLOGIA (default) | MEDICINA | ...
  applicantEmail?: string;
  jefePlanEmail?: string;
}

// ── Interfaz de actualización de estado ──────────────────────────────────────

export interface ActualizarEstadoPayload {
  status: string;   // PENDING | IN_REVIEW | APPOINTMENT_SCHEDULED | ATTENDED | REJECTED
  notes?: string;
  profesionalEmail?: string;
}

export interface AutoPostulacionAc012Resumen {
  periodo: string;
  consultados: number;
  creadas: number;
  omitidasYaExistentes: number;
  omitidasConPostulacionAbierta: number;
  omitidasPorPrograma?: number;
  omitidasPorEstado?: number;
  porPrograma: Record<string, number>;
}


export const postulacionService = {
  async crear(payload: CrearPostulacionPayload): Promise<PostulacionBackend> {
    const r = await followupApi.post<PostulacionBackend>(API_ENDPOINTS.followup.applications, payload);
    return r.data;
  },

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
   * estados backend válidos: EN_REVISION | NOTIFICADO_PARA_CITA | ATENDIDO | RECHAZADO
   */
  async actualizarEstado(
    id: string,
    status: string,
    notes?: string,
    profesionalEmail?: string,
    actor?: { actorRole?: string; actorCode?: string },
  ): Promise<PostulacionBackend | null> {
    try {
      const resolvedActor = actor ?? getAuthenticatedActor();
      const r = await followupApi.put<PostulacionBackend>(API_ENDPOINTS.followup.postulacionEstado(id), {
        estado: status,
        observacion: notes ?? null,
        profesionalEmail: profesionalEmail ?? null,
        actorRole: resolvedActor.actorRole ?? null,
        actorCode: resolvedActor.actorCode ?? null,
      });
      return r.data;
    } catch (err) {
      console.warn('postulacionService.actualizarEstado: API no disponible', err);
      return null;
    }
  },

  async ejecutarPostulacionAutomaticaAc012(periodo?: string): Promise<AutoPostulacionAc012Resumen> {
    const r = await followupApi.post<AutoPostulacionAc012Resumen>(
      API_ENDPOINTS.followup.postulacionesAc012Auto,
      null,
      periodo ? { params: { periodo } } : undefined,
    );
    return r.data;
  },
};
