import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import type { UserRole } from '../store/authStore';

interface PrivateRouteProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

export const PrivateRoute = ({ children, allowedRoles }: PrivateRouteProps) => {
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);
  const lastActivityAt = useAuthStore((state) => state.lastActivityAt);
  const logout = useAuthStore((state) => state.logout);

  // Captura el timestamp una sola vez al montar (useState lazy initializer es puro)
  const [now] = useState(() => Date.now());

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  // Sesión inactiva por más de 15 min
  if (lastActivityAt && now - lastActivityAt > 15 * 60 * 1000) {
    logout();
    return <Navigate to="/login" replace />;
  }

  // Token JWT expirado
  if (user.exp && now > user.exp * 1000) {
    logout();
    return <Navigate to="/login" replace />;
  }

  // Verificar roles si se especifican
  if (allowedRoles && allowedRoles.length > 0) {
    const hasAccess = allowedRoles.some((role) => user.roles?.includes(role));
    if (!hasAccess) {
      return <Navigate to="/dashboard" replace />;
    }
  }

  return <>{children}</>;
};

export default PrivateRoute;
