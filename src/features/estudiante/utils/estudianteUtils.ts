import axios from 'axios';
import type {
  RiskHistoryItem,
  RiskSemaphoreLevel,
  SelfPostulationService,
  StudentActivityItem,
  StudentApplicationItem,
  StudentBenefit,
  StudentBinnacleItem,
  TimelineEvent,
} from '../types/estudianteTypes';

export interface GradeStyle {
  label: string;
  badgeClass: string;
  category: 'verde' | 'amarillo' | 'rojo' | 'gris';
}

/**
 * Regla de colores para notas (docs/LOGICA_RIESGO.md, sección 3.4):
 * >= 4.0 verde, 3.0 a 3.9 amarillo, < 3.0 rojo, sin nota gris.
 */
export function getGradeStyle(grade: number | null | undefined): GradeStyle {
  if (grade === null || grade === undefined || Number.isNaN(grade)) {
    return {
      label: 'Sin nota',
      badgeClass: 'bg-gray-100 text-gray-600 border-gray-200',
      category: 'gris',
    };
  }
  if (grade >= 4.0) {
    return {
      label: grade.toFixed(1),
      badgeClass: 'bg-green-100 text-green-800 border-green-300',
      category: 'verde',
    };
  }
  if (grade >= 3.0) {
    return {
      label: grade.toFixed(1),
      badgeClass: 'bg-yellow-100 text-yellow-800 border-yellow-300',
      category: 'amarillo',
    };
  }
  return {
    label: grade.toFixed(1),
    badgeClass: 'bg-red-100 text-red-800 border-red-300',
    category: 'rojo',
  };
}

export interface SemaphoreStyle {
  label: string;
  bg: string;
  text: string;
  border: string;
  dot: string;
}

export const SEMAPHORE_STYLES: Record<RiskSemaphoreLevel, SemaphoreStyle> = {
  VERDE: {
    label: 'Sin riesgo',
    bg: 'bg-green-50',
    text: 'text-green-800',
    border: 'border-green-200',
    dot: 'bg-green-500',
  },
  AMARILLO: {
    label: 'Riesgo leve',
    bg: 'bg-yellow-50',
    text: 'text-yellow-800',
    border: 'border-yellow-300',
    dot: 'bg-yellow-400',
  },
  NARANJA: {
    label: 'Riesgo moderado',
    bg: 'bg-orange-50',
    text: 'text-orange-800',
    border: 'border-orange-300',
    dot: 'bg-orange-500',
  },
  ROJO: {
    label: 'Riesgo crítico',
    bg: 'bg-red-50',
    text: 'text-red-800',
    border: 'border-red-300',
    dot: 'bg-red-600',
  },
  AC012: {
    label: 'AC012',
    bg: 'bg-gray-900',
    text: 'text-white',
    border: 'border-gray-800',
    dot: 'bg-black',
  },
};

export const NO_DATA_SEMAPHORE_STYLE: SemaphoreStyle = {
  label: 'Sin datos',
  bg: 'bg-gray-50',
  text: 'text-gray-600',
  border: 'border-gray-200',
  dot: 'bg-gray-400',
};

export function getSemaphoreStyle(level: RiskSemaphoreLevel, sinDatos?: boolean): SemaphoreStyle {
  if (sinDatos) return NO_DATA_SEMAPHORE_STYLE;
  return SEMAPHORE_STYLES[level] ?? SEMAPHORE_STYLES.VERDE;
}

export function extractApiErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return 'No disponible por ahora. Verifica tu conexión e intenta nuevamente.';
    }
    const data = error.response.data as { message?: string } | undefined;
    if (error.response.status === 403) {
      if (data?.message && !/^access denied/i.test(data.message.trim())) {
        return data.message;
      }
      return 'No disponible: no tienes permiso para consultar o modificar esta información en este momento.';
    }
    if (data?.message) return data.message;
    if (error.response.status === 404 || error.response.status === 502 || error.response.status === 503) {
      return 'No disponible por ahora. Intenta nuevamente más tarde.';
    }
    if (error.response.status === 400) {
      return 'Revisa los datos ingresados; algunos campos no cumplen las validaciones.';
    }
  }
  return fallback;
}

export function isUpcomingDate(dateStr: string): boolean {
  const parsed = new Date(`${dateStr}T23:59:59`);
  if (Number.isNaN(parsed.getTime())) return false;
  return parsed.getTime() >= Date.now();
}

