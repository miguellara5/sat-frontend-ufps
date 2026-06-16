import { CasosBienestarPage } from '../components/CasosBienestarPage';

const PSICOLOGO_CASOS_CONFIG = {
  title: 'Mis casos de seguimiento',
  subtitle: 'Estudiantes derivados para atención psicológica',
  bitacoraPath: (codigo: string) => `/psicologo/bitacora/${codigo}`,
  binnacleRole: 'psicologo',
  agendarBitacoraLabel: '[Reunión agendada por psicóloga]',
  atenderBitacoraLabel: '[Atención psicológica]',
  canDeriveToMedico: true,
};

export default function PsicologoCasosPage() {
  return <CasosBienestarPage config={PSICOLOGO_CASOS_CONFIG} />;
}
