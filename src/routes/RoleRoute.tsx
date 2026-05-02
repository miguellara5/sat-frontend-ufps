import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

interface RoleRouteProps {
  /** Roles que tienen permiso. */
  roles: string[];
}

/**
 * Guarda de acceso por rol para React Router v6.
 * Usar como elemento de una ruta contenedora con rutas hijas:
 *
 *   <Route element={<RoleRoute roles={['DOCENTE']} />}>
 *     <Route path="materias" element={<MateriasListPage />} />
 *   </Route>
 *
 * Si el usuario no tiene el rol requerido, redirige a su página de inicio.
 */
const HOME_POR_ROL: Record<string, string> = {
  DOCENTE:     '/materias',
  DIRECTOR:    '/director/inicio',
  ADMIN:       '/dashboard',
  VICERRECTOR: '/dashboard',
  PSICOLOGO:   '/dashboard',
  MEDICO:      '/dashboard',
  COORDINADOR: '/dashboard',
};

export const RoleRoute = ({ roles }: RoleRouteProps) => {
  const rol = useAuthStore((state) => state.user?.rol ?? '');

  if (!roles.includes(rol)) {
    const redirect = HOME_POR_ROL[rol] ?? '/perfil';
    return <Navigate to={redirect} replace />;
  }

  return <Outlet />;
};

export default RoleRoute;
