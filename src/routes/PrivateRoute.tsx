import { Navigate, useLocation } from 'react-router-dom';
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
  const token                  = useAuthStore((state) => state.token);
  const requiresPasswordSetup  = useAuthStore((state) => state.user?.requiresPasswordSetup);
  const isInitialized          = useAuthStore((state) => state.isInitialized);
  const location                = useLocation();

  if (!isInitialized) {
    return <LoadingState message="Verificando sesión..." />;
  }

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // El usuario ingresó por primera vez con Google y aún no tiene contraseña:
  // no puede navegar a ninguna otra ruta privada hasta crearla.
  if (requiresPasswordSetup && location.pathname !== '/crear-contrasena') {
    return <Navigate to="/crear-contrasena" replace />;
  }

  return <>{children}</>;
};

export default PrivateRoute;
