import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Eye, EyeOff, KeyRound, Lock, Save } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { Card } from '../../../components/ui/Card';
import { Alert } from '../../../components/ui/Alert';
import { Button } from '../../../components/ui/Button';
import { InputField } from '../../../components/ui/InputField';
import { perfilService } from '../../perfil/services/perfilService';

interface PasswordFormData {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export const CambiarContrasenaCard = () => {
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<PasswordFormData>();

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [pwLoading, setPwLoading] = useState(false);
  const [pwError, setPwError] = useState<string | null>(null);
  const [pwSuccess, setPwSuccess] = useState(false);

  const newPassword = watch('newPassword', '');

  const onChangePassword = async (data: PasswordFormData) => {
    setPwLoading(true);
    setPwError(null);
    setPwSuccess(false);
    try {
      await perfilService.changePassword({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      });
      setPwSuccess(true);
      reset();
      toast.success('Contraseña actualizada correctamente');
    } catch (err: unknown) {
      const status = (err as { response?: { status?: number } })?.response?.status;
      if (status === 404) {
        setPwError(
          'El cambio de contraseña no está disponible en este momento. Contacte al administrador.',
        );
      } else if (status === 401 || status === 400) {
        setPwError('La contraseña actual es incorrecta.');
      } else {
        setPwError('No se pudo actualizar la contraseña. Intente nuevamente.');
      }
    } finally {
      setPwLoading(false);
    }
  };

  return (
    <section data-testid="student-change-password-section">
      <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3 flex items-center gap-2">
        <Lock size={15} />
        Cambiar contraseña
      </h2>

      <Card className="p-6 border border-gray-100 shadow-sm space-y-4">
        <p className="text-xs text-gray-500">
          Ingrese su contraseña actual y luego la nueva contraseña. Mínimo 8 caracteres.
        </p>

        {pwError && (
          <Alert variant="error" title="Error al cambiar contraseña" message={pwError} />
        )}
        {pwSuccess && (
          <Alert
            variant="success"
            title="Contraseña actualizada"
            message="Su contraseña fue cambiada exitosamente."
          />
        )}

        <form onSubmit={handleSubmit(onChangePassword)} className="space-y-4 max-w-sm" noValidate>
          <InputField
            id="student-current-password"
            label="Contraseña actual"
            icon={<KeyRound size={16} />}
            type={showCurrent ? 'text' : 'password'}
            placeholder="••••••••"
            error={errors.currentPassword?.message}
            hasError={Boolean(errors.currentPassword)}
            rightElement={
              <button
                type="button"
                aria-label="Mostrar contraseña actual"
                onClick={() => setShowCurrent((prev) => !prev)}
                tabIndex={-1}
              >
                {showCurrent ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            }
            {...register('currentPassword', { required: 'Ingrese su contraseña actual' })}
          />

          <InputField
            id="student-new-password"
            label="Nueva contraseña"
            icon={<KeyRound size={16} />}
            type={showNew ? 'text' : 'password'}
            placeholder="Mínimo 8 caracteres"
            error={errors.newPassword?.message}
            hasError={Boolean(errors.newPassword)}
            rightElement={
              <button
                type="button"
                aria-label="Mostrar nueva contraseña"
                onClick={() => setShowNew((prev) => !prev)}
                tabIndex={-1}
              >
                {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            }
            {...register('newPassword', {
              required: 'Ingrese la nueva contraseña',
              minLength: { value: 8, message: 'Mínimo 8 caracteres' },
              validate: (val) =>
                val !== watch('currentPassword') ||
                'La nueva contraseña no puede ser igual a la actual',
            })}
          />

          <InputField
            id="student-confirm-password"
            label="Confirmar nueva contraseña"
            icon={<KeyRound size={16} />}
            type={showConfirm ? 'text' : 'password'}
            placeholder="Repita la nueva contraseña"
            error={errors.confirmPassword?.message}
            hasError={Boolean(errors.confirmPassword)}
            rightElement={
              <button
                type="button"
                aria-label="Mostrar confirmación de contraseña"
                onClick={() => setShowConfirm((prev) => !prev)}
                tabIndex={-1}
              >
                {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            }
            {...register('confirmPassword', {
              required: 'Confirme la nueva contraseña',
              validate: (val) => val === newPassword || 'Las contraseñas no coinciden',
            })}
          />

          <Button
            type="submit"
            variant="danger"
            size="md"
            isLoading={pwLoading}
            leftIcon={<Save size={16} />}
          >
            Guardar contraseña
          </Button>
        </form>
      </Card>
    </section>
  );
};

export default CambiarContrasenaCard;
