import { useState } from 'react';
import { useAlertas } from '../hooks/useAlertas';
import { AlertasTable } from '../components/AlertasTable';
import { FiltrosAlertas } from '../components/FiltrosAlertas';
import { LoadingState } from '../../../components/feedback/LoadingState';
import { ErrorState }   from '../../../components/feedback/ErrorState';
import { PageHeader }   from '../../../components/layout/PageHeader';
import type { FiltrosAlertas as FiltrosState } from '../types/index';

export const AlertasListPage = () => {
  const [filtros, setFiltros] = useState<FiltrosState>({});
  const { data, isLoading, error, refetch } = useAlertas(filtros);

  if (isLoading) return <LoadingState message="Cargando alertas..." />;
  if (error)     return <ErrorState message="Error al cargar alertas. Por favor intente de nuevo." onRetry={refetch} />;

  return (
    <div className="space-y-6">
      <PageHeader title="Alertas de Riesgo Académico (AC012)" />
      <FiltrosAlertas filtros={filtros} onChange={setFiltros} />
      <AlertasTable alertas={data || []} />
    </div>
  );
};

export default AlertasListPage;
