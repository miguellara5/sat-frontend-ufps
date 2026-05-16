import { useAuthStore } from '../store/authStore';
import { DocenteLayout }    from './DocenteLayout';
import { DirectorLayout }   from './DirectorLayout';
import { BienestarLayout }  from './BienestarLayout';

export const DashboardLayout = () => {
  const rol = useAuthStore((state) => state.user?.rol);
  if (rol === 'DOCENTE' || rol === 'COORDINADOR') return <DocenteLayout />;
  if (rol === 'DIRECTOR') return <DirectorLayout />;
  if (rol === 'VICERRECTOR' || rol === 'PSICOLOGO' || rol === 'MEDICO') return <BienestarLayout />;
  return <DocenteLayout />;
};

export default DashboardLayout;
