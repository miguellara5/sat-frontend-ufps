import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { normalizeRol } from '../config/roles';

interface RoleRouteProps {
  roles: string[];
}

const HOME_POR_ROL: Record<string, string> = {
  DOCENTE:      '/materias',
  JEFE_DE_PLAN: '/director/inicio',
  PSICOLOGO:    '/dashboard',
  MEDICO:       '/medico',
  ESTUDIANTE:   '/estudiante',
  VICERRECTOR:  '/vicerrector/dashboard',
};

export const RoleRoute = ({ roles }: RoleRouteProps) => {
  const rolRaw = useAuthStore((state) => state.user?.rol ?? '');
  const rol = normalizeRol(rolRaw);
  const allowed = roles.map((r) => normalizeRol(r));

  if (!allowed.includes(rol)) {
    const redirect = HOME_POR_ROL[rol] ?? '/perfil';
    return <Navigate to={redirect} replace />;
  }

  return <Outlet />;
};

export default RoleRoute;
