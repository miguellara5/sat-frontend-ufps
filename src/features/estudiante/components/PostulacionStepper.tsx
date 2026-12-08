import { useMemo, useState } from 'react';
import { CheckCircle2, Circle, XCircle, Clock, UserCheck } from 'lucide-react';
import { Card } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import type {
  ApplicationStatusHistoryItem,
  StudentApplicationItem,
} from '../types/estudianteTypes';
import {
  formatApplicationOrigin,
  formatApplicationService,
  formatApplicationStageLabel,
  formatDateTimeShort,
  formatRoleLabel,
  getSelectableApplications,
  hasRealApplicationHistory,
} from '../utils/estudianteUtils';

type StepKey =
  | 'SIN_ATENDER'
  | 'EN_REVISION'
  | 'NOTIFICADO_PARA_CITA'
  | 'ATENDIDO'
  | 'RECHAZADO';

const NORMAL_STEPS: ReadonlyArray<{ key: StepKey; label: string }> = [
  { key: 'SIN_ATENDER', label: 'Postulado' },
  { key: 'EN_REVISION', label: 'En revisión' },
  { key: 'NOTIFICADO_PARA_CITA', label: 'Cita agendada' },
  { key: 'ATENDIDO', label: 'Atendido' },
];

function normalizeStatusKey(raw?: string | null): StepKey {
  const s = (raw ?? '').trim().toUpperCase();
  if (s === 'RECHAZADO' || s === 'REJECTED') return 'RECHAZADO';
  if (s === 'ATENDIDO' || s === 'ATTENDED') return 'ATENDIDO';
  if (s === 'NOTIFICADO_PARA_CITA' || s === 'APPOINTMENT_SCHEDULED') return 'NOTIFICADO_PARA_CITA';
  if (s === 'EN_REVISION' || s === 'IN_REVIEW') return 'EN_REVISION';
  return 'SIN_ATENDER';
}

function resolveStepIndex(rawStatus?: string): { index: number; rejected: boolean } {
  const key = normalizeStatusKey(rawStatus);
  if (key === 'RECHAZADO') return { index: 2, rejected: true };
  if (key === 'ATENDIDO') return { index: 3, rejected: false };
  if (key === 'NOTIFICADO_PARA_CITA') return { index: 2, rejected: false };
  if (key === 'EN_REVISION') return { index: 1, rejected: false };
  return { index: 0, rejected: false };
}

function findHistoryEntryForStep(
  app: StudentApplicationItem,
  stepKey: StepKey,
): ApplicationStatusHistoryItem | null {
  if (!Array.isArray(app.historialEstados) || app.historialEstados.length === 0) return null;
  const matches = app.historialEstados.filter((h) => normalizeStatusKey(h.estado) === stepKey);
  return matches.length > 0 ? matches[matches.length - 1] : null;
}

function formatActor(entry: ApplicationStatusHistoryItem | null): string | null {
  if (!entry) return null;
  const roleLabel = formatRoleLabel(entry.rolActor);
  const code = entry.codigoActor?.trim();
  if (roleLabel && code) return `${roleLabel}: ${code}`;
  if (roleLabel) return roleLabel;
  if (code) return code;
  return null;
}

interface PostulacionStepperProps {
  application?: StudentApplicationItem;
  applications?: StudentApplicationItem[];
  title?: string;
}

