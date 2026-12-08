import type { TimelineEvent, TimelineEventType } from '../types/estudianteTypes';

const NOTIFIABLE_TYPES = new Set<TimelineEventType>([
  'POSTULACION',
  'CITA',
  'BITACORA',
  'RIESGO',
  'BENEFICIO',
]);

function storageKey(codigo: string): string {
  return `sat_student_read_notifications_${codigo}`;
}

export function isNotifiableTimelineEvent(event: TimelineEvent): boolean {
  return NOTIFIABLE_TYPES.has(event.tipo);
}

export function readStudentReadNotificationIds(codigo: string): string[] {
  if (!codigo) return [];
  try {
    const raw = window.localStorage.getItem(storageKey(codigo));
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

export function saveStudentReadNotificationIds(codigo: string, ids: string[]): void {
  if (!codigo) return;
  try {
    const unique = Array.from(new Set(ids));
    window.localStorage.setItem(storageKey(codigo), JSON.stringify(unique));
  } catch {
    // Ignorar errores de almacenamiento (modo privado o cuota excedida)
  }
}
