import { useForm } from 'react-hook-form';
import type { FiltrosAlertas as IFiltrosAlertas } from '../types/index';

interface FiltrosAlertasProps {
  filtros: IFiltrosAlertas;
  onChange: (filtros: IFiltrosAlertas) => void;
}

export const FiltrosAlertas = ({ onChange }: FiltrosAlertasProps) => {
  const { register, handleSubmit, reset } = useForm<IFiltrosAlertas>();

  const onSubmit = (data: IFiltrosAlertas) => {
    onChange(data);
  };

  const handleReset = () => {
    reset();
    onChange({});
  };

  return (
    <form 
      onSubmit={handleSubmit(onSubmit)} 
      className="bg-white p-6 rounded-lg shadow-sm mb-6 flex flex-wrap gap-4 items-end border border-gray-100"
    >
      <div className="flex-1 min-w-[200px]">
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Búsqueda</label>
        <input 
          {...register('busqueda')}
          placeholder="Nombre, programa..."
          className="w-full text-sm border border-gray-300 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Riesgo</label>
        <select 
          {...register('nivelRiesgo')}
          className="text-sm border border-gray-300 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="">Todos</option>
          <option value="Bajo">Bajo</option>
          <option value="Medio">Medio</option>
          <option value="Alto">Alto</option>
        </select>
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Programa</label>
        <select 
          {...register('programa')}
          className="text-sm border border-gray-300 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="">Todos los programas</option>
          <option value="2002">Ingeniería de Sistemas (2002)</option>
        </select>
      </div>

      <div className="flex gap-2">
        <button 
          type="submit"
          className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2 rounded-md transition-colors"
        >
          Filtrar
        </button>
        <button 
          type="button"
          onClick={handleReset}
          className="bg-gray-100 hover:bg-gray-200 text-gray-600 text-sm font-semibold px-4 py-2 rounded-md transition-colors"
        >
          Limpiar
        </button>
      </div>
    </form>
  );
};

export default FiltrosAlertas;
