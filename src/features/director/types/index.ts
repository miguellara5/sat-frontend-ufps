/** Nivel visual de riesgo calculado en frontend a partir del campo `riesgo` (1-5) + flag ac012 */
export type NivelRiesgoDirector = 'Crítico' | 'Moderado' | 'Leve' | 'AC012' | 'Sin riesgo';

export type TabPerfilEstudiante = 'informacion' | 'academico' | 'riesgos' | 'beneficios';

export interface EstudianteProgramaRiesgo {
  codigo: string;
  nombre: string;
  apellido: string;
  correo: string;
  programa: string;
  ac012: boolean;
  riesgo: number;
  estado: string;
  nivelCalculado: NivelRiesgoDirector;
}

export interface SemestreResumen {
  numero: number;
  totalMaterias: number;
}

export interface EstadisticasPrograma {
  totalEstudiantes: number;
  criticos: number;
  moderados: number;
  leves: number;
  ac012: number;
  sinRiesgo: number;
}

/** Calcula el nivel de riesgo visual a partir de los datos crudos del SIA */
export function calcularNivelRiesgo(
  riesgo: number,
  ac012: boolean,
): NivelRiesgoDirector {
  if (ac012) return 'AC012';
  if (riesgo >= 4) return 'Crítico';
  if (riesgo === 3) return 'Moderado';
  if (riesgo === 2) return 'Leve';
  return 'Sin riesgo';
}

export const NIVEL_RIESGO_CONFIG: Record<
  NivelRiesgoDirector,
  { bg: string; text: string; border: string; dot: string; label: string }
> = {
  'Crítico':    { bg: 'bg-red-50',    text: 'text-red-700',    border: 'border-red-200',    dot: 'bg-red-500',    label: 'Crítico'    },
  'Moderado':   { bg: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-200', dot: 'bg-orange-500', label: 'Moderado'   },
  'Leve':       { bg: 'bg-yellow-50', text: 'text-yellow-700', border: 'border-yellow-200', dot: 'bg-yellow-400', label: 'Leve'       },
  'AC012':      { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200', dot: 'bg-purple-500', label: 'AC012'      },
  'Sin riesgo': { bg: 'bg-green-50',  text: 'text-green-700',  border: 'border-green-200',  dot: 'bg-green-500',  label: 'Sin riesgo' },
};
