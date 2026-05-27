import { useEffect, useRef } from 'react';
import { authService } from '../features/auth/services/authService';
import { useAuthStore } from '../store/authStore';

/**
 * Ejecuta el silent refresh una sola vez al montar la app.
 * Si la cookie `sat_refresh` es válida → hidrata el store con el nuevo access token.
 * Si no → limpia el store y deja que PrivateRoute redirija al login.
 *
 * No renderiza nada visible; se coloca en App.tsx por encima de AppRoutes.
 */
export function AuthInitializer() {
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;
    authService.tryRefresh().finally(() => {
      useAuthStore.getState().setInitialized();
    });
  }, []);

  return null;
}
