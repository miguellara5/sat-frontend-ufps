import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { authService } from '../features/auth/services/authService';

/** Inactividad máxima antes de cerrar sesión (30 minutos). */
const IDLE_MS = 30 * 60 * 1000;
/** Renovar access token cuando falten menos de 2 minutos. */
const REFRESH_BEFORE_MS = 2 * 60 * 1000;
const TICK_MS = 30_000;

/**
 * Cierra sesión cuando expira el refresh o hay inactividad prolongada.
 * Renueva el access token de forma proactiva antes de que venza.
 */
export function SessionGuard() {
  const navigate = useNavigate();
  const token = useAuthStore((s) => s.token);
  const lastActivityRef = useRef(Date.now());
  const refreshingRef = useRef(false);

  useEffect(() => {
    if (!token) return;

    const markActive = () => {
      lastActivityRef.current = Date.now();
    };

    const events = ['mousedown', 'keydown', 'scroll', 'touchstart'] as const;
    events.forEach((e) => window.addEventListener(e, markActive, { passive: true }));

    const interval = window.setInterval(async () => {
      const state = useAuthStore.getState();
      if (!state.token) return;

      if (state.isSessionExpired()) {
        await authService.logout();
        navigate('/login', { replace: true });
        return;
      }

      if (Date.now() - lastActivityRef.current > IDLE_MS) {
        await authService.logout();
        navigate('/login', { replace: true });
        return;
      }

      const expiresAt = state.tokenExpiresAt;
      if (
        expiresAt &&
        expiresAt - Date.now() < REFRESH_BEFORE_MS &&
        !refreshingRef.current
      ) {
        refreshingRef.current = true;
        try {
          await authService.tryRefresh();
        } catch {
          await authService.logout();
          navigate('/login', { replace: true });
        } finally {
          refreshingRef.current = false;
        }
      }
    }, TICK_MS);

    return () => {
      events.forEach((e) => window.removeEventListener(e, markActive));
      window.clearInterval(interval);
    };
  }, [token, navigate]);

  return null;
}

export default SessionGuard;
