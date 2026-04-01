import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/authService';
import { toast } from 'react-hot-toast';
import { useState } from 'react';
import logoUFPS from '../../../assets/Logo-vertical.png';
import { CreditCard, User, KeyRound, Eye, EyeOff, LogIn } from 'lucide-react';

type LoginFormData = {
  codigo: string;
  documento: string;
  password: string;
  rememberMe: boolean;
};

const GoogleIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 48 48">
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
    <path fill="none" d="M0 0h48v48H0z"/>
  </svg>
);

export const LoginPage = () => {
  const { register, handleSubmit, formState: { errors } } = useForm<LoginFormData>();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true);
    try {
      await authService.login(data.codigo, data.password);
      toast.success('¡Bienvenido al sistema SAT!');
      navigate('/alertas');
    } catch {
      toast.error('Credenciales inválidas o error de conexión');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: '#FDF0EF' }}>
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-10">
        {/* Logo */}
        <img
          src={logoUFPS}
          alt="Universidad Francisco de Paula Santander"
          className="h-28 object-contain mb-6"
        />

        {/* Title */}
        <h1 className="text-2xl font-bold text-center mb-8" style={{ color: '#C0392B' }}>
          Sistema de Alertas Tempranas<br />(SAT)
        </h1>

        {/* Card */}
        <div className="w-full max-w-md bg-white rounded-2xl shadow-md px-8 py-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* Código */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Código</label>
              <div className="flex items-center border border-gray-300 rounded-lg px-3 py-2.5 gap-2 focus-within:border-red-400 focus-within:ring-1 focus-within:ring-red-300 transition-all">
                <span className="text-gray-400 shrink-0"><CreditCard size={18} /></span>
                <input
                  type="text"
                  {...register('codigo', { required: 'El código es obligatorio' })}
                  placeholder="1234567"
                  className="flex-1 outline-none text-sm text-gray-700 bg-transparent placeholder-gray-400"
                />
              </div>
              {errors.codigo && <span className="text-xs text-red-500 mt-1 block">{errors.codigo.message}</span>}
            </div>

            {/* Documento */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Documento</label>
              <div className="flex items-center border border-gray-300 rounded-lg px-3 py-2.5 gap-2 focus-within:border-red-400 focus-within:ring-1 focus-within:ring-red-300 transition-all">
                <span className="text-gray-400 shrink-0"><User size={18} /></span>
                <input
                  type="text"
                  {...register('documento', { required: 'El documento es obligatorio' })}
                  placeholder="1234567890"
                  className="flex-1 outline-none text-sm text-gray-700 bg-transparent placeholder-gray-400"
                />
              </div>
              {errors.documento && <span className="text-xs text-red-500 mt-1 block">{errors.documento.message}</span>}
            </div>

            {/* Contraseña */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-sm font-medium text-gray-700">Contraseña</label>
                <a href="#" className="text-xs font-medium" style={{ color: '#C0392B' }}>
                  ¿Olvidó su contraseña?
                </a>
              </div>
              <div className="flex items-center border border-gray-300 rounded-lg px-3 py-2.5 gap-2 focus-within:border-red-400 focus-within:ring-1 focus-within:ring-red-300 transition-all">
                <span className="text-gray-400 shrink-0"><KeyRound size={18} /></span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  {...register('password', { required: 'La contraseña es obligatoria' })}
                  placeholder="••••••••"
                  className="flex-1 outline-none text-sm text-gray-700 bg-transparent placeholder-gray-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-gray-400 hover:text-gray-600 shrink-0 transition-colors"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && <span className="text-xs text-red-500 mt-1 block">{errors.password.message}</span>}
            </div>

            {/* Remember me */}
            <div className="flex items-center gap-2">
              <input
                id="rememberMe"
                type="checkbox"
                {...register('rememberMe')}
                className="w-4 h-4 rounded border-gray-300 accent-red-600"
              />
              <label htmlFor="rememberMe" className="text-sm text-gray-600 cursor-pointer">
                Recordar mis datos
              </label>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-lg text-white font-semibold text-sm transition-opacity disabled:opacity-60"
              style={{ backgroundColor: '#C0392B' }}
            >
              <LogIn size={18} />
              {isLoading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-3 my-5">
            <div className="flex-1 h-px bg-gray-200" />
            <span className="text-sm text-gray-400">o</span>
            <div className="flex-1 h-px bg-gray-200" />
          </div>

          {/* Google login */}
          <button
            type="button"
            className="w-full flex items-center justify-center gap-3 py-3 rounded-lg border border-gray-200 bg-gray-50 hover:bg-gray-100 text-sm font-medium text-gray-700 transition-colors"
          >
            <GoogleIcon />
            Iniciar sesión con Google
          </button>
        </div>
      </div>

      {/* Footer */}
      <footer className="py-4 px-6">
        <p className="text-sm font-semibold text-gray-800">SAT UFPS</p>
        <p className="text-xs text-gray-500">© 2026 Universidad Francisco de Paula Santander. Todos los derechos reservados.</p>
      </footer>
    </div>
  );
};

export default LoginPage;
