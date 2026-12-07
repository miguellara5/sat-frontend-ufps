import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Gift,
  Calendar,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  Clock,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';
import { RolePageHeader } from '../../../components/layout/RolePageHeader';
import { Card } from '../../../components/ui/Card';
import { Badge, type BadgeColor } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { LoadingState } from '../../../components/feedback/LoadingState';
import { ErrorState } from '../../../components/feedback/ErrorState';
import { EmptyState } from '../../../components/feedback/EmptyState';
import { estudiantePortalService } from '../services/estudiantePortalService';
import type { BenefitCategory, StudentBenefit } from '../types/estudianteTypes';
import {
  extractApiErrorMessage,
  formatShortDate,
  groupByAcademicPeriod,
} from '../utils/estudianteUtils';
import { EstudianteNavBar } from '../components/EstudianteNavBar';

type HistoricStatusFilter = 'TODOS' | BenefitCategory;

const PAGE_SIZE = 10;

const CATEGORY_META: Record<BenefitCategory, { label: string; color: BadgeColor }> = {
  ACTUAL: { label: 'Activo', color: 'green' },
  ANTERIOR: { label: 'Finalizado', color: 'gray' },
  DISPONIBLE: { label: 'Disponible', color: 'blue' },
};

const HISTORIC_FILTERS: Array<{ key: HistoricStatusFilter; label: string }> = [
  { key: 'TODOS', label: 'Todos' },
  { key: 'ACTUAL', label: 'Activos' },
  { key: 'ANTERIOR', label: 'Finalizados' },
  { key: 'DISPONIBLE', label: 'Disponibles' },
];

