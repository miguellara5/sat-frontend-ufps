import type { NivelRiesgoDocente } from '../types';
import { NIVEL_RIESGO_DOCENTE_CONFIG } from '../types';

interface RiskBadgeProps {
  nivel: NivelRiesgoDocente;
  size?: 'sm' | 'md';
}

export const RiskBadge = ({ nivel, size = 'sm' }: RiskBadgeProps) => {
  const cfg = nivel
    ? NIVEL_RIESGO_DOCENTE_CONFIG[nivel]
    : NIVEL_RIESGO_DOCENTE_CONFIG['SinRiesgo'];

  const padding = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-sm';

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-semibold rounded-full border ${cfg.bg} ${cfg.text} ${cfg.border} ${padding}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
};
