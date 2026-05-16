import { useAuthStore } from '../../../store/authStore';
import { VicerrectorDashboardPage } from './VicerrectorDashboardPage';
import { PsicologoDashboardPage } from './PsicologoDashboardPage';
import { MedicoDashboardPage } from '../../medico/pages/MedicoDashboardPage';

export default function DashboardPage() {
  const rol = useAuthStore((s) => s.user?.rol ?? '');

  if (rol === 'VICERRECTOR') return <VicerrectorDashboardPage />;
  if (rol === 'PSICOLOGO') return <PsicologoDashboardPage />;
  if (rol === 'MEDICO') return <MedicoDashboardPage />;
  return <PsicologoDashboardPage />;
}
