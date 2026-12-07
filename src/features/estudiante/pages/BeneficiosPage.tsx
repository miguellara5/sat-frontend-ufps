import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Gift,
  Calendar,
  ShieldCheck,
  CheckCircle2,
  History,
  Sparkles,
  Clock,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';
import { RolePageHeader } from '../../../components/layout/RolePageHeader';
import { Card } from '../../../components/ui/Card';
import { Badge, type BadgeColor } from '../../../components/ui/Badge';
import { LoadingState } from '../../../components/feedback/LoadingState';
import { ErrorState } from '../../../components/feedback/ErrorState';
import { EmptyState } from '../../../components/feedback/EmptyState';
import { estudiantePortalService } from '../services/estudiantePortalService';
import type { BenefitCategory, StudentBenefit } from '../types/estudianteTypes';
import { extractApiErrorMessage, formatShortDate } from '../utils/estudianteUtils';
import { EstudianteNavBar } from '../components/EstudianteNavBar';

type AccordionSectionKey = BenefitCategory | 'HISTORICO';

const SECTIONS: Array<{
  key: BenefitCategory;
  title: string;
  emptyText: string;
  badgeColor: BadgeColor;
  badgeLabel: string;
  icon: typeof CheckCircle2;
}> = [
  {
    key: 'ACTUAL',
    title: 'Beneficios actuales',
    emptyText: 'No tienes beneficios activos en este periodo.',
    badgeColor: 'green',
    badgeLabel: 'Activo',
    icon: CheckCircle2,
  },
  {
    key: 'ANTERIOR',
    title: 'Beneficios anteriores',
    emptyText: 'No se registran beneficios de periodos anteriores.',
    badgeColor: 'gray',
    badgeLabel: 'Finalizado',
    icon: History,
  },
  {
    key: 'DISPONIBLE',
    title: 'Beneficios disponibles',
    emptyText: 'No hay convocatorias de beneficios disponibles en este momento.',
    badgeColor: 'blue',
    badgeLabel: 'Disponible',
    icon: Sparkles,
  },
];

const CATEGORY_META: Record<BenefitCategory, { label: string; color: BadgeColor }> = {
  ACTUAL: { label: 'Activo', color: 'green' },
  ANTERIOR: { label: 'Finalizado', color: 'gray' },
  DISPONIBLE: { label: 'Disponible', color: 'blue' },
};

export const BeneficiosPage = () => {
  const [openSections, setOpenSections] = useState<Record<AccordionSectionKey, boolean>>({
    ACTUAL: true,
    ANTERIOR: false,
    DISPONIBLE: false,
    HISTORICO: false,
  });

  const toggleSection = (key: AccordionSectionKey) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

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

  const benefits = result?.data ?? [];

  if (isLoading) {
    return (
      <div className="space-y-6 max-w-5xl mx-auto pb-10">
        <RolePageHeader
          title="Mis beneficios de bienestar"
          subtitle="Consulta tus apoyos activos, históricos y programas disponibles"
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
          subtitle="Consulta tus apoyos activos, históricos y programas disponibles"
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

  const historicBenefits = [...benefits]
    .filter((b) => b.fechaInicio || b.fechaFin)
    .sort((a, b) =>
      (b.fechaInicio ?? b.fechaFin ?? '').localeCompare(a.fechaInicio ?? a.fechaFin ?? ''),
    );

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-10">
      <RolePageHeader
        title="Mis beneficios de bienestar"
        subtitle="Programas actuales, anteriores, disponibles e histórico de beneficios"
        backTo="/estudiante"
        backLabel="Volver a mi estado"
      />

      <EstudianteNavBar />

      {benefits.length === 0 ? (
        <EmptyState message="No se encontraron beneficios registrados en este momento." />
      ) : (
        <div className="space-y-4">
          {SECTIONS.map(({ key, title, emptyText, badgeColor, badgeLabel, icon: Icon }) => {
            const items = benefits.filter((b) => b.categoria === key);
            const isOpen = openSections[key];
            return (
              <section
                key={key}
                data-testid={`benefits-section-${key.toLowerCase()}`}
                className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => toggleSection(key)}
                  aria-expanded={isOpen}
                  data-testid={`benefits-accordion-${key.toLowerCase()}`}
                  className="w-full flex items-center justify-between gap-3 px-5 py-4 text-left hover:bg-gray-50 transition-colors"
                >
                  <span className="flex items-center gap-2.5 text-sm font-semibold text-gray-700">
                    <Icon size={16} className="text-red-600 shrink-0" />
                    <span>{title}</span>
                    <Badge color={badgeColor}>{items.length}</Badge>
                  </span>
                  {isOpen ? (
                    <ChevronDown size={16} className="text-gray-400 shrink-0" />
                  ) : (
                    <ChevronRight size={16} className="text-gray-400 shrink-0" />
                  )}
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 pt-2 border-t border-gray-100">
                    {items.length === 0 ? (
                      <p className="text-sm text-gray-400 py-2">{emptyText}</p>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {items.map((item) => (
                          <BenefitCard
                            key={item.id}
                            benefit={item}
                            badgeColor={badgeColor}
                            badgeLabel={badgeLabel}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </section>
            );
          })}

          <section
            data-testid="benefits-timeline"
            className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden"
          >
            <button
              type="button"
              onClick={() => toggleSection('HISTORICO')}
              aria-expanded={openSections.HISTORICO}
              data-testid="benefits-accordion-historico"
              className="w-full flex items-center justify-between gap-3 px-5 py-4 text-left hover:bg-gray-50 transition-colors"
            >
              <span className="flex items-center gap-2.5 text-sm font-semibold text-gray-700">
                <Clock size={16} className="text-red-600 shrink-0" />
                <span>Histórico</span>
                <Badge color="gray">{historicBenefits.length}</Badge>
              </span>
              {openSections.HISTORICO ? (
                <ChevronDown size={16} className="text-gray-400 shrink-0" />
              ) : (
                <ChevronRight size={16} className="text-gray-400 shrink-0" />
              )}
            </button>

            {openSections.HISTORICO && (
              <div className="px-6 pb-6 pt-3 border-t border-gray-100">
                {historicBenefits.length === 0 ? (
                  <p className="text-sm text-gray-400 py-2">
                    Aún no hay registros históricos de beneficios con fechas asignadas.
                  </p>
                ) : (
                  <ol className="relative border-l-2 border-gray-200 ml-3 space-y-5">
                    {historicBenefits.map((item) => {
                      const meta = CATEGORY_META[item.categoria];
                      return (
                        <li key={`tl-${item.id}`} className="pl-6 relative">
                          <span className="absolute -left-[9px] top-1.5 w-4 h-4 rounded-full bg-red-100 border-2 border-red-600" />
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div className="space-y-0.5">
                              <div className="flex flex-wrap items-center gap-2">
                                <p className="text-sm font-semibold text-gray-800">{item.nombre}</p>
                                <Badge color={meta.color}>{meta.label}</Badge>
                              </div>
                              <p className="text-xs text-gray-500">
                                Ayuda a prevenir riesgo:{' '}
                                <strong className="text-gray-700">{item.riesgoMitigado}</strong>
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
                )}
              </div>
            )}
          </section>
        </div>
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
