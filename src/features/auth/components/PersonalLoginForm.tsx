import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useAuthStore } from '../../../store/authStore';
import { Mail, LogIn, ChevronLeft } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { authService } from '../services/authService';
import { Alert }         from '../../../components/ui/Alert';
import { Button }        from '../../../components/ui/Button';
import { Card }          from '../../../components/ui/Card';
import { InputField }    from '../../../components/ui/InputField';
import { PasswordField } from './shared/PasswordField';
import { RememberMe }    from './shared/RememberMe';

interface FormData {
  correo: string;
  password: string;
  rememberMe: boolean;
}

interface PersonalLoginFormProps {
  onBack: () => void;
}

export const PersonalLoginForm = ({ onBack }: PersonalLoginFormProps) => {
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError]   = useState(false);

  const clearError = () => setHasError(false);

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
        className="flex items-center gap-1 text-xs font-medium text-gray-400 hover:text-gray-600 transition-colors mb-6"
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

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <InputField
          label="Correo institucional"
          icon={<Mail size={18} />}
          type="email"
          placeholder="usuario@ufps.edu.co"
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
        />

        <RememberMe registration={register('rememberMe')} />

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
    </Card>
  );
};

export default PersonalLoginForm;
