import { CasosBienestarPage } from '../../dashboard/components/CasosBienestarPage';

const MEDICO_CASOS_CONFIG = {
  title: 'Mis casos de seguimiento',
  subtitle: 'Estudiantes derivados para atención médica de bienestar',
  bitacoraPath: (codigo: string) => `/medico/bitacora/${codigo}`,
  binnacleRole: 'coordinador',
  agendarBitacoraLabel: '[Reunión agendada por médico]',
  atenderBitacoraLabel: '[Atención médica]',
};

export default function MedicoCasosPage() {
  return <CasosBienestarPage config={MEDICO_CASOS_CONFIG} />;
}
