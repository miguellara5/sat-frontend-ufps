import { useState } from 'react';
import { useAlertas } from '../hooks/useAlertas';
import { AlertasTable } from '../components/AlertasTable';
import { FiltrosAlertas } from '../components/FiltrosAlertas';
import { Spinner } from '../../../components/Spinner';

export const AlertasListPage = () => {
  const [filtros, setFiltros] = useState<FiltrosAlertas>({});

  const { data, isLoading, error } = useAlertas(filtros);

  if (isLoading) return (
    <div className="flex justify-center items-center h-64">
      <Spinner />
    </div>
  );

  if (error) return (
    <div className="bg-red-50 p-4 rounded-lg text-red-700">
      Error al cargar alertas. Por favor intente de nuevo.
    </div>
  );

  return (
    <div className="p-4 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">Alertas de Riesgo Académico (AC012)</h1>
      </div>
      
      <FiltrosAlertas filtros={filtros} onChange={setFiltros} />
      
      <AlertasTable alertas={data || []} />
    </div>
  );
};

export default AlertasListPage;
