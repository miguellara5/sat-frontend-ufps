import { CheckCircle2, Circle, XCircle } from 'lucide-react';
import { Card } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import type { StudentApplicationItem } from '../types/estudianteTypes';
import { SERVICE_LABELS, formatShortDate } from '../utils/estudianteUtils';

const NORMAL_STEPS = [
  { key: 'SIN_ATENDER', label: 'Postulado' },
  { key: 'EN_REVISION', label: 'En revisión' },
  { key: 'NOTIFICADO_PARA_CITA', label: 'Cita agendada' },
  { key: 'ATENDIDO', label: 'Atendido' },
] as const;

function resolveStepIndex(rawStatus?: string): { index: number; rejected: boolean } {
  const s = (rawStatus ?? '').trim().toUpperCase();
  if (s === 'RECHAZADO' || s === 'REJECTED') {
    return { index: 2, rejected: true };
  }
  if (s === 'ATENDIDO' || s === 'ATTENDED') {
    return { index: 3, rejected: false };
  }
  if (s === 'NOTIFICADO_PARA_CITA' || s === 'APPOINTMENT_SCHEDULED') {
    return { index: 2, rejected: false };
  }
  if (s === 'EN_REVISION' || s === 'IN_REVIEW') {
    return { index: 1, rejected: false };
  }
  return { index: 0, rejected: false };
}

interface PostulacionStepperProps {
  application: StudentApplicationItem;
}

export const PostulacionStepper = ({ application }: PostulacionStepperProps) => {
  const { index: activeIndex, rejected } = resolveStepIndex(application.status);
  const serviceLabel =
    SERVICE_LABELS[(application.servicio ?? 'PSICOLOGIA').toUpperCase()] ??
    application.servicio ??
    'Bienestar';

  const steps = rejected
    ? [
        { key: 'SIN_ATENDER', label: 'Postulado' },
        { key: 'EN_REVISION', label: 'En revisión' },
        { key: 'RECHAZADO', label: 'Rechazado' },
      ]
    : [...NORMAL_STEPS];

  return (
    <section data-testid="active-postulation-stepper" aria-label="Estado de postulación vigente">
      <Card className="p-5 border border-gray-100 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-sm font-semibold text-gray-700">Postulación vigente</h2>
            <Badge color={rejected ? 'red' : activeIndex === 3 ? 'green' : 'blue'}>
              {serviceLabel}
            </Badge>
          </div>
          {(application.updatedAt || application.createdAt) && (
            <span className="text-xs text-gray-400">
              Actualizado: {formatShortDate(application.updatedAt ?? application.createdAt)}
            </span>
          )}
        </div>

        <ol className="flex items-start justify-between gap-2 overflow-x-auto pb-1">
          {steps.map((step, idx) => {
            const isRejectedStep = rejected && idx === steps.length - 1;
            const isCompleted = !isRejectedStep && idx < activeIndex;
            const isCurrent = !isRejectedStep && idx === activeIndex;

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
                className="flex-1 min-w-[5.5rem] flex flex-col items-center text-center relative"
              >
                {idx > 0 && (
                  <span
                    aria-hidden="true"
                    className={`hidden sm:block absolute top-3.5 -left-1/2 w-full h-0.5 ${
                      isRejectedStep
                        ? 'bg-red-300'
                        : idx <= activeIndex
                          ? 'bg-red-500'
                          : 'bg-gray-200'
                    }`}
                  />
                )}
                <span
                  className={`relative z-10 w-7 h-7 rounded-full flex items-center justify-center border-2 ${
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
                    <XCircle size={15} />
                  ) : isCompleted || isCurrent ? (
                    <CheckCircle2 size={15} />
                  ) : (
                    <Circle size={12} />
                  )}
                </span>
                <span
                  className={`mt-2 text-xs font-semibold leading-tight ${
                    isRejectedStep
                      ? 'text-red-700'
                      : isCurrent
                        ? 'text-red-700'
                        : isCompleted
                          ? 'text-gray-800'
                          : 'text-gray-400'
                  }`}
                >
                  {step.label}
                </span>
              </li>
            );
          })}
        </ol>
      </Card>
    </section>
  );
};

export default PostulacionStepper;
