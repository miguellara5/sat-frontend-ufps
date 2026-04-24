import { useEffect } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

interface PrivateRouteProps {
  children: React.ReactNode;
}

export const PrivateRoute = ({ children }: PrivateRouteProps) => {
  const token = useAuthStore((state) => state.token);
  const tokenExpiresAt = useAuthStore((state) => state.tokenExpiresAt);
  const lastActivityAt = useAuthStore((state) => state.lastActivityAt);
  const logout = useAuthStore((state) => state.logout);
  const navigate = useNavigate();

  useEffect(() => {
    if (!token) return;
    const now = Date.now();
    if (
      !tokenExpiresAt ||
      !lastActivityAt ||
      now - lastActivityAt > 15 * 60 * 1000 ||
      now > tokenExpiresAt
    ) {
      logout();
      navigate('/login', { replace: true });
    }
  }, [token, tokenExpiresAt, lastActivityAt, logout, navigate]);

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

export default PrivateRoute;
