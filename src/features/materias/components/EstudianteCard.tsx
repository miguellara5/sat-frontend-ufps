import { Hash, GraduationCap, CalendarDays, Mail } from 'lucide-react';
import type { NivelRiesgo } from '../types';

const riskBadgeStyle: Record<string, { bg: string; text: string; label: string }> = {
  Crítico:  { bg: 'bg-red-100',    text: 'text-red-700',    label: 'Riesgo Crítico'  },
  Moderado: { bg: 'bg-orange-100', text: 'text-orange-700', label: 'Riesgo Moderado' },
  Leve:     { bg: 'bg-yellow-100', text: 'text-yellow-700', label: 'Riesgo Leve'     },
  AC012:    { bg: 'bg-gray-900',   text: 'text-white',      label: 'AC012 – Mat. Cond.' },
  SinRiesgo:{ bg: 'bg-green-100',  text: 'text-green-700',  label: 'Sin riesgo'      },
  ROJO:     { bg: 'bg-red-100',    text: 'text-red-700',    label: 'Riesgo Crítico'  },
  NARANJA:  { bg: 'bg-orange-100', text: 'text-orange-700', label: 'Riesgo Moderado' },
  AMARILLO: { bg: 'bg-yellow-100', text: 'text-yellow-700', label: 'Riesgo Leve'     },
  VERDE:    { bg: 'bg-green-100',  text: 'text-green-700',  label: 'Sin riesgo'      },
};

export interface EstudianteCardData {
  codigo: string;
  nombres: string;
  apellidos?: string;
  carrera?: string | null;
  semestre?: string | number | null;
  correo?: string | null;
  nivelRiesgo?: NivelRiesgo | string | null;
}

interface Props {
  estudiante: EstudianteCardData;
}

export const EstudianteCard = ({ estudiante }: Props) => {
  const fullName = [estudiante.nombres, estudiante.apellidos]
    .filter((p): p is string => Boolean(p && p.trim()))
    .join(' ') || `Estudiante ${estudiante.codigo}`;

  const initials = [estudiante.nombres?.trim()[0], estudiante.apellidos?.trim()[0]]
    .filter(Boolean)
    .join('')
    .toUpperCase() || estudiante.codigo.slice(0, 2).toUpperCase();

  const badge = estudiante.nivelRiesgo ? riskBadgeStyle[estudiante.nivelRiesgo] : null;
  const semestreText =
    estudiante.semestre !== null &&
    estudiante.semestre !== undefined &&
    String(estudiante.semestre).trim() !== ''
      ? String(estudiante.semestre).trim()
      : null;

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sm:p-6">
      <div className="flex items-start gap-4 sm:gap-5">
        <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl bg-red-100 flex items-center justify-center shrink-0">
          <span className="text-2xl sm:text-3xl font-bold text-red-600">{initials}</span>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 break-words">
              {fullName}
            </h2>
            {badge && (
              <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${badge.bg} ${badge.text}`}>
                {badge.label}
              </span>
            )}
          </div>

          <div className="mt-3 flex flex-wrap gap-2.5 sm:gap-3">
            <Chip icon={<Hash size={14} />} label="Código" value={estudiante.codigo} />
            {estudiante.carrera && (
              <Chip icon={<GraduationCap size={14} />} label="Programa" value={estudiante.carrera} />
            )}
            {estudiante.correo && (
              <Chip icon={<Mail size={14} />} label="Correo" value={estudiante.correo} />
            )}
            {semestreText && (
              <Chip icon={<CalendarDays size={14} />} label="Semestre" value={semestreText} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const Chip = ({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) => (
  <div className="inline-flex items-center gap-1.5 bg-gray-50 rounded-lg px-3 py-1.5 border border-gray-100 max-w-full">
    <span className="text-red-500 shrink-0">{icon}</span>
    <span className="text-xs text-gray-400 shrink-0">{label}</span>
    <span className="text-xs font-semibold text-gray-700 break-all">{value}</span>
  </div>
);
