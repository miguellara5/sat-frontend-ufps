import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { EstadoPostulacion, Postulacion } from '../features/materias/types';
import { postulacionService } from '../features/materias/services/postulacionService';

export type { Postulacion };

export interface Notificacion {
  id: string;
  tipo: 'nueva_postulacion' | 'postulacion_aprobada' | 'postulacion_rechazada' | 'postulacion_director';
  titulo: string;
  mensaje: string;
  timestamp: number;
  leida: boolean;
  postulacionId: string;
  /** JEFE_DE_PLAN = notificación para el jefe de plan. DOCENTE = de vuelta al docente. */
  paraRol: 'JEFE_DE_PLAN' | 'DOCENTE';
  /** username del docente destinatario cuando paraRol === 'DOCENTE' */
  paraUsuario?: string;
}

type PostulacionInput = Omit<Postulacion, 'id' | 'estado' | 'fechaPostulacion'>;

interface PostulacionesState {
  postulaciones: Postulacion[];
  notificaciones: Notificacion[];

  /**
   * Hydrates postulaciones from the real API, merging with any local entries.
   * Call this on any director page that needs up-to-date status.
   */
  cargar: (programCode?: string) => Promise<void>;

  /** Crea una postulación y genera notificación para el director. Retorna el id generado. */
  postular: (data: PostulacionInput) => string;
  /** Director aprueba; genera notificación para el docente. */
  aprobar: (postulacionId: string, observacion?: string) => void;
  /** Director rechaza; genera notificación para el docente. */
  rechazar: (postulacionId: string, observacion?: string) => void;
  /** Director postula directamente; auto-aprobado, notifica al docente de la materia. Retorna el id. */
  postularDirector: (data: PostulacionInput) => string;

  marcarNotifLeida: (id: string) => void;
  marcarTodasLeidas: (rol: 'JEFE_DE_PLAN' | 'DOCENTE', paraUsuario?: string) => void;
}

