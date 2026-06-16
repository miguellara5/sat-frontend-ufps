import { useForm } from 'react-hook-form';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useCrearSeguimiento } from '../hooks/useSeguimiento';
import type { RolSeguimiento } from '../types';
import { toast } from 'react-hot-toast';
import { Card }       from '../../../components/ui/Card';
import { Button }     from '../../../components/ui/Button';
import { Alert }      from '../../../components/ui/Alert';
import { PageHeader } from '../../../components/layout/PageHeader';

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
    defaultValues: { rol: 'docente', texto: '' },
  });

  const onSubmit = (data: FormData) => {
    if (!estudianteId) {
      toast.error('No se ha especificado un estudiante');
      return;
    }
    crearSeguimiento(
      { codigoEstudiante: estudianteId, texto: data.texto, rol: data.rol },
      {
        onSuccess: () => {
          toast.success('Seguimiento registrado con éxito');
          navigate(`/alertas/${estudianteId}`);
        },
        onError: () => toast.error('Error al registrar el seguimiento'),
      }
    );
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <PageHeader title="Nuevo Registro de Seguimiento" />

      <Card className="p-6">
        {estudianteId && (
          <Alert
            variant="info"
            message={`Registrando seguimiento para el estudiante código: ${estudianteId}`}
            className="mb-6"
          />
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Rol del Profesional
            </label>
            <select
              {...register('rol', { required: 'El rol es obligatorio' })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-400 focus:border-blue-400"
            >
              <option value="docente">Docente</option>
              <option value="psicologo">Psicólogo</option>
              <option value="jefe_de_plan">Jefe de Plan</option>
            </select>
            {errors.rol && <p className="mt-1 text-xs text-red-500">{errors.rol.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Observación / Bitácora
            </label>
            <textarea
              {...register('texto', {
                required: 'La observación es obligatoria',
                minLength: { value: 10, message: 'Mínimo 10 caracteres' },
                maxLength: { value: 2000, message: 'Máximo 2000 caracteres' },
              })}
              rows={6}
              placeholder="Describa las acciones tomadas, compromisos del estudiante o hallazgos..."
              className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-400 focus:border-blue-400 resize-none"
            />
            {errors.texto && <p className="mt-1 text-xs text-red-500">{errors.texto.message}</p>}
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => navigate(-1)}>
              Cancelar
            </Button>
            <Button type="submit" variant="primary" isLoading={isPending}>
              Guardar Seguimiento
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default SeguimientoFormPage;
