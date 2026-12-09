import {
  Clock,
  CheckCircle2,
  XCircle,
  CalendarCheck,
} from 'lucide-react';
import type { ElementType } from 'react';
import type { PostulacionBackend } from '../../materias/services/postulacionService';

export type FiltroOrigenPostulacion = '' | 'SISTEMA_AC012' | 'MANUAL';

export type VicerrectorEstadoKey =
  | ''
  | 'PENDIENTE_REVISION'
  | 'NOTIFICADO_PARA_CITA'
  | 'ATENDIDO'
  | 'RECHAZADO';

export type JefeEstadoKey =
  | ''
  | 'SIN_ATENDER'
  | 'EN_REVISION'
  | 'NOTIFICADO_PARA_CITA'
  | 'ATENDIDO'
  | 'RECHAZADO';

export interface EstadoVisualInfo<TBucket extends string> {
  bucket: TBucket;
  label: string;
  color: string;
  Icon: ElementType;
}

export function esPostulacionAutomaticaAc012(p: PostulacionBackend): boolean {
  return (
    p.origin === 'SISTEMA_AC012' ||
    (p.applicantRole === 'SISTEMA' && p.applicantCode === 'SISTEMA_AC012')
  );
}

export function filtrarPostulacionesPorOrigen(
  postulaciones: PostulacionBackend[],
  filtroOrigen: FiltroOrigenPostulacion,
): PostulacionBackend[] {
  if (filtroOrigen === 'SISTEMA_AC012') {
    return postulaciones.filter(esPostulacionAutomaticaAc012);
  }
  if (filtroOrigen === 'MANUAL') {
    return postulaciones.filter((p) => !esPostulacionAutomaticaAc012(p));
  }
  return postulaciones;
}

/**
 * Mapeo único estado -> categoría/etiqueta para tabla, filtro y contadores en Vicerrector.
 * Tanto SIN_ATENDER (incluidas las automáticas AC012) como EN_REVISION pertenecen a "Pendiente revisión".
 */
export function mapVicerrectorEstado(
  status?: string | null,
): EstadoVisualInfo<Exclude<VicerrectorEstadoKey, ''>> {
  const normalized = (status ?? '').toUpperCase();
  switch (normalized) {
    case 'NOTIFICADO_PARA_CITA':
    case 'APPOINTMENT_SCHEDULED':
      return {
        bucket: 'NOTIFICADO_PARA_CITA',
        label: 'Cita agendada',
        color: 'bg-green-100 text-green-700',
        Icon: CalendarCheck,
      };
    case 'ATENDIDO':
    case 'ATTENDED':
      return {
        bucket: 'ATENDIDO',
        label: 'Atendido',
        color: 'bg-blue-100 text-blue-700',
        Icon: CheckCircle2,
      };
    case 'RECHAZADO':
    case 'REJECTED':
      return {
        bucket: 'RECHAZADO',
        label: 'Rechazado',
        color: 'bg-red-100 text-red-700',
        Icon: XCircle,
      };
    case 'EN_REVISION':
    case 'IN_REVIEW':
      return {
        bucket: 'PENDIENTE_REVISION',
        label: 'Pendiente revisión',
        color: 'bg-amber-100 text-amber-700',
        Icon: Clock,
      };
    case 'SIN_ATENDER':
    case 'PENDING':
    default:
      return {
        bucket: 'PENDIENTE_REVISION',
        label: 'Pendiente revisión',
        color: 'bg-gray-100 text-gray-600',
        Icon: Clock,
      };
  }
}

export const VICERRECTOR_FILTROS_ESTADO: Array<{ key: VicerrectorEstadoKey; label: string }> = [
  { key: '',                     label: 'Todos' },
  { key: 'PENDIENTE_REVISION',   label: 'Pendiente revisión' },
  { key: 'NOTIFICADO_PARA_CITA', label: 'Cita agendada' },
  { key: 'ATENDIDO',             label: 'Atendido' },
  { key: 'RECHAZADO',            label: 'Rechazado' },
];

export function getVicerrectorFiltroLabel(key: VicerrectorEstadoKey): string {
  return VICERRECTOR_FILTROS_ESTADO.find((f) => f.key === key)?.label ?? key;
}

/**
 * Mapeo único estado -> categoría/etiqueta para tabla, filtro y contadores en Jefe de Plan.
 */
export function mapJefeEstado(
  status?: string | null,
): EstadoVisualInfo<Exclude<JefeEstadoKey, ''>> {
  const normalized = (status ?? '').toUpperCase();
  switch (normalized) {
    case 'EN_REVISION':
    case 'IN_REVIEW':
      return {
        bucket: 'EN_REVISION',
        label: 'Enviado a Vicerrectoría',
        color: 'bg-blue-100 text-blue-700',
        Icon: CalendarCheck,
      };
    case 'NOTIFICADO_PARA_CITA':
    case 'APPOINTMENT_SCHEDULED':
      return {
        bucket: 'NOTIFICADO_PARA_CITA',
        label: 'Cita agendada',
        color: 'bg-green-100 text-green-700',
        Icon: CalendarCheck,
      };
    case 'ATENDIDO':
    case 'ATTENDED':
      return {
        bucket: 'ATENDIDO',
        label: 'Atendido',
        color: 'bg-teal-100 text-teal-700',
        Icon: CheckCircle2,
      };
    case 'RECHAZADO':
    case 'REJECTED':
      return {
        bucket: 'RECHAZADO',
        label: 'Rechazado',
        color: 'bg-red-100 text-red-700',
        Icon: XCircle,
      };
    case 'SIN_ATENDER':
    case 'PENDING':
    default:
      return {
        bucket: 'SIN_ATENDER',
        label: 'Pendiente revisión',
        color: 'bg-amber-100 text-amber-700',
        Icon: Clock,
      };
  }
}

export const JEFE_FILTROS_ESTADO: Array<{ key: JefeEstadoKey; label: string }> = [
  { key: '',                     label: 'Todos' },
  { key: 'SIN_ATENDER',          label: 'Pendiente revisión' },
  { key: 'EN_REVISION',          label: 'Enviado a Vicerrectoría' },
  { key: 'NOTIFICADO_PARA_CITA', label: 'Cita agendada' },
  { key: 'ATENDIDO',             label: 'Atendido' },
  { key: 'RECHAZADO',            label: 'Rechazado' },
];

export function getJefeFiltroLabel(key: JefeEstadoKey): string {
  return JEFE_FILTROS_ESTADO.find((f) => f.key === key)?.label ?? key;
}
