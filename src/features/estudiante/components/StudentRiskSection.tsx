import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  BookOpen,
  Building2,
  ChevronRight,
  Gift,
  Info,
  ListChecks,
  ShieldCheck,
  User,
  Wallet,
} from 'lucide-react';
import { Card } from '../../../components/ui/Card';
import type {
  RiskFactorId,
  RiskFactorItem,
  RiskSemaphoreLevel,
  StudentRiskOverview,
} from '../types/estudianteTypes';
import {
  AC012_CARD_INFO,
  SEMAPHORE_STYLES,
  getSemaphoreStyle,
} from '../utils/estudianteUtils';

type SelectableCardId = RiskFactorId | 'ac012';

const FACTOR_ICONS: Record<SelectableCardId, typeof BookOpen> = {
  academico: BookOpen,
  individual: User,
  socioeconomico: Wallet,
  institucional: Building2,
  ac012: AlertTriangle,
};

interface SelectedRiskDetail {
  id: SelectableCardId;
  titulo: string;
  nivel: RiskSemaphoreLevel;
  resumen: string;
  explicacion: string;
  mitigacion: string;
  variables: string[];
  beneficiosSugeridos: string[];
  sinDatos?: boolean;
}

export interface StudentRiskSectionProps {
  riskOverview: StudentRiskOverview;
  academicSummary: {
    promedio: number | null;
    creditos: number | null;
    materias: number | null;
    periodo?: string | null;
  };
  linkBenefitsToPortal?: boolean;
}

