import { useEffect, useState } from 'react';
import { RefreshCw, Calendar } from 'lucide-react';
import { RolePageHeader } from '../../../components/layout/RolePageHeader';
import { RiskSummaryCards } from '../../materias/components/RiskSummaryCards';
import { VicerrectorEstudiantesTable } from '../components/VicerrectorEstudiantesTable';
import { riesgoService, type RiesgoListResponse } from '../../alerts/services/riesgoService';
import { actividadService, type Actividad } from '../../institucional/services/actividadService';
import { usePeriodoActual } from '../../shared/hooks/usePeriodoActual';

const TODOS_PROGRAMAS = ['2116', '2117', '115', '2119', '2120', '2121'];

export const VicerrectorDashboardPage = () => {
  const { periodoActual, periodos: periodosCatalogo } = usePeriodoActual();
  const [periodoSeleccionado, setPeriodoSeleccionado] = useState<string | null>(null);
  const periodo = periodoSeleccionado ?? periodoActual;
  const periodosDisponibles = periodosCatalogo.map((p) => p.id);
  const [riesgoData, setRiesgoData] = useState<RiesgoListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reuniones, setReuniones] = useState<Actividad[]>([]);
  const [loadingReuniones, setLoadingReuniones] = useState(true);

  const syncTodos = async (p: string) => {
    await Promise.all(
      TODOS_PROGRAMAS.map((prog) => riesgoService.sync(prog, p).catch(() => {}))
    );
  };

  const cargar = async (p: string) => {
    setLoading(true);
    try {
      setError(null);
      let data = await riesgoService.todos(p);
      // Si no hay datos en MongoDB para este periodo, sincronizar todos los programas.
      if (data.total === 0) {
        await syncTodos(p);
        data = await riesgoService.todos(p);
      }
      setRiesgoData(data);
    } catch (e: unknown) {
      setRiesgoData(null);
      setError(e instanceof Error ? e.message : 'No se pudieron cargar estudiantes del semáforo');
    } finally {
      setLoading(false);
    }
  };

  const sincronizar = async () => {
    setSyncing(true);
    try {
      setError(null);
      await syncTodos(periodo);
      await cargar(periodo);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Falló la sincronización');
    } finally {
      setSyncing(false);
    }
  };

  useEffect(() => {
    void cargar(periodo);
  }, [periodo]);

  // Cargar reuniones al montar
  useEffect(() => {
    actividadService.listar('MEETING')
      .then((data) => {
        const hoy = new Date().toISOString().slice(0, 10);
        const proximas = data
          .filter((r) => r.date >= hoy)
          .sort((a, b) => (a.date < b.date ? -1 : 1))
          .slice(0, 5);
        setReuniones(proximas);
      })
      .catch(() => { /* silencioso */ })
      .finally(() => setLoadingReuniones(false));
  }, []);


  // AC012 tiene prioridad: si un estudiante es AC012 NO se cuenta en su nivel de riesgo
  const counts = riesgoData
    ? {
        total:    riesgoData.total,
        leve:     riesgoData.estudiantes.filter((e) => !e.esAc012 && e.nivelRiesgo === 'AMARILLO').length,
        moderado: riesgoData.estudiantes.filter((e) => !e.esAc012 && e.nivelRiesgo === 'NARANJA').length,
        critico:  riesgoData.estudiantes.filter((e) => !e.esAc012 && e.nivelRiesgo === 'ROJO').length,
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
        subtitle="Sistema de Alertas Tempranas - UFPS · Vista institucional"
        actions={syncButton}
      />

      <div>
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Período académico</p>
        <div className="flex flex-wrap gap-2">
          {periodosDisponibles.map((p) => {
            const active = periodo === p;
            return (
              <button
                key={p}
                type="button"
                onClick={() => setPeriodoSeleccionado(p)}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all border-2 ${
                  active
                    ? 'text-white border-transparent shadow-sm'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-red-200'
                }`}
                style={active ? { backgroundColor: '#C0392B' } : {}}
              >
                {p}
                {p === periodoActual && (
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
        {error && (
          <div className="mb-3 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-xs text-red-700">
            Error backend: {error}
          </div>
        )}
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

      {/* ── Próximas Reuniones ─────────────────────────────────────────────── */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Calendar size={16} className="text-blue-600" />
          <h2 className="text-sm font-semibold text-gray-700">Próximas reuniones</h2>
        </div>
        {loadingReuniones ? (
          <div className="text-gray-400 text-sm py-4">Cargando reuniones...</div>
        ) : reuniones.length === 0 ? (
          <div className="text-gray-400 text-sm py-4">No hay reuniones próximas registradas.</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {reuniones.map((r) => (
              <div
                key={r.id}
                className="bg-white border border-blue-100 rounded-xl p-4 shadow-sm"
              >
                <p className="text-sm font-semibold text-gray-800 truncate">{r.title}</p>
                <p className="text-xs text-blue-600 font-medium mt-1">
                  📅 {r.date}{r.time ? ` · 🕐 ${r.time}` : ''}
                </p>
                {r.location && <p className="text-xs text-gray-500 mt-0.5">📍 {r.location}</p>}
                <p className="text-xs text-gray-400 mt-1">
                  {r.creatorName} ({r.creatorRole})
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default VicerrectorDashboardPage;
