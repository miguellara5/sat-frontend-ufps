import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { KeyRound, Save, ShieldCheck } from 'lucide-react';
import { useAuthStore } from '../../../store/authStore';
import { perfilService } from '../../perfil/services/perfilService';
import { authService } from '../services/authService';
import { Alert }      from '../../../components/ui/Alert';
import { Button }     from '../../../components/ui/Button';
import { Card }       from '../../../components/ui/Card';
import { InputField } from '../../../components/ui/InputField';
import logoUFPS from '../../../assets/Logo-vertical.png';

interface FormData {
  newPassword: string;
  confirmPassword: string;
}

/**
 * Paso obligatorio tras el primer inicio de sesión con Google: el usuario
 * (estudiante o docente) todavía no tiene una contraseña propia en el sistema
 * y debe crear una antes de continuar navegando por el SAT.
 */
export const CrearContrasenaPage = () => {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const { register, handleSubmit, watch, formState: { errors } } = useForm<FormData>();
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg]   = useState<string | null>(null);
  const newPassword = watch('newPassword', '');

  const onSubmit = async (data: FormData) => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      await perfilService.changePassword({ newPassword: data.newPassword });
      toast.success('¡Contraseña creada correctamente!');
      navigate('/', { replace: true });
    } catch {
      setErrorMsg('No se pudo crear la contraseña. Intenta nuevamente.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    await authService.logout();
    navigate('/login', { replace: true });
  };

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-4 py-10"
      style={{ backgroundColor: '#FDF0EF' }}
    >
      <img src={logoUFPS} alt="UFPS" className="h-24 object-contain mb-6" />

      <Card className="w-full max-w-md px-8 py-8">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center shrink-0">
            <ShieldCheck size={20} className="text-red-600" />
          </div>
          <h1 className="font-bold text-lg text-gray-800">Crea tu contraseña</h1>
        </div>
        <p className="text-sm text-gray-500 mb-6">
          {user?.nombre ? `Hola, ${user.nombre.split(' ')[0]}. ` : ''}
          Como es tu primer ingreso con Google, necesitas crear una contraseña para tu cuenta del
          Sistema de Alertas Tempranas. La podrás usar para iniciar sesión sin Google la próxima vez.
        </p>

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
              required: 'Ingrese una contraseña',
              minLength: { value: 8, message: 'Mínimo 8 caracteres' },
            })}
          />

          <InputField
            label="Confirmar contraseña"
            icon={<KeyRound size={18} />}
            type="password"
            placeholder="Repita la contraseña"
            error={errors.confirmPassword?.message}
            hasError={!!errors.confirmPassword}
            {...register('confirmPassword', {
              required: 'Confirme la contraseña',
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
            Crear contraseña y continuar
          </Button>
        </form>

        <button
          type="button"
          onClick={handleLogout}
          className="w-full text-center text-xs text-gray-400 hover:text-gray-600 mt-5 transition-colors"
        >
          Cerrar sesión
        </button>
      </Card>
    </div>
  );
};

export default CrearContrasenaPage;
