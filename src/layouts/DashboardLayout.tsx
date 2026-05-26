import { useAuthStore } from '../store/authStore';
import { esJefeDePlan } from '../config/roles';
import { DocenteLayout }    from './DocenteLayout';
import { JefePlanLayout }   from './JefePlanLayout';
import { BienestarLayout }  from './BienestarLayout';

export const DashboardLayout = () => {
  const rol = useAuthStore((state) => state.user?.rol);
  if (rol === 'DOCENTE')     return <DocenteLayout />;
  if (esJefeDePlan(rol))     return <JefePlanLayout />;
  if (rol === 'PSICOLOGO' || rol === 'MEDICO') return <BienestarLayout />;
  if (rol === 'VICERRECTOR') return <DocenteLayout />;
  return <DocenteLayout />;
};

export default DashboardLayout;
