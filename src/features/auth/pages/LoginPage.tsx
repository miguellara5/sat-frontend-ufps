import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/authService';
import { toast } from 'react-hot-toast';
import { useState } from 'react';

export const LoginPage = () => {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  const onSubmit = async (data: Record<string, string>) => {
    setIsLoading(true);
    try {
      await authService.login(data.username, data.password);
      toast.success('¡Bienvenido al sistema SAT!');
      navigate('/alertas');
    } catch {
      toast.error('Credenciales inválidas o error de conexión');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8">
        <h2 className="text-3xl font-bold text-center text-slate-800 mb-2">Iniciar Sesión</h2>
        <p className="text-center text-gray-500 mb-8 text-sm">Sistema de Alertas Tempranas (SAT)</p>
        
        <form onSubmit={handleSubmit((data) => onSubmit(data as Record<string, string>))} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700">Usuario o Correo</label>
            <input 
              type="text"
              {...register('username', { required: 'El usuario es obligatorio' })}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500" 
              placeholder="juan.perez o admin@sat.edu.co"
            />
            {errors.username && <span className="text-xs text-red-500">{errors.username.message as string}</span>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Contraseña</label>
            <input 
              type="password"
              {...register('password', { required: 'La contraseña es obligatoria' })}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500" 
              placeholder="••••••••"
            />
            {errors.password && <span className="text-xs text-red-500">{errors.password.message as string}</span>}
          </div>
          
          <button 
            type="submit"
            disabled={isLoading}
            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
          >
            {isLoading ? 'Entrando...' : 'Entrar'}
          </button>
        </form>

        <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-100">
          <p className="text-xs text-blue-700 font-medium">Modo Demo / Sin API:</p>
          <p className="text-xs text-blue-600 mt-1">Usa: <span className="font-bold">admin</span> / <span className="font-bold">admin123</span></p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
