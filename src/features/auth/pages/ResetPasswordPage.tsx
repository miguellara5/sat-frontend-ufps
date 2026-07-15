import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { KeyRound, Save, ChevronLeft, ShieldAlert } from 'lucide-react';
import { authService } from '../services/authService';
import { Alert }      from '../../../components/ui/Alert';
import { Button }     from '../../../components/ui/Button';
import { Card }       from '../../../components/ui/Card';
import { InputField } from '../../../components/ui/InputField';

interface FormData {
  newPassword: string;
  confirmPassword: string;
}

export const ResetPasswordPage = () => {
  const navigate = useNavigate();
  const token = new URLSearchParams(window.location.search).get('token');

  const { register, handleSubmit, watch, formState: { errors } } = useForm<FormData>();
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg]   = useState<string | null>(null);
  const newPassword = watch('newPassword', '');

  if (!token) {
    return (
      <Card className="w-full max-w-md px-8 py-10 flex flex-col items-center text-center gap-4">
        <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center">
          <ShieldAlert size={28} className="text-red-600" />
        </div>
        <h1 className="font-bold text-lg text-gray-800">Enlace inválido</h1>
        <p className="text-sm text-gray-500">
          El enlace de restablecimiento no es válido. Solicita uno nuevo desde la pantalla de inicio de sesión.
        </p>
        <Link to="/recuperar-contrasena" className="mt-2 text-sm font-semibold" style={{ color: '#C0392B' }}>
          Solicitar nuevo enlace
        </Link>
      </Card>
    );
  }

  const onSubmit = async (data: FormData) => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      await authService.resetPassword(token, data.newPassword);
      toast.success('Contraseña actualizada. Ya puedes iniciar sesión.');
      navigate('/login', { replace: true });
    } catch (err: unknown) {
      const status = (err as { response?: { status?: number } })?.response?.status;
      if (status === 400) {
        setErrorMsg('El enlace ya no es válido o ha expirado. Solicita uno nuevo.');
      } else {
        setErrorMsg('No se pudo restablecer la contraseña. Intenta nuevamente.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md px-8 py-8">
      <Link
        to="/login"
        className="flex items-center gap-1 text-xs font-medium text-gray-400 hover:text-gray-600 transition-colors mb-6"
      >
        <ChevronLeft size={15} />
        Volver a iniciar sesión
      </Link>

      <h1 className="font-bold text-lg text-gray-800 mb-1">Crea una nueva contraseña</h1>
      <p className="text-sm text-gray-500 mb-6">Mínimo 8 caracteres.</p>

      {errorMsg && <Alert variant="error" title="Error" message={errorMsg} className="mb-5" />}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <InputField
          label="Nueva contraseña"
          icon={<KeyRound size={18} />}
          type="password"
          placeholder="Mínimo 8 caracteres"
          error={errors.newPassword?.message}
          hasError={!!errors.newPassword}
          {...register('newPassword', {
            required: 'Ingrese la nueva contraseña',
            minLength: { value: 8, message: 'Mínimo 8 caracteres' },
          })}
        />

        <InputField
          label="Confirmar nueva contraseña"
          icon={<KeyRound size={18} />}
          type="password"
          placeholder="Repita la nueva contraseña"
          error={errors.confirmPassword?.message}
          hasError={!!errors.confirmPassword}
          {...register('confirmPassword', {
            required: 'Confirme la nueva contraseña',
            validate: (val) => val === newPassword || 'Las contraseñas no coinciden',
          })}
        />

        <Button
          type="submit"
          variant="danger"
          size="lg"
          isLoading={isLoading}
          leftIcon={<Save size={16} />}
          className="w-full"
        >
          Restablecer contraseña
        </Button>
      </form>
    </Card>
  );
};

export default ResetPasswordPage;