export const AC012_CARD_INFO = {
  id: 'ac012' as const,
  titulo: 'AC012',
  nivel: 'AC012' as RiskSemaphoreLevel,
  resumen: 'Tienes matriculada una materia del módulo AC012.',
  explicacion:
    'Este indicador se muestra porque en el registro del SIA tienes matriculada una materia del módulo AC012.',
  mitigacion:
    'Mantén comunicación con tu docente, tu jefe de plan y Bienestar Universitario para aprovechar el acompañamiento disponible.',
  variables: ['Materia matriculada en módulo AC012 (SIA)'],
  beneficiosSugeridos: ['Amigos académicos', 'Servicio de almuerzo'],
};

export const APPLICATION_STATUS_LABELS: Record<string, string> = {
  SIN_ATENDER: 'Sin atender',
  PENDING: 'Sin atender',
  EN_REVISION: 'En revisión',
  IN_REVIEW: 'En revisión',
  NOTIFICADO_PARA_CITA: 'Cita agendada',
  APPOINTMENT_SCHEDULED: 'Cita agendada',
  ATENDIDO: 'Atendido',
  ATTENDED: 'Atendido',
  RECHAZADO: 'No continuó',
  REJECTED: 'No continuó',
};

export const SERVICE_LABELS: Record<string, string> = {
  PSICOLOGIA: 'Psicología',
  MEDICINA: 'Medicina',
};

export const PREFERRED_TIME_SLOTS: string[] = [
  'Lunes mañana (8:00 - 12:00)',
  'Lunes tarde (14:00 - 18:00)',
  'Martes mañana (8:00 - 12:00)',
  'Martes tarde (14:00 - 18:00)',
  'Miércoles mañana (8:00 - 12:00)',
  'Miércoles tarde (14:00 - 18:00)',
  'Jueves mañana (8:00 - 12:00)',
  'Jueves tarde (14:00 - 18:00)',
  'Viernes mañana (8:00 - 12:00)',
  'Viernes tarde (14:00 - 18:00)',
];

export const SELF_POSTULATION_SERVICE_OPTIONS: Array<{
  value: SelfPostulationService;
  label: string;
  description: string;
}> = [
  {
    value: 'PSICOLOGIA',
    label: 'Psicología',
    description: 'Orientación emocional, manejo del estrés, adaptación y hábitos de estudio.',
  },
  {
    value: 'MEDICINA',
    label: 'Medicina',
    description: 'Valoración médica y acompañamiento de salud en Bienestar Universitario.',
  },
];

