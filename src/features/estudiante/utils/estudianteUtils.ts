import axios from 'axios';
import type {
  AttendanceStatus,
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

/**
 * Fallback a datos de demostración solo cuando el endpoint no está desplegado
 * (404, 502, 503 o sin conexión). Un 403 o una validación (400) nunca se reemplazan por mock.
 */
export function shouldFallbackToMock(error: unknown): boolean {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return true;
    }
    const status = error.response.status;
    return status === 404 || status === 502 || status === 503;
  }
  return false;
}

export function extractApiErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { message?: string } | undefined;
    if (data?.message) return data.message;
    if (error.response?.status === 403) {
      return 'No tienes permisos para acceder o modificar esta información.';
    }
    if (error.response?.status === 503) {
      return 'La edición de teléfono y dirección no está disponible en este momento.';
    }
    if (error.response?.status === 400) {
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

function toSortableIso(raw?: string | null): string {
  if (!raw) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    return `${raw}T00:00:00.000Z`;
  }
  const parsed = new Date(raw);
  return Number.isNaN(parsed.getTime()) ? raw : parsed.toISOString();
}

function attendanceLabel(status: AttendanceStatus): string {
  if (status === 'ASISTIO') return 'Asistió';
  if (status === 'NO_ASISTIO') return 'No asistió';
  return 'Pendiente';
}

function attendanceColor(status: AttendanceStatus): TimelineEvent['badgeColor'] {
  if (status === 'ASISTIO') return 'green';
  if (status === 'NO_ASISTIO') return 'red';
  return 'amber';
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
  activities: StudentActivityItem[];
  riskHistory: RiskHistoryItem[];
  binnacle: StudentBinnacleItem[];
  benefits: StudentBenefit[];
}

/**
 * Construye la línea de tiempo unificada del estudiante, ordenada de más reciente a más antigua.
 */
export function buildStudentTimeline(input: TimelineInput): TimelineEvent[] {
  const events: TimelineEvent[] = [];

  // 1. Postulaciones, historial de estados y citas agendadas/atendidas
  for (const app of input.applications) {
    const serviceLabel = SERVICE_LABELS[(app.servicio ?? 'PSICOLOGIA').toUpperCase()] ?? (app.servicio ?? 'Bienestar');
    const isSelf = (app.applicantRole ?? '').toUpperCase() === 'ESTUDIANTE';
    const history = Array.isArray(app.historialEstados) && app.historialEstados.length > 0
      ? app.historialEstados
      : null;

    if (history) {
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
              ? `Inicio de ruta (Autopostulación · ${serviceLabel})`
              : `Inicio de ruta (Postulación · ${serviceLabel})`
            : isAppointmentStep
              ? `${statusLabel} (${serviceLabel})`
              : `Estado de solicitud: ${statusLabel}`;

        const detailParts: string[] = [];
        if (idx === 0 && app.reason) detailParts.push(app.reason);
        if (h.observacion) detailParts.push(h.observacion);
        if (isAppointmentStep && app.profesionalEmail) {
          detailParts.push(`Profesional: ${app.profesionalEmail}`);
        }
        if (h.rolActor) detailParts.push(`Registrado por: ${h.rolActor}`);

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
        titulo: isSelf
          ? `Autopostulación (${serviceLabel})`
          : `Postulación a seguimiento (${serviceLabel})`,
        detalle: detailParts.join(' · ') || `Estado actual: ${statusLabel}.`,
        etiqueta: statusLabel,
        badgeColor: statusBadgeColor(statusUpper),
      });
    }
  }

  // 2. Actividades del seguimiento y asistencia
  for (const act of input.activities) {
    const attLabel = attendanceLabel(act.asistencia);
    const parts = [act.lugar, act.hora ? `Hora: ${act.hora}` : null, `Asistencia: ${attLabel}`].filter(Boolean);
    events.push({
      id: `act-${act.id}`,
      tipo: 'ACTIVIDAD',
      fecha: formatShortDate(act.fecha),
      fechaIso: toSortableIso(act.fecha),
      titulo: act.nombre,
      detalle: parts.join(' · '),
      etiqueta: attLabel,
      badgeColor: attendanceColor(act.asistencia),
    });
  }

  // 3. Cambios de nivel de riesgo y entrada/salida de AC012
  const sortedRiskAsc = [...input.riskHistory].sort((a, b) =>
    toSortableIso(a.fecha).localeCompare(toSortableIso(b.fecha)),
  );
  sortedRiskAsc.forEach((entry, idx) => {
    const prev = idx > 0 ? sortedRiskAsc[idx - 1] : null;
    const label = entry.nivelRiesgoLabel || getSemaphoreStyle(entry.nivelRiesgo).label;
    let titulo = `Registro de riesgo académico: ${label}`;
    const detailParts: string[] = [`Periodo ${entry.periodo}`];

    if (prev) {
      if (!prev.esAc012 && entry.esAc012) {
        titulo = 'Ingreso al módulo AC012';
      } else if (prev.esAc012 && !entry.esAc012) {
        titulo = `Salida del módulo AC012 (Nivel actual: ${label})`;
      } else if (prev.nivelRiesgo !== entry.nivelRiesgo) {
        const prevLabel = prev.nivelRiesgoLabel || getSemaphoreStyle(prev.nivelRiesgo).label;
        titulo = `Cambio de riesgo académico: ${prevLabel} → ${label}`;
      }
    } else if (entry.esAc012) {
      titulo = 'Ingreso al módulo AC012';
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

  // 4. Entradas de bitácora
  for (const entry of input.binnacle) {
    events.push({
      id: `bit-${entry.id}`,
      tipo: 'BITACORA',
      fecha: formatShortDate(entry.fechaIso || entry.fecha),
      fechaIso: toSortableIso(entry.fechaIso || entry.fecha),
      titulo: `Registro en bitácora (${entry.rol})`,
      detalle: entry.descripcion,
      etiqueta: entry.rol,
      badgeColor: 'blue',
    });
  }

  // 5. Beneficios asignados o terminados
  for (const ben of input.benefits) {
    if (ben.categoria === 'ACTUAL' && ben.fechaInicio) {
      events.push({
        id: `ben-start-${ben.id}`,
        tipo: 'BENEFICIO',
        fecha: formatShortDate(ben.fechaInicio),
        fechaIso: toSortableIso(ben.fechaInicio),
        titulo: `Beneficio asignado: ${ben.nombre}`,
        detalle: `Previene riesgo ${ben.riesgoMitigado}${ben.fechaFin ? ` · Vigente hasta ${formatShortDate(ben.fechaFin)}` : ''}.`,
        etiqueta: 'Activo',
        badgeColor: 'green',
      });
    } else if (ben.categoria === 'ANTERIOR') {
      const refDate = ben.fechaFin ?? ben.fechaInicio;
      if (refDate) {
        events.push({
          id: `ben-end-${ben.id}`,
          tipo: 'BENEFICIO',
          fecha: formatShortDate(refDate),
          fechaIso: toSortableIso(refDate),
          titulo: `Beneficio finalizado: ${ben.nombre}`,
          detalle: `Prevenía riesgo ${ben.riesgoMitigado}${ben.fechaInicio ? ` · Del ${formatShortDate(ben.fechaInicio)} al ${formatShortDate(ben.fechaFin)}` : ''}.`,
          etiqueta: 'Finalizado',
          badgeColor: 'gray',
        });
      }
    }
  }

  return events.sort((a, b) => b.fechaIso.localeCompare(a.fechaIso));
}
