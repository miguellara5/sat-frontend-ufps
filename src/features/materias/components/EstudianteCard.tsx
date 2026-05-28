import { Hash, GraduationCap, CalendarDays } from 'lucide-react';
import type { EstudianteDetalle } from '../types';

const riskBadgeStyle: Record<string, { bg: string; text: string; label: string }> = {
  // Valores frontend ('Crítico', 'Moderado', 'Leve', null → 'SinRiesgo')
  Crítico:  { bg: 'bg-red-100',    text: 'text-red-700',    label: 'Riesgo Crítico'  },
  Moderado: { bg: 'bg-orange-100', text: 'text-orange-700', label: 'Riesgo Moderado' },
  Leve:     { bg: 'bg-yellow-100', text: 'text-yellow-700', label: 'Riesgo Leve'     },
  // AC012 es el estado más grave: matrícula condicional por acumulación de reprobaciones
  AC012:    { bg: 'bg-red-800',   text: 'text-white',      label: 'AC012 – Mat. Cond.' },
  SinRiesgo:{ bg: 'bg-green-100',  text: 'text-green-700',  label: 'Sin riesgo'      },
  // Aliases del backend ('ROJO', 'NARANJA', 'AMARILLO', 'VERDE')
  ROJO:     { bg: 'bg-red-100',    text: 'text-red-700',    label: 'Riesgo Crítico'  },
  NARANJA:  { bg: 'bg-orange-100', text: 'text-orange-700', label: 'Riesgo Moderado' },
  AMARILLO: { bg: 'bg-yellow-100', text: 'text-yellow-700', label: 'Riesgo Leve'     },
  VERDE:    { bg: 'bg-green-100',  text: 'text-green-700',  label: 'Sin riesgo'      },
};

interface Props {
  estudiante: EstudianteDetalle;
}

export const EstudianteCard = ({ estudiante }: Props) => {
  const initials = [estudiante.nombres[0], estudiante.apellidos[0]]
    .join('')
    .toUpperCase();

  const riskKey = estudiante.nivelRiesgo ?? 'SinRiesgo';
  const badge   = riskBadgeStyle[riskKey];

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
      <div className="flex items-start gap-5">
        {/* Avatar */}
        <div className="w-20 h-20 rounded-xl bg-red-100 flex items-center justify-center shrink-0">
          <span className="text-3xl font-bold text-red-600">{initials}</span>
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <h2 className="text-2xl font-bold text-gray-900">
              {estudiante.nombres} {estudiante.apellidos}
            </h2>
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${badge.bg} ${badge.text}`}>
              {badge.label}
            </span>
          </div>

          <div className="mt-3 flex flex-wrap gap-3">
            <Chip icon={<Hash size={14} />} label="Código"   value={estudiante.codigo} />
            <Chip icon={<GraduationCap size={14} />} label="Carrera"  value={estudiante.carrera} />
            <Chip icon={<CalendarDays size={14} />}  label="Semestre" value={String(estudiante.semestre)} />
          </div>
        </div>
      </div>
    </div>
  );
};

const Chip = ({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) => (
  <div className="inline-flex items-center gap-1.5 bg-gray-50 rounded-lg px-3 py-1.5 border border-gray-100">
    <span className="text-red-500">{icon}</span>
    <span className="text-xs text-gray-400">{label}</span>
    <span className="text-xs font-semibold text-gray-700">{value}</span>
  </div>
);