export function formatShortDate(raw?: string | null): string {
  if (!raw) return 'Sin fecha';
  const normalized = raw.length === 10 ? `${raw}T12:00:00` : raw;
  const parsed = new Date(normalized);
  if (Number.isNaN(parsed.getTime())) return raw;
  return parsed.toLocaleDateString('es-CO', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

/**
 * Deriva el periodo académico UFPS (`YYYY-I` para ene-jun, `YYYY-II` para jul-dic)
 * a partir de una fecha ISO o `YYYY-MM-DD`.
 */
export function getAcademicPeriodFromDate(raw?: string | null): string {
  if (!raw) return 'Sin periodo';
  const match = raw.match(/^(\d{4})-(\d{2})/);
  if (match) {
    const year = match[1];
    const month = Number(match[2]);
    if (month >= 1 && month <= 12) {
      return `${year}-${month <= 6 ? 'I' : 'II'}`;
    }
  }
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return 'Sin periodo';
  const year = parsed.getUTCFullYear();
  const month = parsed.getUTCMonth() + 1;
  return `${year}-${month <= 6 ? 'I' : 'II'}`;
}

export function compareAcademicPeriodsDesc(a: string, b: string): number {
  if (a === b) return 0;
  if (a === 'Sin periodo') return 1;
  if (b === 'Sin periodo') return -1;
  const parse = (p: string): [number, number] => {
    const m = p.match(/^(\d{4})-(I{1,2}|[12])$/i);
    if (!m) return [0, 0];
    const year = Number(m[1]);
    const sem = m[2].toUpperCase() === 'II' || m[2] === '2' ? 2 : 1;
    return [year, sem];
  };
  const [ya, sa] = parse(a);
  const [yb, sb] = parse(b);
  if (ya !== yb) return yb - ya;
  return sb - sa;
}

export function groupByAcademicPeriod<T>(
  items: T[],
  getDate: (item: T) => string | null | undefined,
): Array<{ periodo: string; items: T[] }> {
  const map = new Map<string, T[]>();
  for (const item of items) {
    const periodo = getAcademicPeriodFromDate(getDate(item));
    const bucket = map.get(periodo);
    if (bucket) {
      bucket.push(item);
    } else {
      map.set(periodo, [item]);
    }
  }
  return Array.from(map.entries())
    .sort(([a], [b]) => compareAcademicPeriodsDesc(a, b))
    .map(([periodo, grouped]) => ({ periodo, items: grouped }));
}

export const ROLE_DISPLAY_LABELS: Record<string, string> = {
  ESTUDIANTE: 'Estudiante',
  DOCENTE: 'Docente',
  JEFE_DE_PLAN: 'Jefe de plan',
  VICERRECTOR: 'Vicerrectoría',
  PSICOLOGO: 'Psicología',
  MEDICO: 'Medicina',
  COORDINADOR: 'Coordinación',
  BIENESTAR: 'Bienestar',
};

export function formatRoleLabel(raw?: string | null): string {
  if (!raw) return '';
  const upper = raw.trim().toUpperCase();
  return ROLE_DISPLAY_LABELS[upper] ?? raw.trim();
}

export function formatApplicationService(servicio?: string | null): string {
  const trimmed = servicio?.trim();
  if (!trimmed) return 'Bienestar';
  return SERVICE_LABELS[trimmed.toUpperCase()] ?? trimmed;
}

export function formatApplicationStageLabel(app: StudentApplicationItem): string {
  const s = (app.status ?? '').trim().toUpperCase();
  if (s === 'RECHAZADO' || s === 'REJECTED') {
    return 'Rechazada';
  }
  if (s === 'ATENDIDO' || s === 'ATTENDED') {
    return 'Atendido';
  }
  if (s === 'NOTIFICADO_PARA_CITA' || s === 'APPOINTMENT_SCHEDULED') {
    return app.profesionalEmail
      ? `Cita agendada con ${app.profesionalEmail}`
      : 'Cita agendada';
  }
  if (s === 'EN_REVISION' || s === 'IN_REVIEW') {
    return 'En revisión por Vicerrectoría';
  }
  return 'Postulado (pendiente de revisión)';
}

export function formatApplicationOrigin(app: StudentApplicationItem): string {
  const roleUpper = (app.applicantRole ?? '').trim().toUpperCase();
  if (roleUpper === 'ESTUDIANTE') {
    return 'Autopostulación';
  }
  const roleLabel = formatRoleLabel(app.applicantRole) || 'Bienestar';
  const actor = app.applicantCode?.trim();
  return actor ? `Postulado por ${roleLabel}: ${actor}` : `Postulado por ${roleLabel}`;
}

export function formatDateTimeShort(raw?: string | null): string {
  if (!raw) return '';
  const normalized = raw.length === 10 ? `${raw}T12:00:00` : raw;
  const parsed = new Date(normalized);
  if (Number.isNaN(parsed.getTime())) return raw;
  const datePart = parsed.toLocaleDateString('es-CO', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  if (raw.length === 10) return datePart;
  const timePart = parsed.toLocaleTimeString('es-CO', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  return `${datePart}, ${timePart}`;
}

export function isOpenApplication(app: StudentApplicationItem): boolean {
  const s = (app.status ?? '').trim().toUpperCase();
  return s !== 'ATENDIDO' && s !== 'ATTENDED' && s !== 'RECHAZADO' && s !== 'REJECTED';
}

export function getSelectableApplications(
  applications: StudentApplicationItem[],
): StudentApplicationItem[] {
  if (!applications || applications.length === 0) return [];
  const sorted = [...applications].sort((a, b) =>
    (b.updatedAt ?? b.createdAt ?? '').localeCompare(a.updatedAt ?? a.createdAt ?? ''),
  );
  const open = sorted.filter(isOpenApplication);
  if (open.length > 0) return open;
  return [sorted[0]];
}

export function hasRealApplicationHistory(app: StudentApplicationItem): boolean {
  const history = app.historialEstados;
  if (!Array.isArray(history) || history.length === 0) return false;
  if (history.length > 1) return true;
  const onlyStatus = (history[0].estado ?? '').trim().toUpperCase();
  const currentStatus = (app.status ?? '').trim().toUpperCase();
  return onlyStatus === 'SIN_ATENDER' || onlyStatus === 'PENDING' || currentStatus === 'SIN_ATENDER';
}

export function pickCurrentApplication(
  applications: StudentApplicationItem[],
): StudentApplicationItem | null {
  const selectable = getSelectableApplications(applications);
  return selectable[0] ?? null;
}

function formatDayMonth(raw?: string | null): string {
  if (!raw) return 'fecha sin definir';
  const match = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) {
    return `${match[3]}/${match[2]}`;
  }
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return raw;
  const dd = String(parsed.getUTCDate()).padStart(2, '0');
  const mm = String(parsed.getUTCMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}`;
}

function toSortableIso(raw?: string | null): string {
  if (!raw) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    return `${raw}T00:00:00.000Z`;
  }
  const parsed = new Date(raw);
  return Number.isNaN(parsed.getTime()) ? raw : parsed.toISOString();
}

function statusBadgeColor(status: string): TimelineEvent['badgeColor'] {
  const s = (status ?? '').toUpperCase();
  if (s === 'ATENDIDO' || s === 'ATTENDED') return 'green';
  if (s === 'NOTIFICADO_PARA_CITA' || s === 'APPOINTMENT_SCHEDULED') return 'blue';
  if (s === 'RECHAZADO' || s === 'REJECTED') return 'gray';
  return 'amber';
}

export interface TimelineInput {
  applications: StudentApplicationItem[];
  activities?: StudentActivityItem[];
  riskHistory: RiskHistoryItem[];
  binnacle?: StudentBinnacleItem[];
  benefits?: StudentBenefit[];
}

/**
 * Construye el Histórico del estudiante: exclusivamente el proceso derivado de las postulaciones
 * (autopostulación/postulación, cada cambio de estado con fecha, cita agendada y atendida) y los
 * periodos de riesgo contados como relato a partir del historial de riesgo.
 * Ordenado de más reciente a más antiguo.
 */
export function buildStudentTimeline(input: TimelineInput): TimelineEvent[] {
  const events: TimelineEvent[] = [];

  // 1. Postulaciones, historial de estados y citas agendadas/atendidas
  for (const app of input.applications) {
    const serviceLabel = formatApplicationService(app.servicio);
    const isSelf = (app.applicantRole ?? '').toUpperCase() === 'ESTUDIANTE';
    const hasHistory = hasRealApplicationHistory(app);
    const history = hasHistory ? app.historialEstados ?? [] : null;

    if (history && history.length > 0) {
      history.forEach((h, idx) => {
        const statusUpper = (h.estado ?? '').toUpperCase();
        const statusLabel = APPLICATION_STATUS_LABELS[statusUpper] ?? h.estado;
        const isAppointmentStep =
          statusUpper === 'NOTIFICADO_PARA_CITA' ||
          statusUpper === 'APPOINTMENT_SCHEDULED' ||
          statusUpper === 'ATENDIDO' ||
          statusUpper === 'ATTENDED';
        const tipo: TimelineEvent['tipo'] = isAppointmentStep ? 'CITA' : 'POSTULACION';
        const titulo =
          idx === 0
            ? isSelf
              ? `Autopostulación registrada (${serviceLabel})`
              : `Postulación registrada (${serviceLabel})`
            : isAppointmentStep
              ? `${statusLabel} (${serviceLabel})`
              : `Cambio de estado: ${statusLabel}`;

        const detailParts: string[] = [];
        if (idx === 0 && app.reason) detailParts.push(app.reason);
        if (h.observacion) detailParts.push(h.observacion);
        if (isAppointmentStep && app.profesionalEmail) {
          detailParts.push(`Profesional: ${app.profesionalEmail}`);
        }
        if (h.rolActor || h.codigoActor) {
          const actorRole = formatRoleLabel(h.rolActor);
          const actor = [actorRole, h.codigoActor].filter(Boolean).join(': ');
          if (actor) detailParts.push(`Registrado por: ${actor}`);
        }

        events.push({
          id: `app-${app.id}-hist-${idx}`,
          tipo,
          fecha: formatShortDate(h.fecha),
          fechaIso: toSortableIso(h.fecha),
          titulo,
          detalle: detailParts.join(' · ') || `Seguimiento de ${serviceLabel}.`,
          etiqueta: statusLabel,
          badgeColor: statusBadgeColor(statusUpper),
        });
      });
    } else {
      const statusUpper = (app.status ?? '').toUpperCase();
      const statusLabel = APPLICATION_STATUS_LABELS[statusUpper] ?? app.status;
      const isAppointmentStep =
        statusUpper === 'NOTIFICADO_PARA_CITA' ||
        statusUpper === 'APPOINTMENT_SCHEDULED' ||
        statusUpper === 'ATENDIDO' ||
        statusUpper === 'ATTENDED';
      const dateRaw = app.updatedAt ?? app.createdAt;
      const detailParts: string[] = [];
      if (app.reason) detailParts.push(app.reason);
      if (app.notes) detailParts.push(app.notes);
      if (app.profesionalEmail) detailParts.push(`Profesional: ${app.profesionalEmail}`);

      events.push({
        id: `app-${app.id}`,
        tipo: isAppointmentStep ? 'CITA' : 'POSTULACION',
        fecha: formatShortDate(dateRaw),
        fechaIso: toSortableIso(dateRaw),
        titulo: `Postulación (estado actual: ${statusLabel}) · ${serviceLabel}`,
        detalle: detailParts.join(' · ') || `Estado actual: ${statusLabel}.`,
        etiqueta: statusLabel,
        badgeColor: statusBadgeColor(statusUpper),
      });
    }
  }

  // 2. Periodos de riesgo contados como relato a partir del historial de riesgo
  const sortedRiskAsc = [...input.riskHistory].sort((a, b) =>
    toSortableIso(a.fecha).localeCompare(toSortableIso(b.fecha)),
  );
  sortedRiskAsc.forEach((entry, idx) => {
    const prev = idx > 0 ? sortedRiskAsc[idx - 1] : null;
    const ddmm = formatDayMonth(entry.fecha);
    const label = entry.nivelRiesgoLabel || getSemaphoreStyle(entry.nivelRiesgo).label;
    const detailParts: string[] = [`Periodo ${entry.periodo}`];
    let titulo: string;

    if (!prev) {
      if (entry.esAc012 || entry.nivelRiesgo === 'AC012') {
        titulo = `Ingresó a AC012 el ${ddmm}`;
      } else if (entry.nivelRiesgo === 'VERDE') {
        titulo = `Sin riesgo desde ${ddmm}`;
      } else {
        titulo = `En riesgo ${entry.nivelRiesgo} desde ${ddmm}`;
      }
    } else if (!prev.esAc012 && entry.esAc012) {
      titulo = `Ingresó a AC012 el ${ddmm}`;
    } else if (prev.esAc012 && !entry.esAc012) {
      titulo = `Salió de AC012 el ${ddmm}`;
      detailParts.push(
        entry.nivelRiesgo === 'VERDE'
          ? 'Estado actual: Sin riesgo'
          : `Estado actual: riesgo ${entry.nivelRiesgo}`,
      );
    } else if (entry.nivelRiesgo === 'VERDE') {
      titulo = `Sin riesgo desde ${ddmm}`;
    } else if (prev.nivelRiesgo !== entry.nivelRiesgo) {
      titulo = `Pasó a ${entry.nivelRiesgo} el ${ddmm}`;
    } else {
      titulo = `En riesgo ${entry.nivelRiesgo} desde ${ddmm}`;
    }

    events.push({
      id: `risk-${entry.id || idx}-${entry.fecha}`,
      tipo: 'RIESGO',
      fecha: formatShortDate(entry.fecha),
      fechaIso: toSortableIso(entry.fecha),
      titulo,
      detalle: detailParts.join(' · '),
      etiqueta: entry.esAc012 ? 'AC012' : label,
      badgeColor:
        entry.nivelRiesgo === 'ROJO'
          ? 'red'
          : entry.nivelRiesgo === 'VERDE'
            ? 'green'
            : entry.nivelRiesgo === 'AC012'
              ? 'gray'
              : 'amber',
    });
  });

  return events.sort((a, b) => b.fechaIso.localeCompare(a.fechaIso));
}
