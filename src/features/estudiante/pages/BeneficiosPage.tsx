import { useQuery } from '@tanstack/react-query';
import { Gift, Calendar, ShieldCheck, CheckCircle2, History, Sparkles, Clock } from 'lucide-react';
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

  const timelineBenefits = [...benefits]
    .filter((b) => b.fechaInicio || b.fechaFin)
    .sort((a, b) => (b.fechaInicio ?? b.fechaFin ?? '').localeCompare(a.fechaInicio ?? a.fechaFin ?? ''));

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-10">
      <RolePageHeader
        title="Mis beneficios de bienestar"
        subtitle="Programas actuales, anteriores y disponibles para prevenir factores de riesgo"
        backTo="/estudiante"
        backLabel="Volver a mi estado"
      />

      <EstudianteNavBar />

      {benefits.length === 0 ? (
        <EmptyState message="No se encontraron beneficios registrados en este momento." />
      ) : (
        <>
          {SECTIONS.map(({ key, title, emptyText, badgeColor, badgeLabel, icon: Icon }) => {
            const items = benefits.filter((b) => b.categoria === key);
            return (
              <section key={key} data-testid={`benefits-section-${key.toLowerCase()}`}>
                <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3 flex items-center gap-2">
                  <Icon size={15} />
                  {title} ({items.length})
                </h2>

                {items.length === 0 ? (
                  <Card className="p-5 border border-gray-100 shadow-sm">
                    <p className="text-sm text-gray-400">{emptyText}</p>
                  </Card>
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
              </section>
            );
          })}

          {timelineBenefits.length > 0 && (
            <section data-testid="benefits-timeline">
              <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3 flex items-center gap-2">
                <Clock size={15} />
                Línea de tiempo de beneficios
              </h2>
              <Card className="p-6 border border-gray-100 shadow-sm">
                <ol className="relative border-l-2 border-gray-200 ml-3 space-y-5">
                  {timelineBenefits.map((item) => {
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
                              Ayuda a prevenir riesgo: <strong className="text-gray-700">{item.riesgoMitigado}</strong>
                            </p>
                          </div>
                          <span className="text-xs text-gray-400">
                            {formatShortDate(item.fechaInicio)} — {formatShortDate(item.fechaFin)}
                          </span>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </Card>
            </section>
          )}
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