export const StudentRiskSection = ({
  riskOverview,
  academicSummary,
  linkBenefitsToPortal = true,
}: StudentRiskSectionProps) => {
  const [selectedCardId, setSelectedCardId] = useState<SelectableCardId>('academico');
  const { factors, esAc012 } = riskOverview;

  const detailCards: SelectedRiskDetail[] = [
    ...factors.map((f: RiskFactorItem) => ({
      id: f.id,
      titulo: f.titulo,
      nivel: f.nivel,
      resumen: f.resumen,
      explicacion: f.explicacion,
      mitigacion: f.mitigacion,
      variables: f.variables,
      beneficiosSugeridos: f.beneficiosSugeridos,
      sinDatos: f.sinDatos,
    })),
    ...(esAc012
      ? [
          {
            id: AC012_CARD_INFO.id,
            titulo: AC012_CARD_INFO.titulo,
            nivel: AC012_CARD_INFO.nivel,
            resumen: AC012_CARD_INFO.resumen,
            explicacion: AC012_CARD_INFO.explicacion,
            mitigacion: AC012_CARD_INFO.mitigacion,
            variables: AC012_CARD_INFO.variables,
            beneficiosSugeridos: AC012_CARD_INFO.beneficiosSugeridos,
          },
        ]
      : []),
  ];

  const activeDetail =
    detailCards.find((card) => card.id === selectedCardId) ?? detailCards[0];

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">
          Factores de riesgo
        </h2>
        {academicSummary.periodo && (
          <span className="text-xs text-gray-400">
            Periodo de referencia:{' '}
            <strong className="text-gray-600">{academicSummary.periodo}</strong>
          </span>
        )}
      </div>

      {/* Leyenda del semáforo encima de las tarjetas */}
      <div data-testid="semaphore-legend">
        <Card className="p-3.5 border border-gray-100 shadow-sm">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="font-semibold text-gray-500">Semáforo:</span>
            {(['VERDE', 'AMARILLO', 'NARANJA', 'ROJO'] as RiskSemaphoreLevel[]).map((level) => {
              const style = SEMAPHORE_STYLES[level];
              return (
                <span
                  key={level}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border font-semibold ${style.bg} ${style.text} ${style.border}`}
                >
                  <span className={`w-2 h-2 rounded-full ${style.dot}`} />
                  {style.label}
                </span>
              );
            })}
          </div>
        </Card>
      </div>

      <div
        data-testid="risk-cards-grid"
        className={`grid grid-cols-1 sm:grid-cols-2 ${
          esAc012 ? 'lg:grid-cols-5' : 'lg:grid-cols-4'
        } gap-4`}
      >
        {detailCards.map((card) => {
          const Icon = FACTOR_ICONS[card.id] ?? BookOpen;
          const sem = getSemaphoreStyle(card.nivel, card.sinDatos);
          const isSelected = activeDetail?.id === card.id;
          const isAcademic = card.id === 'academico';

          return (
            <button
              key={card.id}
              type="button"
              onClick={() => setSelectedCardId(card.id)}
              aria-pressed={isSelected}
              data-testid={`risk-card-${card.id}`}
              data-risk-level={card.sinDatos ? 'SIN_DATOS' : card.nivel}
              className={`text-left rounded-2xl border p-5 transition-all bg-white shadow-sm hover:shadow-md flex flex-col justify-between ${
                isSelected ? 'ring-2 ring-red-500 border-red-200' : 'border-gray-100'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className={`p-2.5 rounded-xl border ${sem.bg} ${sem.text} ${sem.border}`}>
                    <Icon size={18} />
                  </div>
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${sem.bg} ${sem.text} ${sem.border}`}
                  >
                    <span className={`w-2 h-2 rounded-full ${sem.dot}`} />
                    {sem.label}
                  </span>
                </div>
                <p className="text-sm font-bold text-gray-800">{card.titulo}</p>
                <p className="text-xs text-gray-500 mt-1 line-clamp-2">{card.resumen}</p>
              </div>

              {isAcademic && (
                <div
                  data-testid="academic-card-summary"
                  className="grid grid-cols-3 gap-1.5 pt-3 mt-3 border-t border-gray-100 text-center"
                >
                  <div>
                    <span className="block text-[10px] text-gray-400 uppercase">Promedio</span>
                    <span className="text-xs font-bold text-gray-800">
                      {academicSummary.promedio !== null
                        ? academicSummary.promedio.toFixed(2)
                        : '—'}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-gray-400 uppercase">Créditos</span>
                    <span className="text-xs font-bold text-gray-800">
                      {academicSummary.creditos !== null ? academicSummary.creditos : '—'}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-gray-400 uppercase">Materias</span>
                    <span className="text-xs font-bold text-gray-800">
                      {academicSummary.materias !== null ? academicSummary.materias : '—'}
                    </span>
                  </div>
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Detalle del factor seleccionado */}
      {activeDetail && (
        <div data-testid="risk-detail-panel">
          <Card className="p-6 border border-gray-100 shadow-sm space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-gray-100">
              <div>
                <h3 className="text-base font-bold text-gray-800">{activeDetail.titulo}</h3>
                <p className="text-sm text-gray-500 mt-0.5">{activeDetail.resumen}</p>
              </div>
              {(() => {
                const sem = getSemaphoreStyle(activeDetail.nivel, activeDetail.sinDatos);
                return (
                  <span
                    className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold border ${sem.bg} ${sem.text} ${sem.border}`}
                  >
                    <span className={`w-2.5 h-2.5 rounded-full ${sem.dot}`} />
                    {sem.label}
                  </span>
                );
              })()}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide flex items-center gap-1.5 mb-1.5">
                    <Info size={14} />
                    Qué evalúa
                  </h4>
                  <p className="text-sm text-gray-700 leading-relaxed">{activeDetail.explicacion}</p>
                </div>

                <div>
                  <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide flex items-center gap-1.5 mb-1.5">
                    <ShieldCheck size={14} className="text-green-600" />
                    Cómo mitigarlo
                  </h4>
                  <p className="text-sm text-gray-700 leading-relaxed">{activeDetail.mitigacion}</p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide flex items-center gap-1.5 mb-2">
                    <ListChecks size={14} />
                    Variables consideradas
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {activeDetail.variables.map((variable) => (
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
                  <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide flex items-center gap-1.5 mb-2">
                    <Gift size={14} className="text-red-500" />
                    Beneficios que ayudan
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {activeDetail.beneficiosSugeridos.map((ben) =>
                      linkBenefitsToPortal ? (
                        <Link
                          key={ben}
                          to="/estudiante/beneficios"
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold hover:bg-red-100 transition-colors"
                          style={{ color: '#C0392B' }}
                        >
                          <span>{ben}</span>
                          <ChevronRight size={12} />
                        </Link>
                      ) : (
                        <span
                          key={ben}
                          className="inline-flex items-center px-3 py-1.5 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold"
                          style={{ color: '#C0392B' }}
                        >
                          {ben}
                        </span>
                      ),
                    )}
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>
      )}
    </section>
  );
};

export default StudentRiskSection;
