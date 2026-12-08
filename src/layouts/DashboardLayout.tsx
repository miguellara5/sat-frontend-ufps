import { useAuthStore } from '../store/authStore';
import { esJefeDePlan } from '../config/roles';
import { DocenteLayout }    from './DocenteLayout';
import { JefePlanLayout }   from './JefePlanLayout';
import { BienestarLayout }  from './BienestarLayout';
import { EstudianteLayout } from './EstudianteLayout';
import { OnboardingTour }   from '../features/onboarding/OnboardingTour';

function renderRoleLayout(rol: string | undefined) {
  if (rol === 'DOCENTE')     return <DocenteLayout />;
  if (esJefeDePlan(rol))     return <JefePlanLayout />;
  if (rol === 'PSICOLOGO' || rol === 'MEDICO') return <BienestarLayout />;
  if (rol === 'ESTUDIANTE')  return <EstudianteLayout />;
  if (rol === 'VICERRECTOR') return <DocenteLayout />;
  return <DocenteLayout />;
}

export const DashboardLayout = () => {
  const rol = useAuthStore((state) => state.user?.rol);
  return (
    <>
      <OnboardingTour />
      {renderRoleLayout(rol)}
    </>
  );
};

export default DashboardLayout;
