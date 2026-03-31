import { useForm } from 'react-hook-form';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useCrearSeguimiento } from '../hooks/useSeguimiento';
import type { RolSeguimiento } from '../types';
import { toast } from 'react-hot-toast';

interface FormData {
  texto: string;
  rol: RolSeguimiento;
}

export const SeguimientoFormPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const estudianteId = searchParams.get('estudianteId') || '';
  
  const { mutate: crearSeguimiento, isPending } = useCrearSeguimiento();
  
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    defaultValues: {
      rol: 'tutor',
      texto: ''
    }
  });

  const onSubmit = (data: FormData) => {
    if (!estudianteId) {
      toast.error('No se ha especificado un estudiante');
      return;
    }

    crearSeguimiento({
      codigoEstudiante: estudianteId,
      texto: data.texto,
      rol: data.rol
    }, {
      onSuccess: () => {
        toast.success('Seguimiento registrado con éxito');
        navigate(`/alertas/${estudianteId}`);
      },
      onError: () => {
        toast.error('Error al registrar el seguimiento');
      }
    });
  };

  return (
    <div className="max-w-2xl mx-auto p-4">
      <div className="bg-white shadow-md rounded-lg p-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Nuevo Registro de Seguimiento</h1>
        
        <div className="mb-6 p-4 bg-blue-50 rounded-md">
          <p className="text-sm text-blue-700 font-medium">
            Registrando seguimiento para el estudiante código: <span className="font-bold">{estudianteId}</span>
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Rol del Profesional
            </label>
            <select
              {...register('rol', { required: 'El rol es obligatorio' })}
              className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="tutor">Tutor</option>
              <option value="psicologo">Psicólogo</option>
              <option value="coordinador">Coordinador</option>
            </select>
            {errors.rol && <p className="mt-1 text-sm text-red-600">{errors.rol.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Observación / Bitácora
            </label>
            <textarea
              {...register('texto', { 
                required: 'La observación es obligatoria',
                minLength: { value: 10, message: 'La observación debe tener al menos 10 caracteres' },
                maxLength: { value: 2000, message: 'La observación no puede exceder los 2000 caracteres' }
              })}
              rows={6}
              className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              placeholder="Describa las acciones tomadas, compromisos del estudiante o hallazgos..."
            ></textarea>
            {errors.texto && <p className="mt-1 text-sm text-red-600">{errors.texto.message}</p>}
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="px-4 py-2 bg-blue-600 border border-transparent rounded-md text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
            >
              {isPending ? 'Guardando...' : 'Guardar Seguimiento'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SeguimientoFormPage;
