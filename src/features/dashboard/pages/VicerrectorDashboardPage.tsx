import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { RolePageHeader } from '../../../components/layout/RolePageHeader';
import { RiskSummaryCards } from '../../materias/components/RiskSummaryCards';
import { VicerrectorEstudiantesTable } from '../components/VicerrectorEstudiantesTable';
import { riesgoService, type RiesgoListResponse } from '../../alerts/services/riesgoService';
import { PERIODO_SISTEMA, PERIODOS_PROGRAMA, type PeriodoPrograma } from '../../director/config/programaDirector';

const PERIODO_DEFAULT = PERIODO_SISTEMA;
const TODOS_PROGRAMAS = ['2116', '2117', '2118', '2119', '2120', '2121'];

export const VicerrectorDashboardPage = () => {
  const [periodo, setPeriodo] = useState<PeriodoPrograma>(PERIODO_DEFAULT);
  const [riesgoData, setRiesgoData] = useState<RiesgoListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  const syncTodos = async (p: string) => {
    await Promise.all(
      TODOS_PROGRAMAS.map((prog) => riesgoService.sync(prog, p).catch(() => {}))
    );
  };

  const cargar = async (p: string) => {
    setLoading(true);
    try {
      const data = await riesgoService.todos(p);
      // Si no hay datos en MongoDB para este periodo, sincronizar todos los programas
      if (!data || data.total === 0) {
        await syncTodos(p);
        const refreshed = await riesgoService.todos(p);
        setRiesgoData(refreshed);
      } else {
        setRiesgoData(data);
      }
    } finally {
      setLoading(false);
    }
  };

  const sincronizar = async () => {
    setSyncing(true);
    await syncTodos(periodo);
    await cargar(periodo);
    setSyncing(false);
  };

  useEffect(() => {
    void cargar(periodo);
  }, [periodo]);


  const counts = riesgoData
    ? {
        total:    riesgoData.total,
        leve:     riesgoData.semaforo.leve,
        moderado: riesgoData.semaforo.moderado,
        critico:  riesgoData.semaforo.critico,
        ac012:    riesgoData.estudiantes.filter((e) => e.esAc012).length,
      }
    : { total: 0, leve: 0, moderado: 0, critico: 0, ac012: 0 };

  const syncButton = (
    <button
      type="button"
      onClick={sincronizar}
      disabled={syncing || loading}
      className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-gray-200 text-sm text-gray-500 hover:border-red-300 hover:text-red-600 transition-colors disabled:opacity-50"
    >
      <RefreshCw size={14} className={syncing ? 'animate-spin' : ''} />
      {syncing ? 'Sincronizando...' : 'Sincronizar SIA'}
    </button>
  );

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <RolePageHeader
        title="Dashboard institucional"
        subtitle="Sistema de Alertas Tempranas — UFPS · Vista institucional"
        actions={syncButton}
      />

      <div>
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Período académico</p>
        <div className="flex flex-wrap gap-2">
          {PERIODOS_PROGRAMA.map((p) => {
            const active = periodo === p;
            return (
              <button
                key={p}
                type="button"
                onClick={() => setPeriodo(p)}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all border-2 ${
                  active
                    ? 'text-white border-transparent shadow-sm'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-red-200'
                }`}
                style={active ? { backgroundColor: '#C0392B' } : {}}
              >
                {p}
                {p === PERIODO_SISTEMA && (
                  <span className={`ml-1.5 text-[10px] font-bold uppercase ${active ? 'text-white/90' : 'text-gray-400'}`}>
                    (actual)
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <h2 className="text-sm font-semibold text-gray-700 mb-3">Resumen de riesgo · {periodo}</h2>
        {loading ? (
          <div className="flex justify-center py-12 text-gray-400 text-sm">Cargando datos...</div>
        ) : (
          <RiskSummaryCards counts={counts} />
        )}
      </div>

      {!loading && riesgoData && riesgoData.estudiantes.length > 0 && (
        <VicerrectorEstudiantesTable
          estudiantes={riesgoData.estudiantes}
          periodoLabel={periodo}
        />
      )}

      {!loading && riesgoData && riesgoData.estudiantes.length === 0 && (
        <div className="text-center py-12 text-gray-400 text-sm">
          No se encontraron estudiantes para el período {periodo}.{' '}
          <button type="button" onClick={sincronizar} className="underline hover:text-red-600">
            Sincronizar SIA
          </button>
        </div>
      )}

      {!loading && !riesgoData && (
        <div className="text-center py-12 text-gray-400 text-sm">
          No se pudieron cargar los datos del SIA.{' '}
          <button type="button" onClick={() => cargar(periodo)} className="underline hover:text-red-600">
            Reintentar
          </button>
        </div>
      )}
    </div>
  );
};

export default VicerrectorDashboardPage;
