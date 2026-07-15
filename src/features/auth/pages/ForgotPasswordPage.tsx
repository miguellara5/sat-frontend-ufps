import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { Mail, Send, ChevronLeft, MailCheck } from 'lucide-react';
import { authService } from '../services/authService';
import { Alert }      from '../../../components/ui/Alert';
import { Button }     from '../../../components/ui/Button';
import { Card }       from '../../../components/ui/Card';
import { InputField } from '../../../components/ui/InputField';

interface FormData {
  email: string;
}

export const ForgotPasswordPage = () => {
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>();
  const [isLoading, setIsLoading] = useState(false);
  const [sent, setSent]           = useState(false);
  const [errorMsg, setErrorMsg]   = useState<string | null>(null);

  const onSubmit = async (data: FormData) => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      await authService.forgotPassword(data.email);
      // Por seguridad, siempre mostramos el mismo mensaje exista o no la cuenta.
      setSent(true);
    } catch {
      setErrorMsg('No se pudo procesar la solicitud. Intente nuevamente en unos minutos.');
    } finally {
      setIsLoading(false);
    }
  };

  if (sent) {
    return (
      <Card className="w-full max-w-md px-8 py-10 flex flex-col items-center text-center gap-4">
        <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
          <MailCheck size={28} className="text-green-600" />
        </div>
        <h1 className="font-bold text-lg text-gray-800">Revisa tu correo</h1>
        <p className="text-sm text-gray-500">
          Si existe una cuenta asociada a ese correo, te enviamos un enlace para restablecer tu
          contraseña. El enlace es válido durante 30 minutos.
        </p>
        <Link
          to="/login"
          className="mt-2 text-sm font-semibold flex items-center gap-1"
          style={{ color: '#C0392B' }}
        >
          <ChevronLeft size={15} />
          Volver a iniciar sesión
        </Link>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-md px-8 py-8">
      <Link
        to="/login"
        className="flex items-center gap-1 text-xs font-medium text-gray-400 hover:text-gray-600 transition-colors mb-6"
      >
        <ChevronLeft size={15} />
        Volver a iniciar sesión
      </Link>

      <h1 className="font-bold text-lg text-gray-800 mb-1">¿Olvidaste tu contraseña?</h1>
      <p className="text-sm text-gray-500 mb-6">
        Ingresa tu correo institucional y te enviaremos un enlace para restablecer tu contraseña.
      </p>

      {errorMsg && (
        <Alert variant="error" title="Error" message={errorMsg} className="mb-5" />
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <InputField
          label="Correo institucional"
          icon={<Mail size={18} />}
          type="email"
          placeholder="usuario@ufps.edu.co"
          error={errors.email?.message}
          hasError={!!errors.email}
          {...register('email', {
            required: 'El correo es obligatorio',
            pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Ingrese un correo válido' },
          })}
        />

        <Button
          type="submit"
          variant="danger"
          size="lg"
          isLoading={isLoading}
          leftIcon={<Send size={16} />}
          className="w-full"
        >
          Enviar enlace de recuperación
        </Button>
      </form>
    </Card>
  );
};

export default ForgotPasswordPage;