export const PostulacionStepper = ({
  application,
  applications,
  title = 'Postulación vigente',
}: PostulacionStepperProps) => {
  const selectableApps = useMemo(() => {
    if (applications && applications.length > 0) {
      return getSelectableApplications(applications);
    }
    return application ? [application] : [];
  }, [application, applications]);

  const [selectedId, setSelectedId] = useState<string>('');

  const activeApp = useMemo(() => {
    if (selectableApps.length === 0) return null;
    if (selectedId) {
      const found = selectableApps.find((a) => a.id === selectedId);
      if (found) return found;
    }
    return selectableApps[0];
  }, [selectableApps, selectedId]);

  if (!activeApp) return null;

  const { index: activeIndex, rejected } = resolveStepIndex(activeApp.status);
  const serviceLabel = formatApplicationService(activeApp.servicio);
  const stageLabel = formatApplicationStageLabel(activeApp);
  const originLabel = formatApplicationOrigin(activeApp);
  const hasHistory = hasRealApplicationHistory(activeApp);

  const steps: ReadonlyArray<{ key: StepKey; label: string }> = rejected
    ? [
        { key: 'SIN_ATENDER', label: 'Postulado' },
        { key: 'EN_REVISION', label: 'En revisión' },
        { key: 'RECHAZADO', label: 'Rechazado' },
      ]
    : NORMAL_STEPS;

  return (
    <section data-testid="active-postulation-stepper" aria-label="Estado de postulación vigente">
      <Card className="p-5 border border-gray-100 shadow-sm space-y-4">
        {/* Encabezado detallado: servicio, etapa en palabras, origen y selector si hay varias */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-3 border-b border-gray-100">
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-semibold text-gray-800">{title}</h2>
              <Badge color={rejected ? 'red' : activeIndex === 3 ? 'green' : 'blue'}>
                {serviceLabel}
              </Badge>
            </div>
            <p
              data-testid="stepper-stage-label"
              className={`text-sm font-bold ${
                rejected
                  ? 'text-red-700'
                  : activeIndex === 3
                    ? 'text-green-700'
                    : 'text-gray-800'
              }`}
            >
              {stageLabel}
            </p>
            <p data-testid="stepper-origin-label" className="text-xs text-gray-500">
              {originLabel}
            </p>
          </div>

          {selectableApps.length > 1 && (
            <div className="shrink-0">
              <label
                htmlFor="active-postulation-selector"
                className="block text-[11px] font-semibold text-gray-500 mb-1"
              >
                Postulaciones abiertas ({selectableApps.length})
              </label>
              <select
                id="active-postulation-selector"
                data-testid="active-postulation-selector"
                value={activeApp.id}
                onChange={(e) => setSelectedId(e.target.value)}
                className="text-xs rounded-xl border border-gray-200 bg-white px-3 py-1.5 text-gray-700 focus:outline-none focus:ring-2 focus:ring-red-200"
              >
                {selectableApps.map((app) => {
                  const svc = formatApplicationService(app.servicio);
                  const dt = formatDateTimeShort(app.updatedAt ?? app.createdAt);
                  return (
                    <option key={app.id} value={app.id}>
                      {svc} · {formatApplicationStageLabel(app)}
                      {dt ? ` (${dt})` : ''}
                    </option>
                  );
                })}
              </select>
            </div>
          )}
        </div>

        {/* Pasos del proceso */}
        <ol
          className={`grid grid-cols-1 sm:grid-cols-2 ${
            steps.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'
          } gap-3`}
        >
          {steps.map((step, idx) => {
            const isRejectedStep = rejected && idx === steps.length - 1;
            const isCompleted = !isRejectedStep && idx < activeIndex;
            const isCurrent = !isRejectedStep && idx === activeIndex;
            const isReached = isRejectedStep || isCompleted || isCurrent;

            const histEntry = hasHistory ? findHistoryEntryForStep(activeApp, step.key) : null;

            // Fecha y hora del paso (solo pasos alcanzados; en legados solo el paso actual tiene updatedAt)
            let dateText: string | null = null;
            if (isReached) {
              if (histEntry?.fecha) {
                dateText = formatDateTimeShort(histEntry.fecha);
              } else if (!hasHistory && (isCurrent || isRejectedStep)) {
                const fallbackDate = activeApp.updatedAt ?? activeApp.createdAt;
                dateText = fallbackDate ? formatDateTimeShort(fallbackDate) : 'Sin registro de fecha';
              } else if (hasHistory && step.key === 'SIN_ATENDER' && activeApp.createdAt) {
                dateText = formatDateTimeShort(activeApp.createdAt);
              } else {
                dateText = 'Sin registro de fecha';
              }
            }

            // Actor y datos propios del paso (solo si fue alcanzado)
            let actorText: string | null = null;
            const detailLines: string[] = [];

            if (isReached) {
              const entryActor = formatActor(histEntry);
              if (step.key === 'SIN_ATENDER') {
                actorText = entryActor ?? originLabel;
                if (activeApp.reason) {
                  detailLines.push(`Motivo: ${activeApp.reason}`);
                }
              } else if (step.key === 'EN_REVISION') {
                actorText = entryActor ?? 'Vicerrectoría';
                if (histEntry?.observacion) {
                  detailLines.push(histEntry.observacion);
                }
              } else if (step.key === 'NOTIFICADO_PARA_CITA') {
                actorText =
                  entryActor ??
                  (activeApp.profesionalEmail
                    ? `Profesional: ${activeApp.profesionalEmail}`
                    : null);
                detailLines.push(`Servicio: ${serviceLabel}`);
                if (activeApp.profesionalEmail && !actorText?.includes(activeApp.profesionalEmail)) {
                  detailLines.push(`Profesional: ${activeApp.profesionalEmail}`);
                }
                const appointmentInfo = histEntry?.observacion || activeApp.notes;
                if (appointmentInfo) {
                  detailLines.push(appointmentInfo);
                }
              } else if (step.key === 'ATENDIDO') {
                actorText =
                  entryActor ??
                  (activeApp.profesionalEmail
                    ? `Profesional: ${activeApp.profesionalEmail}`
                    : null);
                const attendedNote = histEntry?.observacion || activeApp.notes;
                if (attendedNote) {
                  detailLines.push(attendedNote);
                }
              } else if (step.key === 'RECHAZADO') {
                actorText = entryActor ?? 'Vicerrectoría';
                const rejectNote = histEntry?.observacion || activeApp.notes;
                if (rejectNote) {
                  detailLines.push(rejectNote);
                }
              }
            }

            return (
              <li
                key={step.key}
                data-testid={`stepper-step-${step.key}`}
                data-step-state={
                  isRejectedStep
                    ? 'rejected'
                    : isCurrent
                      ? 'current'
                      : isCompleted
                        ? 'completed'
                        : 'pending'
                }
                className={`rounded-xl border p-3.5 flex flex-col gap-1.5 transition-colors ${
                  isRejectedStep
                    ? 'bg-red-50/70 border-red-200'
                    : isCurrent
                      ? 'bg-red-50/40 border-red-200 ring-1 ring-red-200'
                      : isCompleted
                        ? 'bg-green-50/40 border-green-200'
                        : 'bg-gray-50/60 border-gray-200 text-gray-400'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center border-2 shrink-0 ${
                      isRejectedStep
                        ? 'bg-red-50 border-red-500 text-red-600'
                        : isCompleted
                          ? 'bg-green-600 border-green-600 text-white'
                          : isCurrent
                            ? 'bg-red-600 border-red-600 text-white'
                            : 'bg-white border-gray-300 text-gray-400'
                    }`}
                  >
                    {isRejectedStep ? (
                      <XCircle size={13} />
                    ) : isCompleted || isCurrent ? (
                      <CheckCircle2 size={13} />
                    ) : (
                      <Circle size={10} />
                    )}
                  </span>
                  <span
                    className={`text-xs font-bold leading-tight ${
                      isRejectedStep || isCurrent
                        ? 'text-red-700'
                        : isCompleted
                          ? 'text-gray-800'
                          : 'text-gray-400'
                    }`}
                  >
                    {step.label}
                  </span>
                </div>

                {isReached && dateText && (
                  <p className="text-[11px] text-gray-500 flex items-center gap-1">
                    <Clock size={11} className="shrink-0 text-gray-400" />
                    <span>{dateText}</span>
                  </p>
                )}

                {isReached && actorText && (
                  <p className="text-[11px] font-medium text-gray-700 flex items-start gap-1 break-words">
                    <UserCheck size={11} className="shrink-0 text-gray-400 mt-0.5" />
                    <span className="break-all">{actorText}</span>
                  </p>
                )}

                {isReached && detailLines.length > 0 && (
                  <div className="space-y-1 pt-1 border-t border-gray-100">
                    {detailLines.map((line, i) => (
                      <p key={i} className="text-[11px] text-gray-600 leading-snug break-words">
                        {line}
                      </p>
                    ))}
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      </Card>
    </section>
  );
};

export default PostulacionStepper;
