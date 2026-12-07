import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertTriangle,
  BookOpen,
  Building2,
  Calendar,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Clock,
  FileText,
  Gift,
  HeartHandshake,
  History,
  Info,
  ListChecks,
  ShieldCheck,
  User,
  Wallet,
  X,
} from 'lucide-react';
import { RolePageHeader } from '../../../components/layout/RolePageHeader';
import { Card } from '../../../components/ui/Card';
import { Badge, type BadgeColor } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { LoadingState } from '../../../components/feedback/LoadingState';
import { ErrorState } from '../../../components/feedback/ErrorState';
import { EmptyState } from '../../../components/feedback/EmptyState';
import { useAuthStore } from '../../../store/authStore';
import { estudiantePortalService } from '../services/estudiantePortalService';
import type {
  RiskFactorId,
  RiskFactorItem,
  RiskSemaphoreLevel,
  TimelineEvent,
  TimelineEventType,
} from '../types/estudianteTypes';
import {
  AC012_CARD_INFO,
  SEMAPHORE_STYLES,
  extractApiErrorMessage,
  getSemaphoreStyle,
} from '../utils/estudianteUtils';
import { AutopostulacionEstudianteForm } from '../components/AutopostulacionEstudianteForm';

type SelectableCardId = RiskFactorId | 'ac012';

const FACTOR_ICONS: Record<SelectableCardId, typeof BookOpen> = {
  academico: BookOpen,
  individual: User,
  socioeconomico: Wallet,
  institucional: Building2,
  ac012: AlertTriangle,
};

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

export const EstudianteDashboardPage = () => {
  const user = useAuthStore((s) => s.user);
  const codigo = user?.username ?? '';
  const queryClient = useQueryClient();

  const [selectedCardId, setSelectedCardId] = useState<SelectableCardId>('academico');
  const [showHelpForm, setShowHelpForm] = useState(false);

  const {
    data: statusData,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['estudiante', 'estado', codigo],
    queryFn: () => estudiantePortalService.getStudentStatusData(codigo),
    enabled: Boolean(codigo),
    retry: false,
  });

  if (!codigo) {
    return (
      <div className="space-y-6 max-w-5xl mx-auto pb-10">
        <RolePageHeader
          title="Mi estado"
          subtitle="Resumen de tu situación académica, factores de riesgo y seguimiento"
        />
        <EmptyState message="No se encontró un código de estudiante en la sesión actual." />
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-6 max-w-5xl mx-auto pb-10">
        <RolePageHeader
          title={`Hola, ${user?.nombre ?? 'Estudiante'}`}
          subtitle={`Código: ${codigo} · Mi estado y seguimiento personal`}
        />
        <LoadingState message="Cargando tu estado académico e histórico..." />
      </div>
    );
  }

  if (isError || !statusData) {
    return (
      <div className="space-y-6 max-w-5xl mx-auto pb-10">
        <RolePageHeader
          title={`Hola, ${user?.nombre ?? 'Estudiante'}`}
          subtitle={`Código: ${codigo} · Mi estado y seguimiento personal`}
        />
        <ErrorState
          message={extractApiErrorMessage(error, 'No se pudo cargar tu estado actual.')}
          onRetry={() => void refetch()}
        />
      </div>
    );
  }

  const { riskOverview, academicSummary, timeline, binnacle } = statusData;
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

  const handleSelfPostulationSuccess = () => {
    void queryClient.invalidateQueries({ queryKey: ['estudiante', 'estado', codigo] });
    void queryClient.invalidateQueries({ queryKey: ['estudiante', 'meetings', codigo] });
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-10">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <RolePageHeader
          title={`Hola, ${user?.nombre ?? 'Estudiante'}`}
          subtitle={`Código: ${codigo}${academicSummary.nombrePrograma ? ` · ${academicSummary.nombrePrograma}` : ''}`}
        />
        <div className="shrink-0">
          <Button
            type="button"
            variant="danger"
            size="md"
            onClick={() => setShowHelpForm((prev) => !prev)}
            leftIcon={showHelpForm ? <X size={16} /> : <HeartHandshake size={16} />}
          >
            {showHelpForm ? 'Cerrar solicitud' : 'Solicitar ayuda'}
          </Button>
        </div>
      </div>

      {showHelpForm && (
        <section data-testid="self-postulation-panel">
          <AutopostulacionEstudianteForm
            studentCode={codigo}
            studentName={user?.nombre ?? codigo}
            programCode={riskOverview.programaCodigo}
            studentEmail={user?.email}
            onSuccess={handleSelfPostulationSuccess}
            onCancel={() => setShowHelpForm(false)}
          />
        </section>
      )}

      {/* ── Tarjetas de riesgo por tipo (+ AC012 solo si esAc012 = true) ── */}
      <section className="space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">
            Factores de riesgo
          </h2>
          {academicSummary.periodo && (
            <span className="text-xs text-gray-400">
              Periodo de referencia: <strong className="text-gray-600">{academicSummary.periodo}</strong>
            </span>
          )}
        </div>

        {/* ── Leyenda del semáforo encima de las tarjetas ── */}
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

        {/* ── Detalle del factor seleccionado ── */}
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
                    {activeDetail.beneficiosSugeridos.map((ben) => (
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
          </div>
        )}
      </section>

      {/* ── Histórico (proceso de postulación y periodos de riesgo como relato) ── */}
      <section data-testid="student-timeline">
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3 flex items-center gap-2">
          <History size={15} />
          Histórico ({timeline.length})
        </h2>

        {timeline.length === 0 ? (
          <Card className="p-6 border border-gray-100 shadow-sm">
            <p className="text-sm text-gray-400">
              Aún no hay eventos registrados en tu histórico de seguimiento y riesgo.
            </p>
          </Card>
        ) : (
          <Card className="p-6 border border-gray-100 shadow-sm">
            <ol className="relative border-l-2 border-gray-200 ml-3 space-y-5">
              {timeline.map((event) => (
                <TimelineRow key={event.id} event={event} />
              ))}
            </ol>
          </Card>
        )}
      </section>

      {/* ── Bitácora completa debajo de la línea de tiempo ── */}
      <section data-testid="student-full-binnacle">
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3 flex items-center gap-2">
          <FileText size={15} />
          Bitácora completa ({binnacle.length})
        </h2>

        {binnacle.length === 0 ? (
          <Card className="p-6 border border-gray-100 shadow-sm">
            <p className="text-sm text-gray-400">No tienes registros en la bitácora.</p>
          </Card>
        ) : (
          <div className="space-y-3">
            {binnacle.map((entry) => (
              <div key={entry.id} data-testid="binnacle-entry">
                <Card className="p-5 border border-gray-100 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-gray-100">
                    <Badge color={ROLE_BADGE_COLOR[entry.rol] ?? 'gray'}>{entry.rol}</Badge>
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
                  <p className="text-sm text-gray-700 leading-relaxed">{entry.descripcion}</p>
                </Card>
              </div>
            ))}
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
          <p className="text-xs text-gray-600 leading-relaxed">{event.detalle}</p>
        </div>
        <span className="text-xs text-gray-400 shrink-0">{event.fecha}</span>
      </div>
    </li>
  );
};

export default EstudianteDashboardPage;