export const BeneficiosPage = () => {
  const [disponiblesOpen, setDisponiblesOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<HistoricStatusFilter>('TODOS');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [periodOverrides, setPeriodOverrides] = useState<Record<string, boolean>>({});

  const {
    data: result,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['estudiante', 'benefits'],
    queryFn: () => estudiantePortalService.getBenefits(),
    retry: false,
  });

  const benefits = useMemo(() => result?.data ?? [], [result?.data]);

  const actualBenefits = useMemo(
    () => benefits.filter((b) => b.categoria === 'ACTUAL'),
    [benefits],
  );
  const availableBenefits = useMemo(
    () => benefits.filter((b) => b.categoria === 'DISPONIBLE'),
    [benefits],
  );

  const historicFiltered = useMemo(() => {
    const withDates = benefits.filter((b) => b.fechaInicio || b.fechaFin);
    const filtered =
      statusFilter === 'TODOS'
        ? withDates
        : withDates.filter((b) => b.categoria === statusFilter);
    return [...filtered].sort((a, b) =>
      (b.fechaInicio ?? b.fechaFin ?? '').localeCompare(a.fechaInicio ?? a.fechaFin ?? ''),
    );
  }, [benefits, statusFilter]);

  const visibleHistoric = historicFiltered.slice(0, visibleCount);
  const remainingHistoric = Math.max(0, historicFiltered.length - visibleHistoric.length);
  const groupedHistoric = useMemo(
    () => groupByAcademicPeriod(visibleHistoric, (b) => b.fechaInicio ?? b.fechaFin),
    [visibleHistoric],
  );

  const isPeriodOpen = (periodo: string, index: number) => {
    if (periodo in periodOverrides) return periodOverrides[periodo];
    return index === 0;
  };

  const togglePeriod = (periodo: string, index: number) => {
    setPeriodOverrides((prev) => ({
      ...prev,
      [periodo]: !isPeriodOpen(periodo, index),
    }));
  };

  const handleFilterChange = (nextFilter: HistoricStatusFilter) => {
    setStatusFilter(nextFilter);
    setVisibleCount(PAGE_SIZE);
  };

  if (isLoading) {
    return (
      <div className="space-y-6 max-w-5xl mx-auto pb-10">
        <RolePageHeader
          title="Mis beneficios de bienestar"
          subtitle="Consulta tus apoyos activos, convocatorias disponibles e histórico"
          backTo="/estudiante"
          backLabel="Volver a mi estado"
        />
        <EstudianteNavBar />
        <LoadingState message="Cargando beneficios estudiantiles..." />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="space-y-6 max-w-5xl mx-auto pb-10">
        <RolePageHeader
          title="Mis beneficios de bienestar"
          subtitle="Consulta tus apoyos activos, convocatorias disponibles e histórico"
          backTo="/estudiante"
          backLabel="Volver a mi estado"
        />
        <EstudianteNavBar />
        <ErrorState
          message={extractApiErrorMessage(error, 'No se pudieron cargar los beneficios.')}
          onRetry={() => void refetch()}
        />
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-10">
      <RolePageHeader
        title="Mis beneficios de bienestar"
        subtitle="Programas actuales, convocatorias disponibles e histórico por periodo académico"
        backTo="/estudiante"
        backLabel="Volver a mi estado"
      />

      <EstudianteNavBar />

      {benefits.length === 0 ? (
        <EmptyState message="No se encontraron beneficios registrados en este momento." />
      ) : (
        <>
          {/* ── Beneficios actuales (tarjetas) ── */}
          <section data-testid="benefits-section-actual" className="space-y-3">
            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide flex items-center gap-2">
              <CheckCircle2 size={15} className="text-green-600" />
              <span>Beneficios actuales</span>
              <Badge color="green">{actualBenefits.length}</Badge>
            </h2>

            {actualBenefits.length === 0 ? (
              <Card className="p-5 border border-gray-100 shadow-sm">
                <p className="text-sm text-gray-400">No tienes beneficios activos en este periodo.</p>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {actualBenefits.map((item) => (
                  <BenefitCard
                    key={item.id}
                    benefit={item}
                    badgeColor="green"
                    badgeLabel="Activo"
                  />
                ))}
              </div>
            )}
          </section>

          {/* ── Beneficios disponibles (acordeón cerrado por defecto) ── */}
          <section
            data-testid="benefits-section-disponible"
            className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden"
          >
            <button
              type="button"
              onClick={() => setDisponiblesOpen((prev) => !prev)}
              aria-expanded={disponiblesOpen}
              data-testid="benefits-accordion-disponible"
              className="w-full flex items-center justify-between gap-3 px-5 py-4 text-left hover:bg-gray-50 transition-colors"
            >
              <span className="flex items-center gap-2.5 text-sm font-semibold text-gray-700">
                <Sparkles size={16} className="text-red-600 shrink-0" />
                <span>Beneficios disponibles</span>
                <Badge color="blue">{availableBenefits.length}</Badge>
              </span>
              {disponiblesOpen ? (
                <ChevronDown size={16} className="text-gray-400 shrink-0" />
              ) : (
                <ChevronRight size={16} className="text-gray-400 shrink-0" />
              )}
            </button>

            {disponiblesOpen && (
              <div className="px-5 pb-5 pt-2 border-t border-gray-100">
                {availableBenefits.length === 0 ? (
                  <p className="text-sm text-gray-400 py-2">
                    No hay convocatorias de beneficios disponibles en este momento.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {availableBenefits.map((item) => (
                      <BenefitCard
                        key={item.id}
                        benefit={item}
                        badgeColor="blue"
                        badgeLabel="Disponible"
                      />
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>

          {/* ── Histórico vertical agrupado por periodo, con filtro por estado y Ver más ── */}
          <section data-testid="benefits-timeline" className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide flex items-center gap-2">
                <Clock size={15} />
                <span>Histórico</span>
                <Badge color="gray">{historicFiltered.length}</Badge>
              </h2>

              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filtrar histórico de beneficios por estado">
                {HISTORIC_FILTERS.map((f) => {
                  const active = statusFilter === f.key;
                  return (
                    <button
                      key={f.key}
                      type="button"
                      onClick={() => handleFilterChange(f.key)}
                      aria-pressed={active}
                      data-testid={`benefits-filter-${f.key.toLowerCase()}`}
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
                  No hay registros en el histórico para el filtro seleccionado.
                </p>
              </Card>
            ) : (
              <div className="space-y-3">
                {groupedHistoric.map(({ periodo, items }, idx) => {
                  const open = isPeriodOpen(periodo, idx);
                  return (
                    <div
                      key={periodo}
                      data-testid={`benefits-period-${periodo}`}
                      className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => togglePeriod(periodo, idx)}
                        aria-expanded={open}
                        data-testid={`benefits-period-toggle-${periodo}`}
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
                        <div className="px-6 pb-5 pt-3 border-t border-gray-100">
                          <ol className="relative border-l-2 border-gray-200 ml-3 space-y-5">
                            {items.map((item) => {
                              const meta = CATEGORY_META[item.categoria];
                              return (
                                <li
                                  key={`tl-${item.id}`}
                                  data-testid="benefits-historic-item"
                                  className="pl-6 relative"
                                >
                                  <span className="absolute -left-[9px] top-1.5 w-4 h-4 rounded-full bg-red-100 border-2 border-red-600" />
                                  <div className="flex flex-wrap items-start justify-between gap-2">
                                    <div className="space-y-0.5">
                                      <div className="flex flex-wrap items-center gap-2">
                                        <p className="text-sm font-semibold text-gray-800">
                                          {item.nombre}
                                        </p>
                                        <Badge color={meta.color}>{meta.label}</Badge>
                                      </div>
                                      <p className="text-xs text-gray-500">
                                        Ayuda a prevenir riesgo:{' '}
                                        <strong className="text-gray-700">
                                          {item.riesgoMitigado}
                                        </strong>
                                      </p>
                                    </div>
                                    <span className="text-xs text-gray-500">
                                      Desde {formatShortDate(item.fechaInicio)} · Hasta{' '}
                                      {formatShortDate(item.fechaFin)}
                                    </span>
                                  </div>
                                </li>
                              );
                            })}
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
                      data-testid="benefits-load-more"
                      onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                    >
                      Ver más ({remainingHistoric} restantes)
                    </Button>
                  </div>
                )}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
};

const BenefitCard = ({
  benefit,
  badgeColor,
  badgeLabel,
}: {
  benefit: StudentBenefit;
  badgeColor: BadgeColor;
  badgeLabel: string;
}) => (
  <Card className="p-5 border border-gray-100 shadow-sm space-y-3">
    <div className="flex items-start justify-between gap-3">
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="p-2 rounded-xl bg-red-50 text-red-600 shrink-0">
          <Gift size={18} />
        </div>
        <h3 className="text-sm font-bold text-gray-800">{benefit.nombre}</h3>
      </div>
      <Badge color={badgeColor}>{badgeLabel}</Badge>
    </div>

    <p className="text-sm text-gray-600 leading-relaxed">{benefit.descripcion}</p>

    <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-gray-100 text-xs text-gray-500">
      <span className="inline-flex items-center gap-1.5">
        <ShieldCheck size={13} className="text-green-600 shrink-0" />
        Previene riesgo: <strong className="text-gray-700">{benefit.riesgoMitigado}</strong>
      </span>
      {(benefit.fechaInicio || benefit.fechaFin) && (
        <span className="inline-flex items-center gap-1 text-gray-400">
          <Calendar size={12} />
          {benefit.fechaInicio ?? '—'} a {benefit.fechaFin ?? '—'}
        </span>
      )}
    </div>
  </Card>
);

export default BeneficiosPage;
