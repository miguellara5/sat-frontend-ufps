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

  const now = Date.now();

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (!tokenExpiresAt || !lastActivityAt) {
    logout();
    return <Navigate to="/login" replace />;
  }

  const isInactiveTooLong = now - lastActivityAt > 15 * 60 * 1000; // 15 min
  const isMaxSessionExceeded = now > tokenExpiresAt;

  if (isInactiveTooLong || isMaxSessionExceeded) {
    logout();
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

export default PrivateRoute;
