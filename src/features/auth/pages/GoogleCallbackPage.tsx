import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/authService';
import { toast } from 'react-hot-toast';

/**
 * URI de redirección — debe coincidir EXACTAMENTE con la registrada
 * en Google Cloud Console y con la que se usó al iniciar el flujo OAuth.
 *
 * window.location.origin resuelve automáticamente:
 *   - Desarrollo:  http://localhost:3000
 *   - Producción:  https://sat.ufps.edu.co
 */
const REDIRECT_URI = `${window.location.origin}/login/estudiante/google-callback`;

type State =
  | { status: 'loading' }
  | { status: 'error'; errorMsg: string };

/** Mensajes amigables para los errores más comunes del backend */
const MENSAJES: Record<string, string> = {
  access_denied:
    'Cancelaste el inicio de sesión con Google.',
  'Dominio de correo no permitido':
    'Solo se permiten correos institucionales @ufps.edu.co. Usa tu cuenta universitaria.',
  'Usuario no registrado':
    'Tu correo @ufps.edu.co no está registrado en el sistema SAT. Contacta al administrador.',
  'Usuario bloqueado':
    'Tu cuenta está bloqueada. Contacta al administrador del sistema.',
};

function mensajeAmigable(raw: string): string {
  return (
    MENSAJES[raw] ??
    'Ocurrió un error al iniciar sesión con Google. Por favor intenta de nuevo.'
  );
}

function resolveInitialState(): State {
  const params = new URLSearchParams(window.location.search);
  const errorParam = params.get('error');
  const code = params.get('code');

  if (errorParam) {
    return { status: 'error', errorMsg: mensajeAmigable(errorParam) };
  }
  if (!code) {
    return { status: 'error', errorMsg: 'No se recibió el código de autorización de Google.' };
  }
  return { status: 'loading' };
}

export default function GoogleCallbackPage() {
  const navigate = useNavigate();
  const [state, setState] = useState<State>(resolveInitialState);
  // useRef previene doble ejecución en modo estricto de React
  const procesado = useRef(false);

  // Solo se ejecuta cuando hay código de autorización válido
  const code = new URLSearchParams(window.location.search).get('code');

  useEffect(() => {
    if (state.status !== 'loading') return;
    if (procesado.current) return;
    procesado.current = true;

    authService
      .loginWithGoogle(code!, REDIRECT_URI)
      .then(() => {
        toast.success('¡Bienvenido al sistema SAT!');
        navigate('/dashboard', { replace: true });
      })
      .catch((err) => {
        // El backend devuelve { error, message } en HTTP 400 / 409
        const msg: string =
          err?.response?.data?.message ??
          err?.message ??
          'Error desconocido';
        setState({ status: 'error', errorMsg: mensajeAmigable(msg) });
      });
  }, [navigate, code, state.status]);

  /* ── Pantalla de carga ─────────────────────────────────────── */
  if (state.status === 'loading') {
    return (
      <div className="font-body min-h-screen flex flex-col items-center justify-center gap-6 bg-surface text-on-surface">
        <div className="w-14 h-14 rounded-full border-4 border-surface-container-high border-t-primary animate-spin" />
        <p className="text-on-surface-variant font-medium text-sm">
          Verificando tu cuenta institucional…
        </p>
      </div>
    );
  }

  /* ── Pantalla de error ─────────────────────────────────────── */
  return (
    <div className="font-body min-h-screen flex flex-col items-center justify-center bg-surface px-4">
      <div className="w-full max-w-md bg-surface-container-lowest rounded-xl p-10 shadow-ambient flex flex-col items-center gap-6">

        {/* Icono */}
        <div className="w-16 h-16 rounded-full bg-error-container flex items-center justify-center">
          <span className="material-symbols-outlined text-on-error-container text-3xl">
            gpp_bad
          </span>
        </div>

        {/* Título */}
        <h1 className="font-headline font-extrabold text-xl text-on-surface text-center">
          No se pudo iniciar sesión
        </h1>

        {/* Mensaje de error */}
        <div className="flex items-start gap-3 bg-error-container rounded-lg px-4 py-3 w-full">
          <span className="material-symbols-outlined text-on-error-container text-lg mt-0.5 shrink-0">
            error
          </span>
          <p className="font-body text-sm text-on-error-container">{state.status === 'error' ? state.errorMsg : ''}</p>
        </div>

        {/* Aviso de dominio */}
        <div className="flex items-start gap-3 bg-surface-container-low rounded-lg px-4 py-3 w-full">
          <span className="material-symbols-outlined text-primary text-lg mt-0.5 shrink-0">
            info
          </span>
          <p className="font-body text-sm text-on-surface-variant">
            Este sistema es exclusivo para la comunidad de la{' '}
            <span className="font-semibold text-on-surface">
              Universidad Francisco de Paula Santander
            </span>
            . Debes usar tu correo{' '}
            <span className="font-mono font-semibold text-primary">@ufps.edu.co</span>.
          </p>
        </div>

        {/* Botón volver */}
        <button
          type="button"
          onClick={() => navigate('/login/estudiante', { replace: true })}
          className="w-full gradient-primary text-white font-body font-semibold text-sm py-3.5 rounded-xl hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
        >
          <span className="material-symbols-outlined text-lg">arrow_back</span>
          Volver al inicio de sesión
        </button>
      </div>
    </div>
  );
}
