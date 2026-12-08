import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  FileText,
  Gift,
  History,
} from 'lucide-react';
import { Card } from '../../../components/ui/Card';
import { Badge, type BadgeColor } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import type {
  StudentBinnacleItem,
  TimelineEvent,
  TimelineEventType,
} from '../types/estudianteTypes';
import { groupByAcademicPeriod } from '../utils/estudianteUtils';

type HistoricTypeFilter = 'TODOS' | 'POSTULACION' | 'CITA' | 'RIESGO';

const PAGE_SIZE = 10;

const HISTORIC_FILTERS: Array<{ key: HistoricTypeFilter; label: string }> = [
  { key: 'TODOS', label: 'Todos' },
  { key: 'POSTULACION', label: 'Proceso' },
  { key: 'CITA', label: 'Citas' },
  { key: 'RIESGO', label: 'Riesgo' },
];

const TIMELINE_META: Record<
  TimelineEventType,
  { label: string; icon: typeof Calendar; accent: string }
> = {
  POSTULACION: { label: 'Seguimiento', icon: CheckCircle2, accent: 'bg-blue-50 text-blue-600' },
  CITA: { label: 'Cita', icon: Calendar, accent: 'bg-indigo-50 text-indigo-600' },
  ACTIVIDAD: { label: 'Actividad', icon: CalendarDays, accent: 'bg-amber-50 text-amber-600' },
  RIESGO: { label: 'Riesgo', icon: AlertTriangle, accent: 'bg-red-50 text-red-600' },
  BITACORA: { label: 'Bitácora', icon: FileText, accent: 'bg-gray-100 text-gray-600' },
  BENEFICIO: { label: 'Beneficio', icon: Gift, accent: 'bg-green-50 text-green-600' },
};

const ROLE_BADGE_COLOR: Record<string, BadgeColor> = {
  DOCENTE: 'blue',
  PSICOLOGO: 'amber',
  MEDICO: 'green',
  JEFE_DE_PLAN: 'red',
  VICERRECTOR: 'red',
  ESTUDIANTE: 'gray',
};

export interface StudentHistoryAndBinnacleSectionProps {
  timelineItems: TimelineEvent[];
  binnacleItems: StudentBinnacleItem[];
  emptyHistoricMessage?: string;
  emptyBinnacleMessage?: string;
}

