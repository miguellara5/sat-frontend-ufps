import { useForm } from 'react-hook-form';
import { useNavigate, Link } from 'react-router-dom';
import { useState } from 'react';
import { CreditCard, User, LogIn, ChevronLeft } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { authService } from '../services/authService';
import { Alert }              from '../../../components/ui/Alert';
import { Button }             from '../../../components/ui/Button';
import { Card }               from '../../../components/ui/Card';
import { InputField }         from '../../../components/ui/InputField';
import { PasswordField }      from './shared/PasswordField';
import { RememberMe }         from './shared/RememberMe';
import { GoogleLoginButton }  from './shared/GoogleLoginButton';

interface FormData {
  codigo: string;
  documento: string;
  password: string;
  rememberMe: boolean;
}

type AlertType = 'credentials' | 'google_no_client' | null;

interface EstudianteLoginFormProps {
  onBack: () => void;
}

function redirectToGoogle() {
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined;
  if (!clientId) {
    return false;
  }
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

export const EstudianteLoginForm = ({ onBack }: EstudianteLoginFormProps) => {
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [alertType, setAlertType] = useState<AlertType>(null);

  const clearError = () => { if (alertType === 'credentials') setAlertType(null); };
  const fieldError = alertType === 'credentials';

  const onSubmit = async (data: FormData) => {
    setIsLoading(true);
    setAlertType(null);
    try {
      await authService.loginEstudiante(data.codigo, data.documento, data.password);
      toast.success('¡Bienvenido al sistema SAT!');
      navigate('/perfil');
    } catch {
      setAlertType('credentials');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    const started = redirectToGoogle();
    if (!started) {
      setAlertType('google_no_client');
    }
  };

  return (
    <Card className="w-full max-w-md px-8 py-8">
      <button
        type="button"
        onClick={onBack}
        className="flex items-center gap-1 text-xs font-medium text-gray-400 hover:text-gray-600 transition-colors mb-6"
      >
        <ChevronLeft size={15} />
        Cambiar rol
      </button>

      {alertType === 'credentials' && (
        <Alert
          variant="error"
          title="Credenciales incorrectas"
          message="El código, documento o contraseña no coinciden. Verifique sus datos e intente de nuevo."
          className="mb-5"
        />
      )}
      {alertType === 'google_no_client' && (
        <Alert
          variant="warning"
          title="Acceso restringido"
          message="El inicio con Google solo está disponible para cuentas institucionales @ufps.edu.co."
          className="mb-5"
        />
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <InputField
          label="Código"
          icon={<CreditCard size={18} />}
          placeholder="1234567"
          hasError={fieldError}
          error={errors.codigo?.message}
          {...register('codigo', { required: 'El código es obligatorio' })}
          onChange={clearError}
        />

        <InputField
          label="Documento"
          icon={<User size={18} />}
          placeholder="1234567890"
          hasError={fieldError}
          error={errors.documento?.message}
          {...register('documento', { required: 'El documento es obligatorio' })}
          onChange={clearError}
        />

        <PasswordField
          registration={register('password', { required: 'La contraseña es obligatoria' })}
          error={errors.password?.message}
          hasError={fieldError}
          onClearError={clearError}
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

      <div className="mt-5 p-4 rounded-xl border border-blue-200 bg-blue-50">
        <p className="text-xs text-blue-700 leading-relaxed">
          <span className="font-semibold">¿Es tu primera vez?</span> Si es la primera vez que ingresas al sistema, deberás hacerlo a través de{' '}
          <span className="font-semibold">Iniciar sesión con Google</span> usando tu correo institucional. El sistema te pedirá crear una contraseña justo después de ese primer ingreso.
        </p>
      </div>
    </Card>
  );
};

export default EstudianteLoginForm;