function genId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export const usePostulacionesStore = create<PostulacionesState>()(
  persist(
    (set, get) => ({
      postulaciones: [],
      notificaciones: [],

      cargar: async (programCode?: string) => {
        try {
          const lista = await postulacionService.listar(
            programCode ? { program: programCode } : undefined
          );
          set((s) => {
            // API records are authoritative - replace any local entry with same id;
            // keep local entries that haven't reached the backend yet (no matching id).
            const apiIds = new Set(lista.map((p) => p.id));
            const soloLocales = s.postulaciones.filter((p) => !apiIds.has(p.id));
            return { postulaciones: [...soloLocales, ...lista] };
          });
        } catch {
          // silently fall back to whatever is in the local store
        }
      },

      postular: (data: PostulacionInput) => {
        const id = genId();
        const postulacion: Postulacion = { ...data, id, estado: 'PENDIENTE', fechaPostulacion: Date.now() };

        const notif: Notificacion = {
          id: genId(),
          tipo: 'nueva_postulacion',
          titulo: 'Nueva postulación de estudiante',
          mensaje: `${data.docenteNombre} postuló a ${data.estudianteNombres} ${data.estudianteApellidos} en ${data.materiaNombre} · Grupo ${data.materiaGrupo} (${data.categoria})`,
          timestamp: Date.now(),
          leida: false,
          postulacionId: id,
          paraRol: 'JEFE_DE_PLAN',
        };

        set((s) => ({ postulaciones: [...s.postulaciones, postulacion], notificaciones: [...s.notificaciones, notif] }));
        return id;
      },

      aprobar: (postulacionId, observacion) => {
        const p = get().postulaciones.find((x) => x.id === postulacionId);
        if (!p) return;

        const notif: Notificacion = {
          id: genId(),
          tipo: 'postulacion_aprobada',
          titulo: '✅ Postulación aprobada',
          mensaje: `El Director aprobó tu postulación de ${p.estudianteNombres} ${p.estudianteApellidos} en ${p.materiaNombre}.`,
          timestamp: Date.now(),
          leida: false,
          postulacionId,
          paraRol: 'DOCENTE',
          paraUsuario: p.docenteUsername,
        };

        set((s) => ({
          postulaciones: s.postulaciones.map((x) =>
            x.id === postulacionId
              ? { ...x, estado: 'APROBADA' as EstadoPostulacion, fechaResolucion: Date.now(), observacion }
              : x
          ),
          notificaciones: [...s.notificaciones, notif],
        }));
      },

      postularDirector: (data: PostulacionInput) => {
        const id = genId();
        const postulacion: Postulacion = {
          ...data,
          id,
          estado: 'APROBADA',
          fechaPostulacion: Date.now(),
          fechaResolucion: Date.now(),
          observacion: 'Postulado directamente por el Director de Plan de Estudios.',
        };

        const notif: Notificacion = {
          id: genId(),
          tipo: 'postulacion_director',
          titulo: '✅ El Director postuló un estudiante en tu materia',
          mensaje: `El Director de Plan ha postulado a ${data.estudianteNombres} ${data.estudianteApellidos} en ${data.materiaNombre} · Grupo ${data.materiaGrupo} (${data.categoria}). La postulación queda aprobada.`,
          timestamp: Date.now(),
          leida: false,
          postulacionId: id,
          paraRol: 'DOCENTE',
          paraUsuario: data.docenteUsername,
        };

        set((s) => ({ postulaciones: [...s.postulaciones, postulacion], notificaciones: [...s.notificaciones, notif] }));
        return id;
      },

      rechazar: (postulacionId, observacion) => {
        const p = get().postulaciones.find((x) => x.id === postulacionId);
        if (!p) return;

        const notif: Notificacion = {
          id: genId(),
          tipo: 'postulacion_rechazada',
          titulo: '❌ Postulación rechazada',
          mensaje: `El Director rechazó tu postulación de ${p.estudianteNombres} ${p.estudianteApellidos} en ${p.materiaNombre}.${observacion ? ` Motivo: ${observacion}` : ''}`,
          timestamp: Date.now(),
          leida: false,
          postulacionId,
          paraRol: 'DOCENTE',
          paraUsuario: p.docenteUsername,
        };

        set((s) => ({
          postulaciones: s.postulaciones.map((x) =>
            x.id === postulacionId
              ? { ...x, estado: 'RECHAZADA' as EstadoPostulacion, fechaResolucion: Date.now(), observacion }
              : x
          ),
          notificaciones: [...s.notificaciones, notif],
        }));
      },

      marcarNotifLeida: (id) =>
        set((s) => ({ notificaciones: s.notificaciones.map((n) => (n.id === id ? { ...n, leida: true } : n)) })),

      marcarTodasLeidas: (rol, paraUsuario) =>
        set((s) => ({
          notificaciones: s.notificaciones.map((n) => {
            if (n.paraRol !== rol) return n;
            if (rol === 'DOCENTE' && paraUsuario && n.paraUsuario !== paraUsuario) return n;
            return { ...n, leida: true };
          }),
        })),
    }),
    { name: 'sat-postulaciones' }
  )
);

/** Hook: conteo de no leídas para el usuario actual */
export function useUnreadCount(rol: 'JEFE_DE_PLAN' | 'DOCENTE', paraUsuario?: string) {
  return usePostulacionesStore((s) =>
    s.notificaciones.filter((n) => {
      if (n.leida) return false;
      if (n.paraRol !== rol) return false;
      if (rol === 'DOCENTE' && paraUsuario) return n.paraUsuario === paraUsuario;
      return true;
    }).length
  );
}

/** Hook: postulación activa de un estudiante en una materia (para AccionesGestion) */
export function usePostulacionEstudiante(estudianteId: string, materiaId: string) {
  return usePostulacionesStore((s) =>
    s.postulaciones.find((p) => p.estudianteId === estudianteId && p.materiaId === materiaId)
  );
}
