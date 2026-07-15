import { useForm } from 'react-hook-form';
import { useNavigate, Link } from 'react-router-dom';
import { useState } from 'react';
import { useAuthStore } from '../../../store/authStore';
import { Mail, LogIn, ChevronLeft, Info } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { authService } from '../services/authService';
import { Alert }         from '../../../components/ui/Alert';
import { Button }        from '../../../components/ui/Button';
import { Card }          from '../../../components/ui/Card';
import { InputField }    from '../../../components/ui/InputField';
import { PasswordField } from './shared/PasswordField';
import { RememberMe }    from './shared/RememberMe';
import { GoogleLoginButton } from './shared/GoogleLoginButton';

interface FormData {
  correo: string;
  password: string;
  rememberMe: boolean;
}

interface PersonalLoginFormProps {
  onBack: () => void;
}

function redirectToGoogle() {
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined;
  if (!clientId) return false;
  const redirectUri = `${window.location.origin}/login/estudiante/google-callback`;
  const params = new URLSearchParams({
    client_id:     clientId,
    redirect_uri:  redirectUri,
    response_type: 'code',
    scope:         'openid email profile',
    access_type:   'offline',
    prompt:        'select_account',
  });
  window.location.href = `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  return true;
}

export const PersonalLoginForm = ({ onBack }: PersonalLoginFormProps) => {
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError]   = useState(false);
  const [googleWarning, setGoogleWarning] = useState(false);

  const clearError = () => setHasError(false);

  const handleGoogleLogin = () => {
    if (!redirectToGoogle()) setGoogleWarning(true);
  };

  const onSubmit = async (data: FormData) => {
    setIsLoading(true);
    setHasError(false);
    try {
      await authService.loginPersonal(data.correo, data.password);
      toast.success('¡Bienvenido al sistema SAT!');
      const rol = useAuthStore.getState().user?.rol ?? '';
      if (rol === 'DOCENTE')           navigate('/materias');
      else if (rol === 'JEFE_DE_PLAN') navigate('/director/inicio');
      else if (rol === 'PSICOLOGO')    navigate('/dashboard');
      else if (rol === 'MEDICO')       navigate('/medico');
      else if (rol === 'VICERRECTOR')  navigate('/facultades');
      else                             navigate('/perfil');
    } catch {
      setHasError(true);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md px-8 py-8">
      <button
        type="button"
        onClick={onBack}
        className="-ml-2 mb-4 flex items-center gap-1 text-xs font-medium text-gray-400 hover:text-gray-600 transition-colors px-2 py-2 rounded-lg hover:bg-gray-50"
      >
        <ChevronLeft size={15} />
        Cambiar rol
      </button>

      {hasError && (
        <Alert
          variant="error"
          title="Credenciales incorrectas"
          message="El correo o contraseña no son válidos. Verifique sus datos e intente de nuevo."
          className="mb-5"
        />
      )}
      {googleWarning && (
        <Alert
          variant="warning"
          title="Acceso restringido"
          message="El inicio con Google solo está disponible para cuentas institucionales @ufps.edu.co."
          className="mb-5"
        />
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <InputField
          label="Correo institucional"
          icon={<Mail size={18} />}
          type="email"
          placeholder="usuario@ufps.edu.co"
          autoComplete="username"
          hasError={hasError}
          error={errors.correo?.message}
          {...register('correo', {
            required: 'El correo es obligatorio',
            pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Ingrese un correo válido' },
            onChange: clearError,
          })}
        />

        <PasswordField
          registration={register('password', { required: 'La contraseña es obligatoria' })}
          error={errors.password?.message}
          hasError={hasError}
          onClearError={clearError}
          autoComplete="current-password"
        />

        <div className="flex items-center justify-between">
          <RememberMe registration={register('rememberMe')} />
          <Link
            to="/recuperar-contrasena"
            className="text-xs font-medium hover:underline"
            style={{ color: '#C0392B' }}
          >
            ¿Olvidaste tu contraseña?
          </Link>
        </div>

        <Button
          type="submit"
          variant="danger"
          size="lg"
          isLoading={isLoading}
          leftIcon={<LogIn size={18} />}
          className="w-full"
        >
          Iniciar Sesión
        </Button>
      </form>

      <GoogleLoginButton onClick={handleGoogleLogin} />

      <div className="mt-5 flex items-start gap-2 p-3 rounded-xl border border-blue-200 bg-blue-50">
        <Info size={14} className="text-blue-500 shrink-0 mt-0.5" />
        <p className="text-xs text-blue-700 leading-snug">
          <span className="font-semibold">¿Primera vez?</span> Ingresa con Google usando tu correo institucional; te pediremos crear tu contraseña justo después.
        </p>
      </div>
    </Card>
  );
};

export default PersonalLoginForm;
