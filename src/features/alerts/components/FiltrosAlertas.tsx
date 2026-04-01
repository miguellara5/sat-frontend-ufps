import { useForm } from 'react-hook-form';
import { Button } from '../../../components/ui/Button';
import { Search, SlidersHorizontal } from 'lucide-react';
import type { FiltrosAlertas as IFiltrosAlertas } from '../types/index';

interface FiltrosAlertasProps {
  filtros: IFiltrosAlertas;
  onChange: (filtros: IFiltrosAlertas) => void;
}

export const FiltrosAlertas = ({ onChange }: FiltrosAlertasProps) => {
  const { register, handleSubmit, reset } = useForm<IFiltrosAlertas>();

  const onSubmit = (data: IFiltrosAlertas) => onChange(data);

  const handleReset = () => {
    reset();
    onChange({});
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex flex-wrap gap-4 items-end"
    >
      <div className="flex-1 min-w-[200px]">
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
          Búsqueda
        </label>
        <div className="flex items-center border border-gray-300 rounded-lg px-3 py-2 gap-2 focus-within:border-blue-400 focus-within:ring-1 focus-within:ring-blue-300 transition-all">
          <Search size={16} className="text-gray-400 shrink-0" />
          <input
            {...register('busqueda')}
            placeholder="Nombre, código, programa..."
            className="flex-1 outline-none text-sm text-gray-700 placeholder-gray-400 bg-transparent"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
          Riesgo
        </label>
        <select
          {...register('nivelRiesgo')}
          className="text-sm border border-gray-300 rounded-lg px-3 py-2 text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-400 focus:border-blue-400"
        >
          <option value="">Todos</option>
          <option value="Alto">Alto</option>
          <option value="Medio">Medio</option>
          <option value="Bajo">Bajo</option>
        </select>
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
          Programa
        </label>
        <select
          {...register('programa')}
          className="text-sm border border-gray-300 rounded-lg px-3 py-2 text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-400 focus:border-blue-400"
        >
          <option value="">Todos los programas</option>
          <option value="2002">Ingeniería de Sistemas (2002)</option>
        </select>
      </div>

      <div className="flex gap-2">
        <Button type="submit" variant="primary" leftIcon={<SlidersHorizontal size={15} />}>
          Filtrar
        </Button>
        <Button type="button" variant="ghost" onClick={handleReset}>
          Limpiar
        </Button>
      </div>
    </form>
  );
};

export default FiltrosAlertas;
