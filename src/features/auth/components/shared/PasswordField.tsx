import { useState } from 'react';
import { KeyRound, Eye, EyeOff } from 'lucide-react';
import type { UseFormRegisterReturn } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { InputField } from '../../../../components/ui/InputField';

interface PasswordFieldProps {
  registration: UseFormRegisterReturn;
  error?: string;
  hasError?: boolean;
  onClearError?: () => void;
  showForgotLink?: boolean;
  label?: string;
}

export const PasswordField = ({
  registration,
  error,
  hasError,
  onClearError,
  showForgotLink = true,
  label = 'Contraseña',
}: PasswordFieldProps) => {
  const [show, setShow] = useState(false);
  const { ref, onChange: regOnChange, ...restReg } = registration;

  return (
    <InputField
      ref={ref}
      label={label}
      icon={<KeyRound size={18} />}
      type={show ? 'text' : 'password'}
      placeholder="••••••••"
      hasError={hasError}
      error={error}
      labelSuffix={
        showForgotLink ? (
          <Link to="/recuperar-contrasena" className="text-xs font-medium" style={{ color: '#C0392B' }}>
            ¿Olvidó su contraseña?
          </Link>
        ) : undefined
      }
      rightElement={
        <button
          type="button"
          onClick={() => setShow(!show)}
          className="transition-colors hover:text-gray-600"
          tabIndex={-1}
        >
          {show ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      }
      onChange={(e) => {
        regOnChange(e);
        onClearError?.();
      }}
      {...restReg}
    />
  );
};

export default PasswordField;
