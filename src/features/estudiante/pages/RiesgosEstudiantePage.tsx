import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  BookOpen,
  User,
  Wallet,
  Building2,
  ShieldCheck,
  Gift,
  ChevronRight,
  Info,
  ListChecks,
} from 'lucide-react';
import { RolePageHeader } from '../../../components/layout/RolePageHeader';
import { Card } from '../../../components/ui/Card';
import { LoadingState } from '../../../components/feedback/LoadingState';
import { ErrorState } from '../../../components/feedback/ErrorState';
import { EmptyState } from '../../../components/feedback/EmptyState';
import { useAuthStore } from '../../../store/authStore';
import { estudiantePortalService } from '../services/estudiantePortalService';
import type { RiskFactorId, RiskFactorItem } from '../types/estudianteTypes';
import {
  SEMAPHORE_STYLES,
  extractApiErrorMessage,
  getSemaphoreStyle,
} from '../utils/estudianteUtils';
import { EstudianteNavBar } from '../components/EstudianteNavBar';

const FACTOR_ICONS: Record<RiskFactorId, typeof BookOpen> = {
  academico: BookOpen,
  individual: User,
  socioeconomico: Wallet,
  institucional: Building2,
};

export const RiesgosEstudiantePage = () => {
  const user = useAuthStore((s) => s.user);
  const codigo = user?.username ?? '';
  const [selectedId, setSelectedId] = useState<RiskFactorId>('academico');

  const {
    data: result,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['estudiante', 'risks', codigo],
    queryFn: () => estudiantePortalService.getRiskFactors(codigo),
    enabled: Boolean(codigo),
    retry: false,
  });

  const factors = result?.data ?? [];

  if (!codigo) {
    return (
      <div className="space-y-6 max-w-5xl mx-auto pb-10">
        <RolePageHeader
          title="Mis riesgos de deserción"
          subtitle="Consulta los cuatro factores de análisis y sus recomendaciones de acompañamiento"
          backTo="/estudiante"
          backLabel="Volver a mi estado"
        />
        <EstudianteNavBar />
        <EmptyState message="No se encontró un código de estudiante en la sesión actual." />
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-6 max-w-5xl mx-auto pb-10">
        <RolePageHeader
          title="Mis riesgos de deserción"
          subtitle={`Código: ${codigo} · Análisis por factor de permanencia`}
          backTo="/estudiante"
          backLabel="Volver a mi estado"
        />
        <EstudianteNavBar />
        <LoadingState message="Cargando factores de riesgo..." />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="space-y-6 max-w-5xl mx-auto pb-10">
        <RolePageHeader
          title="Mis riesgos de deserción"
          subtitle={`Código: ${codigo} · Análisis por factor de permanencia`}
          backTo="/estudiante"
          backLabel="Volver a mi estado"
        />
        <EstudianteNavBar />
        <ErrorState
          message={extractApiErrorMessage(error, 'No se pudo cargar la evaluación de riesgos.')}
          onRetry={() => void refetch()}
        />
      </div>
    );
  }

  const activeFactor: RiskFactorItem | undefined =
    factors.find((f) => f.id === selectedId) ?? factors[0];

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-10">
      <RolePageHeader
        title="Mis riesgos de deserción"
        subtitle={`Código: ${codigo} · Factores académico, individual, socioeconómico e institucional`}
        backTo="/estudiante"
        backLabel="Volver a mi estado"
      />

      <EstudianteNavBar />

      {factors.length === 0 ? (
        <EmptyState message="No hay factores de riesgo registrados para tu perfil." />
      ) : (
        <>
          {/* ── Tarjetas de los 4 factores ── */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {factors.map((factor) => {
              const Icon = FACTOR_ICONS[factor.id] ?? BookOpen;
              const sem = getSemaphoreStyle(factor.nivel);
              const isSelected = activeFactor?.id === factor.id;
              return (
                <button
                  key={factor.id}
                  type="button"
                  onClick={() => setSelectedId(factor.id)}
                  aria-pressed={isSelected}
                  data-testid={`factor-card-${factor.id}`}
                  data-risk-level={factor.nivel}
                  className={`text-left rounded-2xl border p-5 transition-all bg-white shadow-sm hover:shadow-md ${
                    isSelected ? 'ring-2 ring-red-500 border-red-200' : 'border-gray-100'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className={`p-2.5 rounded-xl border ${sem.bg} ${sem.text} ${sem.border}`}>
                      <Icon size={20} />
                    </div>
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${sem.bg} ${sem.text} ${sem.border}`}
                    >
                      <span className={`w-2 h-2 rounded-full ${sem.dot}`} />
                      {sem.label}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-gray-800">{factor.titulo}</p>
                  <p className="text-xs text-gray-500 mt-1 line-clamp-2">{factor.resumen}</p>
                </button>
              );
            })}
          </section>

          {/* ── Detalle del factor seleccionado ── */}
          {activeFactor && (
            <section>
              <Card className="p-6 border border-gray-100 shadow-sm space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-gray-100">
                  <div>
                    <h2 className="text-lg font-bold text-gray-800">{activeFactor.titulo}</h2>
                    <p className="text-sm text-gray-500 mt-0.5">{activeFactor.resumen}</p>
                  </div>
                  {(() => {
                    const sem = getSemaphoreStyle(activeFactor.nivel);
                    return (
                      <span
                        className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold border ${sem.bg} ${sem.text} ${sem.border}`}
                      >
                        <span className={`w-2.5 h-2.5 rounded-full ${sem.dot}`} />
                        Nivel: {sem.label}
                      </span>
                    );
                  })()}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide flex items-center gap-1.5 mb-2">
                        <Info size={14} />
                        Explicación del factor
                      </h3>
                      <p className="text-sm text-gray-700 leading-relaxed">
                        {activeFactor.explicacion}
                      </p>
                    </div>

                    <div>
                      <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide flex items-center gap-1.5 mb-2">
                        <ShieldCheck size={14} className="text-green-600" />
                        Cómo mitigarlo
                      </h3>
                      <p className="text-sm text-gray-700 leading-relaxed">
                        {activeFactor.mitigacion}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide flex items-center gap-1.5 mb-2">
                        <ListChecks size={14} />
                        Variables relacionadas
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {activeFactor.variables.map((variable) => (
                          <span
                            key={variable}
                            className="inline-flex items-center px-2.5 py-1 rounded-lg bg-gray-50 border border-gray-200 text-xs font-medium text-gray-700"
                          >
                            {variable}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide flex items-center gap-1.5 mb-2">
                        <Gift size={14} className="text-red-500" />
                        Beneficios aplicables
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {activeFactor.beneficiosSugeridos.map((ben) => (
                          <Link
                            key={ben}
                            to="/estudiante/beneficios"
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold hover:bg-red-100 transition-colors"
                            style={{ color: '#C0392B' }}
                          >
                            <span>{ben}</span>
                            <ChevronRight size={12} />
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            </section>
          )}

          {/* ── Convención del semáforo ── */}
          <Card className="p-4 border border-gray-100 shadow-sm">
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span className="font-semibold text-gray-500">Semáforo de riesgo:</span>
              {Object.entries(SEMAPHORE_STYLES).map(([level, style]) => (
                <span
                  key={level}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border font-semibold ${style.bg} ${style.text} ${style.border}`}
                >
                  <span className={`w-2 h-2 rounded-full ${style.dot}`} />
                  {style.label}
                </span>
              ))}
            </div>
          </Card>
        </>
      )}
    </div>
  );
};

export default RiesgosEstudiantePage;
