import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Send, Clock, CheckCircle2 } from 'lucide-react';
import { Card } from '../../../components/ui/Card';
import { Alert } from '../../../components/ui/Alert';
import { Button } from '../../../components/ui/Button';
import { estudiantePortalService } from '../services/estudiantePortalService';
import type { SelfPostulationService } from '../types/estudianteTypes';
import {
  PREFERRED_TIME_SLOTS,
  SELF_POSTULATION_SERVICE_OPTIONS,
  extractApiErrorMessage,
} from '../utils/estudianteUtils';

interface SolicitarAyudaFormProps {
  studentCode: string;
  studentName: string;
  programCode?: string | null;
  studentEmail?: string;
  onSuccess?: () => void;
  onCancel?: () => void;
  title?: string;
}

export const SolicitarAyudaForm = ({
  studentCode,
  studentName,
  programCode,
  studentEmail,
  onSuccess,
  onCancel,
  title = 'Solicitar ayuda de Bienestar Universitario',
}: SolicitarAyudaFormProps) => {
  const [servicio, setServicio] = useState<SelfPostulationService>('PSICOLOGIA');
  const [reason, setReason] = useState('');
  const [selectedSlots, setSelectedSlots] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null,
  );

  const mutation = useMutation({
    mutationFn: () =>
      estudiantePortalService.createSelfPostulation({
        studentCode,
        studentName,
        programCode: programCode || 'N/A',
        servicio,
        reason,
        franjasPreferidas: selectedSlots,
        studentEmail,
      }),
    onSuccess: () => {
      setFeedback({
        type: 'success',
        message:
          'Tu solicitud fue registrada correctamente. El profesional correspondiente la revisará para agendar tu cita.',
      });
      setReason('');
      setSelectedSlots([]);
      onSuccess?.();
    },
    onError: (err: unknown) => {
      setFeedback({
        type: 'error',
        message: extractApiErrorMessage(
          err,
          'No se pudo registrar tu solicitud. Intenta nuevamente más tarde.',
        ),
      });
    },
  });

  const toggleSlot = (slot: string) => {
    setSelectedSlots((prev) =>
      prev.includes(slot) ? prev.filter((item) => item !== slot) : [...prev, slot],
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) return;
    setFeedback(null);
    mutation.mutate();
  };

  return (
    <Card className="p-6 border border-gray-100 shadow-sm space-y-5">
      <div>
        <h2 className="text-base font-bold text-gray-800">{title}</h2>
        <p className="text-xs text-gray-500 mt-1">
          Elige el servicio, describe brevemente el motivo y selecciona tus franjas horarias
          preferidas. El profesional de Bienestar agendará tu cita según disponibilidad.
        </p>
      </div>

      {feedback && (
        <Alert
          variant={feedback.type}
          title={feedback.type === 'success' ? 'Solicitud enviada' : 'No se pudo enviar'}
          message={feedback.message}
        />
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <span className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
            Servicio solicitado
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {SELF_POSTULATION_SERVICE_OPTIONS.map((opt) => {
              const active = servicio === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setServicio(opt.value)}
                  aria-pressed={active}
                  className={`text-left rounded-xl border p-4 transition-all ${
                    active
                      ? 'border-red-300 bg-red-50/70 ring-1 ring-red-300'
                      : 'border-gray-200 bg-white hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-gray-800">{opt.label}</span>
                    {active && <CheckCircle2 size={16} className="text-red-600 shrink-0" />}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">{opt.description}</p>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label
            htmlFor="self-postulation-reason"
            className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5"
          >
            Motivo de la solicitud
          </label>
          <textarea
            id="self-postulation-reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={3}
            required
            placeholder="Cuéntanos brevemente en qué podemos apoyarte..."
            className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-red-200 focus:border-red-400 resize-none"
          />
        </div>

        <div>
          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2 flex items-center gap-1.5">
            <Clock size={13} />
            Franjas horarias preferidas (opcional)
          </span>
          <div className="flex flex-wrap gap-2">
            {PREFERRED_TIME_SLOTS.map((slot) => {
              const selected = selectedSlots.includes(slot);
              return (
                <button
                  key={slot}
                  type="button"
                  onClick={() => toggleSlot(slot)}
                  aria-pressed={selected}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors ${
                    selected
                      ? 'bg-red-50 border-red-300 text-red-700 font-semibold'
                      : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {slot}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 pt-3 border-t border-gray-100">
          {onCancel && (
            <Button type="button" variant="outline" size="md" onClick={onCancel}>
              Cancelar
            </Button>
          )}
          <Button
            type="submit"
            variant="danger"
            size="md"
            isLoading={mutation.isPending}
            disabled={!reason.trim()}
            leftIcon={<Send size={15} />}
          >
            Enviar solicitud
          </Button>
        </div>
      </form>
    </Card>
  );
};

export default SolicitarAyudaForm;