export const StudentHistoryAndBinnacleSection = ({
  timelineItems,
  binnacleItems,
  emptyHistoricMessage = 'Aún no hay eventos registrados en el histórico de seguimiento y riesgo.',
  emptyBinnacleMessage = 'No hay registros en la bitácora.',
}: StudentHistoryAndBinnacleSectionProps) => {
  const [historicFilter, setHistoricFilter] = useState<HistoricTypeFilter>('TODOS');
  const [historicVisible, setHistoricVisible] = useState(PAGE_SIZE);
  const [historicPeriodOverrides, setHistoricPeriodOverrides] = useState<Record<string, boolean>>(
    {},
  );

  const [binnacleRoleFilter, setBinnacleRoleFilter] = useState<string>('TODOS');
  const [binnacleVisible, setBinnacleVisible] = useState(PAGE_SIZE);
  const [binnaclePeriodOverrides, setBinnaclePeriodOverrides] = useState<Record<string, boolean>>(
    {},
  );

  const filteredHistoric = useMemo(() => {
    if (historicFilter === 'TODOS') return timelineItems;
    return timelineItems.filter((ev) => ev.tipo === historicFilter);
  }, [timelineItems, historicFilter]);

  const visibleHistoric = filteredHistoric.slice(0, historicVisible);
  const remainingHistoric = Math.max(0, filteredHistoric.length - visibleHistoric.length);
  const groupedHistoric = useMemo(
    () => groupByAcademicPeriod(visibleHistoric, (ev) => ev.fechaIso || ev.fecha),
    [visibleHistoric],
  );

  const binnacleRoles = useMemo(() => {
    const roles = Array.from(new Set(binnacleItems.map((b) => b.rol.toUpperCase()))).sort();
    return ['TODOS', ...roles];
  }, [binnacleItems]);

  const filteredBinnacle = useMemo(() => {
    if (binnacleRoleFilter === 'TODOS') return binnacleItems;
    return binnacleItems.filter((b) => b.rol.toUpperCase() === binnacleRoleFilter);
  }, [binnacleItems, binnacleRoleFilter]);

  const visibleBinnacle = filteredBinnacle.slice(0, binnacleVisible);
  const remainingBinnacle = Math.max(0, filteredBinnacle.length - visibleBinnacle.length);
  const groupedBinnacle = useMemo(
    () => groupByAcademicPeriod(visibleBinnacle, (b) => b.fechaIso || b.fecha),
    [visibleBinnacle],
  );

  const isHistoricPeriodOpen = (periodo: string, index: number) =>
    periodo in historicPeriodOverrides ? historicPeriodOverrides[periodo] : index === 0;

  const toggleHistoricPeriod = (periodo: string, index: number) => {
    setHistoricPeriodOverrides((prev) => ({
      ...prev,
      [periodo]: !isHistoricPeriodOpen(periodo, index),
    }));
  };

  const isBinnaclePeriodOpen = (periodo: string, index: number) =>
    periodo in binnaclePeriodOverrides ? binnaclePeriodOverrides[periodo] : index === 0;

  const toggleBinnaclePeriod = (periodo: string, index: number) => {
    setBinnaclePeriodOverrides((prev) => ({
      ...prev,
      [periodo]: !isBinnaclePeriodOpen(periodo, index),
    }));
  };

  return (
    <div className="space-y-8">
      {/* Histórico */}
      <section data-testid="student-timeline" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide flex items-center gap-2">
            <History size={15} />
            Histórico ({filteredHistoric.length})
          </h2>

          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label="Filtrar histórico por tipo"
          >
            {HISTORIC_FILTERS.map((f) => {
              const active = historicFilter === f.key;
              return (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => {
                    setHistoricFilter(f.key);
                    setHistoricVisible(PAGE_SIZE);
                  }}
                  aria-pressed={active}
                  data-testid={`historic-filter-${f.key.toLowerCase()}`}
                  className={`px-3 py-1 rounded-xl text-xs font-semibold border transition-colors ${
                    active
                      ? 'bg-red-50 text-red-700 border-red-200'
                      : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>
        </div>

        {groupedHistoric.length === 0 ? (
          <Card className="p-6 border border-gray-100 shadow-sm">
            <p className="text-sm text-gray-400">
              {timelineItems.length === 0
                ? emptyHistoricMessage
                : 'No hay eventos en el histórico para el filtro seleccionado.'}
            </p>
          </Card>
        ) : (
          <div className="space-y-3">
            {groupedHistoric.map(({ periodo, items }, idx) => {
              const open = isHistoricPeriodOpen(periodo, idx);
              return (
                <div
                  key={periodo}
                  data-testid={`historic-period-${periodo}`}
                  className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => toggleHistoricPeriod(periodo, idx)}
                    aria-expanded={open}
                    data-testid={`historic-period-toggle-${periodo}`}
                    className="w-full flex items-center justify-between gap-3 px-5 py-3.5 text-left hover:bg-gray-50 transition-colors"
                  >
                    <span className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                      <span>Periodo {periodo}</span>
                      <Badge color="gray">{items.length}</Badge>
                    </span>
                    {open ? (
                      <ChevronDown size={15} className="text-gray-400 shrink-0" />
                    ) : (
                      <ChevronRight size={15} className="text-gray-400 shrink-0" />
                    )}
                  </button>

                  {open && (
                    <div className="px-5 sm:px-6 pb-5 pt-3 border-t border-gray-100">
                      <ol className="relative border-l-2 border-gray-200 ml-3 space-y-5">
                        {items.map((event) => (
                          <TimelineRow key={event.id} event={event} />
                        ))}
                      </ol>
                    </div>
                  )}
                </div>
              );
            })}

            {remainingHistoric > 0 && (
              <div className="flex justify-center pt-1">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  data-testid="historic-load-more"
                  onClick={() => setHistoricVisible((prev) => prev + PAGE_SIZE)}
                >
                  Ver más ({remainingHistoric} restantes)
                </Button>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Bitácora completa */}
      <section data-testid="student-full-binnacle" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide flex items-center gap-2">
            <FileText size={15} />
            Bitácora completa ({filteredBinnacle.length})
          </h2>

          {binnacleRoles.length > 2 && (
            <div
              className="flex flex-wrap items-center gap-1.5"
              role="group"
              aria-label="Filtrar bitácora por rol"
            >
              {binnacleRoles.map((role) => {
                const active = binnacleRoleFilter === role;
                return (
                  <button
                    key={role}
                    type="button"
                    onClick={() => {
                      setBinnacleRoleFilter(role);
                      setBinnacleVisible(PAGE_SIZE);
                    }}
                    aria-pressed={active}
                    data-testid={`binnacle-filter-${role.toLowerCase()}`}
                    className={`px-3 py-1 rounded-xl text-xs font-semibold border transition-colors ${
                      active
                        ? 'bg-red-50 text-red-700 border-red-200'
                        : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    {role === 'TODOS' ? 'Todos' : role}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {groupedBinnacle.length === 0 ? (
          <Card className="p-6 border border-gray-100 shadow-sm">
            <p className="text-sm text-gray-400">
              {binnacleItems.length === 0
                ? emptyBinnacleMessage
                : 'No hay registros en la bitácora para el filtro seleccionado.'}
            </p>
          </Card>
        ) : (
          <div className="space-y-3">
            {groupedBinnacle.map(({ periodo, items }, idx) => {
              const open = isBinnaclePeriodOpen(periodo, idx);
              return (
                <div
                  key={periodo}
                  data-testid={`binnacle-period-${periodo}`}
                  className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => toggleBinnaclePeriod(periodo, idx)}
                    aria-expanded={open}
                    data-testid={`binnacle-period-toggle-${periodo}`}
                    className="w-full flex items-center justify-between gap-3 px-5 py-3.5 text-left hover:bg-gray-50 transition-colors"
                  >
                    <span className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                      <span>Periodo {periodo}</span>
                      <Badge color="gray">{items.length}</Badge>
                    </span>
                    {open ? (
                      <ChevronDown size={15} className="text-gray-400 shrink-0" />
                    ) : (
                      <ChevronRight size={15} className="text-gray-400 shrink-0" />
                    )}
                  </button>

                  {open && (
                    <div className="p-4 sm:p-5 pt-3 border-t border-gray-100 space-y-3">
                      {items.map((entry) => (
                        <div
                          key={entry.id}
                          data-testid="binnacle-entry"
                          className="rounded-xl border border-gray-100 bg-gray-50 p-4"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 mb-2 border-b border-gray-200/70">
                            <Badge color={ROLE_BADGE_COLOR[entry.rol] ?? 'gray'}>
                              {entry.rol}
                            </Badge>
                            <div className="flex items-center gap-3 text-xs text-gray-400">
                              <span className="inline-flex items-center gap-1">
                                <Calendar size={12} />
                                {entry.fecha}
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <Clock size={12} />
                                {entry.hora}
                              </span>
                            </div>
                          </div>
                          <p className="text-sm text-gray-700 leading-relaxed break-words">
                            {entry.descripcion}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            {remainingBinnacle > 0 && (
              <div className="flex justify-center pt-1">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  data-testid="binnacle-load-more"
                  onClick={() => setBinnacleVisible((prev) => prev + PAGE_SIZE)}
                >
                  Ver más ({remainingBinnacle} restantes)
                </Button>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
};

const TimelineRow = ({ event }: { event: TimelineEvent }) => {
  const meta = TIMELINE_META[event.tipo];
  const Icon = meta.icon;

  return (
    <li className="pl-6 relative" data-testid="timeline-event" data-event-type={event.tipo}>
      <span
        className={`absolute -left-[13px] top-1 w-6 h-6 rounded-full flex items-center justify-center ring-4 ring-white ${meta.accent}`}
      >
        <Icon size={12} />
      </span>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 space-y-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-semibold text-gray-800">{event.titulo}</p>
            {event.etiqueta && (
              <Badge color={event.badgeColor ?? 'gray'}>{event.etiqueta}</Badge>
            )}
          </div>
          <p className="text-xs text-gray-600 leading-relaxed break-words">{event.detalle}</p>
        </div>
        <span className="text-xs text-gray-400 shrink-0">{event.fecha}</span>
      </div>
    </li>
  );
};

export default StudentHistoryAndBinnacleSection;
