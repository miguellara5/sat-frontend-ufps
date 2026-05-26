import { useAuthStore } from '../store/authStore';
import { esJefeDePlan } from '../config/roles';
import { DocenteLayout }    from './DocenteLayout';
import { DirectorLayout }   from './DirectorLayout';
import { BienestarLayout }  from './BienestarLayout';

export const DashboardLayout = () => {
  const rol = useAuthStore((state) => state.user?.rol);
  if (rol === 'DOCENTE') return <DocenteLayout />;
  if (esJefeDePlan(rol)) return <DirectorLayout />;
  if (rol === 'PSICOLOGO' || rol === 'MEDICO') return <BienestarLayout />;
  return <DocenteLayout />;
};

export default DashboardLayout;
