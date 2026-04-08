import { useAuthStore } from '../store/authStore';
import { DocenteLayout }  from './DocenteLayout';
import { DirectorLayout } from './DirectorLayout';
import { AdminLayout }    from './AdminLayout';

export const DashboardLayout = () => {
  const rol = useAuthStore((state) => state.user?.rol);
  if (rol === 'DOCENTE')   return <DocenteLayout />;
  if (rol === 'DIRECTOR')  return <DirectorLayout />;
  return <AdminLayout />;
};

export default DashboardLayout;
