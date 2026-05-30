import { Navigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { LoadingState } from '../components/feedback/LoadingState';

interface PrivateRouteProps {
  children: React.ReactNode;
}

/**
 * Guarda de rutas privadas.
 *
 * Flujo:
 * 1. App arranca → AuthInitializer llama tryRefresh() en background.
 * 2. Mientras isInitialized=false → mostramos spinner (evita flash de /login).
 * 3. Una vez inicializado:
 *    - token presente  → renderiza la ruta.
 *    - token ausente   → redirige a /login.
 *
 * La renovación silenciosa del access token la maneja el interceptor de axios
 * (401 → POST /refresh con cookie httpOnly). No hace falta chequear expiración aquí.
 */
export const PrivateRoute = ({ children }: PrivateRouteProps) => {
  const token         = useAuthStore((state) => state.token);
  const isInitialized = useAuthStore((state) => state.isInitialized);

  if (!isInitialized) {
    return <LoadingState message="Verificando sesión..." />;
  }

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

export default PrivateRoute;
