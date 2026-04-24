import { Navigate } from 'react-router-dom';
import { useAuthStore } from '../../../store/authStore';

// Esta página redirige al login de admin por defecto
export const LoginPage = () => {
  const token = useAuthStore((state) => state.token);
  if (token) return <Navigate to="/dashboard" replace />;
  return <Navigate to="/login/admin" replace />;
};

export default LoginPage;

