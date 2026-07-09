import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/authService';
import { useAuthStore } from '../../../store/authStore';
import { toast } from 'react-hot-toast';

/**
 * URI de redirección - debe coincidir EXACTAMENTE con la registrada
 * en Google Cloud Console y con la que se usó al iniciar el flujo OAuth.
 */
const REDIRECT_URI = `${window.location.origin}/login/estudiante/google-callback`;

type State =
  | { status: 'loading' }
  | { status: 'error'; errorMsg: string };

const MENSAJES: Record<string, string> = {
  access_denied: 'Cancelaste el inicio de sesión con Google.',
  'Dominio de correo no permitido':
    'Solo se permiten correos institucionales @ufps.edu.co. Usa tu cuenta universitaria.',
  'Usuario no registrado':
    'Tu correo @ufps.edu.co no está registrado en el sistema SAT. Contacta al administrador.',
  'Usuario bloqueado': 'Tu cuenta está bloqueada. Contacta al administrador del sistema.',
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
  if (errorParam) return { status: 'error', errorMsg: mensajeAmigable(errorParam) };
  if (!code) return { status: 'error', errorMsg: 'No se recibió el código de autorización de Google.' };
  return { status: 'loading' };
}

export default function GoogleCallbackPage() {
  const navigate = useNavigate();
  const [state, setState] = useState<State>(resolveInitialState);
  const procesado = useRef(false);
  const code = new URLSearchParams(window.location.search).get('code');

  useEffect(() => {
    if (state.status !== 'loading') return;
    if (procesado.current) return;
    procesado.current = true;

    authService
      .loginWithGoogle(code!, REDIRECT_URI)
      .then(() => {
        const requiresPasswordSetup = useAuthStore.getState().user?.requiresPasswordSetup;
        if (requiresPasswordSetup) {
          toast.success('¡Bienvenido! Primero crea tu contraseña.');
          navigate('/crear-contrasena', { replace: true });
          return;
        }
        toast.success('¡Bienvenido al sistema SAT!');
        navigate('/', { replace: true });
      })
      .catch((err) => {
        const msg: string =
          err?.response?.data?.message ?? err?.message ?? 'Error desconocido';
        setState({ status: 'error', errorMsg: mensajeAmigable(msg) });
      });
  }, [navigate, code, state.status]);

  if (state.status === 'loading') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-6 bg-white">
        <div className="w-14 h-14 rounded-full border-4 border-gray-200 border-t-red-600 animate-spin" />
        <p className="text-gray-500 font-medium text-sm">Verificando tu cuenta institucional…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white px-4">
      <div className="w-full max-w-md bg-white rounded-xl p-10 shadow-lg flex flex-col items-center gap-6 border border-gray-100">
        <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center">
          <span className="text-red-600 text-3xl">✕</span>
        </div>

        <h1 className="font-bold text-xl text-gray-800 text-center">No se pudo iniciar sesión</h1>

        <div className="flex items-start gap-3 bg-red-50 rounded-lg px-4 py-3 w-full">
          <p className="text-sm text-red-700">
            {state.status === 'error' ? state.errorMsg : ''}
          </p>
        </div>

        <div className="flex items-start gap-3 bg-gray-50 rounded-lg px-4 py-3 w-full">
          <p className="text-sm text-gray-600">
            Este sistema es exclusivo para la comunidad de la{' '}
            <span className="font-semibold text-gray-800">
              Universidad Francisco de Paula Santander
            </span>
            . Debes usar tu correo{' '}
            <span className="font-mono font-semibold text-red-700">@ufps.edu.co</span>.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('/login', { replace: true })}
          className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold text-sm py-3.5 rounded-xl transition-colors flex items-center justify-center gap-2"
        >
          ← Volver al inicio de sesión
        </button>
      </div>
    </div>
  );
}
