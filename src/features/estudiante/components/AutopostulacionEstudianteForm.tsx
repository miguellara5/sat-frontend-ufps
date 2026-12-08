import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { GraduationCap, DollarSign, User, Building2, UserPlus } from 'lucide-react';
import { Card } from '../../../components/ui/Card';
import { Alert } from '../../../components/ui/Alert';
import { Button } from '../../../components/ui/Button';
import { followupApi } from '../../../lib/axios';
import { API_ENDPOINTS } from '../../../config/apiEndpoints';
import type { CategoriaRiesgo } from '../../materias/types';
import { estudiantePortalService } from '../services/estudiantePortalService';
import { extractApiErrorMessage } from '../utils/estudianteUtils';

interface CategoriaOption {
  id: CategoriaRiesgo;
  icon: React.ReactNode;
  descripcion: string;
}

const CATEGORIAS_RIESGO: CategoriaOption[] = [
  {
    id: 'Académico',
    icon: <GraduationCap size={22} />,
    descripcion: 'Referente al rendimiento y cumplimiento curricular.',
  },
  {
    id: 'Económico',
    icon: <DollarSign size={22} />,
    descripcion: 'Limitaciones financieras que afectan la permanencia.',
  },
  {
    id: 'Individual',
    icon: <User size={22} />,
    descripcion: 'Factores psicosociales o de salud personal.',
  },
  {
    id: 'Institucional',
    icon: <Building2 size={22} />,
    descripcion: 'Relación con servicios y procesos académicos.',
  },
];

interface AutopostulacionEstudianteFormProps {
  studentCode: string;
  studentName: string;
  programCode?: string | null;
  studentEmail?: string;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export const AutopostulacionEstudianteForm = ({
  studentCode,
  studentName,
  programCode,
  studentEmail,
  onSuccess,
  onCancel,
}: AutopostulacionEstudianteFormProps) => {
  const [categoria, setCategoria] = useState<CategoriaRiesgo>('Académico');
  const [justificacion, setJustificacion] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null,
  );

  const mutation = useMutation({
    mutationFn: async () => {
      const trimmed = justificacion.trim();
      const motivo = `[${categoria}] ${trimmed}`;
      const created = await estudiantePortalService.createSelfPostulation({
        studentCode,
        studentName,
        programCode: programCode || 'N/A',
        servicio: 'PSICOLOGIA',
        reason: motivo,
        studentEmail,
      });
      void followupApi
        .post(API_ENDPOINTS.followup.binnacle, {
          student: studentCode,
          text: `Autopostulación registrada por estudiante ${studentCode}. Categoría: ${categoria}. Motivo: ${trimmed}`,
          role: 'ESTUDIANTE',
        })
        .catch(() => {
          /* registro secundario en bitácora no bloquea la postulación */
        });
      return created;
    },
    onSuccess: () => {
      setFeedback({
        type: 'success',
        message:
          'Tu postulación fue enviada correctamente y seguirá el flujo normal de revisión y acompañamiento.',
      });
      setJustificacion('');
      onSuccess?.();
    },
    onError: (err: unknown) => {
      setFeedback({
        type: 'error',
        message: extractApiErrorMessage(
          err,
          'No se pudo registrar la postulación. Verifica que el servidor esté disponible e intenta de nuevo.',
        ),
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!justificacion.trim()) return;
    setFeedback(null);
    mutation.mutate();
  };

  return (
    <Card className="p-6 border border-gray-100 shadow-sm space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-900">Solicitar ayuda</h2>
        <p className="text-xs text-gray-500 mt-1">
          Registra tu autopostulación seleccionando la categoría de riesgo y detallando tu situación.
        </p>
      </div>

      {feedback && (
        <Alert
          variant={feedback.type}
          title={feedback.type === 'success' ? '¡Postulación enviada!' : 'No se pudo registrar'}
          message={feedback.message}
        />
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <div className="flex items-baseline justify-between flex-wrap gap-2 mb-4">
            <p className="text-sm font-semibold text-gray-700">Categorías de Riesgo Detectadas</p>
            <p className="text-xs text-gray-400">
              Seleccione una categoría para detallar la postulación
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {CATEGORIAS_RIESGO.map((cat) => {
              const active = categoria === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategoria(cat.id)}
                  aria-pressed={active}
                  className={`rounded-xl border-2 p-4 text-left transition-all ${
                    active
                      ? 'border-red-500 bg-red-50'
                      : 'border-gray-200 bg-white hover:border-red-200 hover:bg-red-50/40'
                  }`}
                >
                  <span className={`mb-2 block ${active ? 'text-red-600' : 'text-gray-400'}`}>
                    {cat.icon}
                  </span>
                  <p className={`text-sm font-semibold mb-1 ${active ? 'text-red-700' : 'text-gray-700'}`}>
                    {cat.id}
                  </p>
                  <p className="text-xs text-gray-500 leading-snug">{cat.descripcion}</p>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label
            htmlFor="student-help-justification"
            className="block text-sm font-semibold text-gray-700 mb-2"
          >
            Justificación del Riesgo {categoria}
          </label>
          <textarea
            id="student-help-justification"
            rows={5}
            value={justificacion}
            onChange={(e) => setJustificacion(e.target.value)}
            required
            placeholder="Describa brevemente la situación..."
            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-700 placeholder-gray-400 resize-none focus:outline-none focus:border-red-400 transition-colors"
          />
        </div>

        <div className="flex items-center gap-3 pt-1">
          <Button
            type="submit"
            variant="danger"
            size="md"
            isLoading={mutation.isPending}
            disabled={!justificacion.trim()}
            leftIcon={<UserPlus size={16} />}
          >
            {mutation.isPending ? 'Postulando...' : 'Postular'}
          </Button>
          {onCancel && (
            <Button type="button" variant="outline" size="md" onClick={onCancel}>
              Cancelar
            </Button>
          )}
        </div>
      </form>
    </Card>
  );
};

export default AutopostulacionEstudianteForm;
