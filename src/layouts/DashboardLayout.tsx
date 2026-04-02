import { useAuthStore } from '../store/authStore';
import { DocenteLayout } from './DocenteLayout';
import { AdminLayout }   from './AdminLayout';

export const DashboardLayout = () => {
  const rol = useAuthStore((state) => state.user?.rol);
  return rol === 'DOCENTE' ? <DocenteLayout /> : <AdminLayout />;
};

export default DashboardLayout;
