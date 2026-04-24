import { useMemo } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

interface PrivateRouteProps {
  children: React.ReactNode;
}

export const PrivateRoute = ({ children }: PrivateRouteProps) => {
  const token = useAuthStore((state) => state.token);
  const tokenExpiresAt = useAuthStore((state) => state.tokenExpiresAt);
  const lastActivityAt = useAuthStore((state) => state.lastActivityAt);
  const logout = useAuthStore((state) => state.logout);

  const isExpired = useMemo(() => {
    if (!tokenExpiresAt || !lastActivityAt) return true;
    const now = Date.now();
    return (now - lastActivityAt > 15 * 60 * 1000) || (now > tokenExpiresAt);
  }, [tokenExpiresAt, lastActivityAt]);

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (isExpired) {
    logout();
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

export default PrivateRoute;
