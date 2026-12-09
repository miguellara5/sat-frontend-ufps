import { useEffect, useState } from 'react';
import { GraduationCap, RefreshCw } from 'lucide-react';
import { RiskSummaryCards } from '../../materias/components/RiskSummaryCards';
import { riesgoService, type RiesgoListResponse } from '../../alerts/services/riesgoService';
import { JefePlanRiesgoEstudiantesTable } from '../components/JefePlanRiesgoEstudiantesTable';
import { StudentCodeLookupBar } from '../../perfil-estudiante/components/StudentCodeLookupBar';
import { useAuthStore } from '../../../store/authStore';
import { usePeriodoActual } from '../../shared/hooks/usePeriodoActual';
import {
  NOMBRE_PROGRAMA_JEFE,
  COD_PROGRAMA_JEFE,
} from '../config/programaJefeDePlan';

function formatUltimaSincronizacion(iso?: string | null): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('es-CO', { dateStyle: 'medium', timeStyle: 'short' });
}

export const JefePlanHomePage = () => {
  const programaSesion = useAuthStore((s) => s.user?.programa);
  const codPrograma = programaSesion?.trim() || COD_PROGRAMA_JEFE;
  const { periodoActual, periodos: periodosCatalogo } = usePeriodoActual();
  const periodosDisponibles = periodosCatalogo.map((p) => p.id);

  const [periodoSeleccionado, setPeriodoSeleccionado] = useState<string | null>(null);
  const periodo = periodoSeleccionado ?? periodoActual;
  const [riesgoData, setRiesgoData] = useState<RiesgoListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [usandoMock, setUsandoMock] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Sync solo aplica al período actual: el SIA no tiene datos históricos y
  // sincronizar un período pasado borraría los snapshots guardados en MongoDB.
  const esPeriodoActual = (p: string) => p === periodoActual;

  const cargarRiesgo = async (p: string) => {
    setLoading(true);
    setError(null);
    try {
      if (esPeriodoActual(p)) {
        await riesgoService.sync(codPrograma, p);
      }
      const data = await riesgoService.porPrograma(codPrograma, p);
      setRiesgoData(data);
      setUsandoMock(false);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'No se pudo cargar riesgo del programa');
      setRiesgoData(null);
      setUsandoMock(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    const cargar = async () => {
      let data = await riesgoService.porPrograma(codPrograma, periodo);
      if (esPeriodoActual(periodo) && data.total === 0) {
        await riesgoService.sync(codPrograma, periodo);
        data = await riesgoService.porPrograma(codPrograma, periodo);
      }
      return data;
    };
    cargar()
      .then((data) => {
        if (cancelled) return;
        setError(null);
        setRiesgoData(data);
        setUsandoMock(false);
        setLoading(false);
      })
      .catch((e: unknown) => {
        if (cancelled) return;
        setError(e instanceof Error ? e.message : 'No se pudo cargar riesgo del programa');
        setRiesgoData(null);
        setUsandoMock(true);
        setLoading(false);
      });
    return () => { cancelled = true; };
  }, [codPrograma, periodo]);

  const snapshots = riesgoData?.estudiantes ?? [];

  const counts = riesgoData
    ? {
        total:    riesgoData.total,
        leve:     riesgoData.semaforo.leve,
        moderado: riesgoData.semaforo.moderado,
        critico:  riesgoData.semaforo.critico,
        ac012:    riesgoData.semaforo.ac012,
      }
    : { total: 0, leve: 0, moderado: 0, critico: 0, ac012: 0 };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold" style={{ color: '#C0392B' }}>
            Inicio - Jefe de plan
          </h1>
          <p className="text-sm text-gray-500 mt-1 flex items-center gap-2 flex-wrap">
            <GraduationCap size={16} className="text-gray-400 shrink-0" />
            <span className="font-medium text-gray-700">{NOMBRE_PROGRAMA_JEFE}</span>
            <span className="text-gray-300">·</span>
            <span>Semáforo de riesgo del programa</span>
            {formatUltimaSincronizacion(riesgoData?.ultimaSincronizacion) && (
              <>
                <span className="text-gray-300">·</span>
                <span className="text-xs text-gray-400">
                  Última sincronización: {formatUltimaSincronizacion(riesgoData?.ultimaSincronizacion)}
                </span>
              </>
            )}
          </p>
          {usandoMock && (
            <p className="text-xs text-amber-600 mt-1">
              No se pudo conectar al servicio de alertas.
            </p>
          )}
        </div>
        {esPeriodoActual(periodo) && (
          <button
            type="button"
            onClick={() => cargarRiesgo(periodo)}
            disabled={loading}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-gray-200 text-sm text-gray-500 hover:border-red-300 hover:text-red-600 transition-colors disabled:opacity-50 self-start"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            Sincronizar SIA
          </button>
        )}
      </div>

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
        <p className="text-xs text-gray-400 mt-2">
          Vista inicial: período en funcionamiento ({periodoActual}). Cambie de período para ver el histórico.
        </p>
      </div>

      <div>
        <h2 className="text-sm font-semibold text-gray-700 mb-3">Resumen de riesgo · {periodo}</h2>
        {error && (
          <div className="mb-3 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-xs text-red-700">
            Error backend: {error}
          </div>
        )}
        <RiskSummaryCards counts={counts} />
      </div>

      <div>
        <h2 className="text-sm font-semibold text-gray-700 mb-3">Estudiantes del programa · {periodo}</h2>
        <div className="mb-4">
          <StudentCodeLookupBar
            buildProfilePath={(codigo) => `/director/estudiante/${codigo}`}
            fromPath="/director/inicio"
            description="Consulta el perfil de cualquier estudiante de tu programa registrado en el SIA ingresando su código."
          />
        </div>
        {loading ? (
          <div className="flex justify-center py-16 text-gray-400 text-sm">Cargando datos del programa...</div>
        ) : (
          <JefePlanRiesgoEstudiantesTable estudiantes={snapshots} periodoLabel={periodo} />
        )}
      </div>
    </div>
  );
};

export default JefePlanHomePage;
