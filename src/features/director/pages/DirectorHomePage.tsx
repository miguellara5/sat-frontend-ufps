import { useEffect, useState, useMemo } from 'react';
import { GraduationCap, RefreshCw, Search } from 'lucide-react';
import { RiskSummaryCards } from '../../materias/components/RiskSummaryCards';
import { riesgoService, type RiesgoListResponse, type EstudianteRiesgoSnapshot } from '../../alerts/services/riesgoService';
import {
  NOMBRE_PROGRAMA_DIRECTOR,
  PERIODO_SISTEMA,
  PERIODOS_PROGRAMA,
  type PeriodoPrograma,
} from '../config/programaDirector';

// Código de carrera de Ingeniería de Sistemas en el SIA
const COD_PROGRAMA = '2118';

// ── Configuración de semáforo ─────────────────────────────────────────────────

const NIVEL_CONFIG: Record<string, { label: string; bg: string; text: string; dot: string }> = {
  VERDE:    { label: 'Sin riesgo',      bg: 'bg-green-100',  text: 'text-green-700',  dot: 'bg-green-500'  },
  AMARILLO: { label: 'Riesgo Leve',     bg: 'bg-yellow-100', text: 'text-yellow-700', dot: 'bg-yellow-400' },
  NARANJA:  { label: 'Riesgo Moderado', bg: 'bg-orange-100', text: 'text-orange-700', dot: 'bg-orange-400' },
  ROJO:     { label: 'Riesgo Crítico',  bg: 'bg-red-100',    text: 'text-red-700',    dot: 'bg-red-500'    },
};

// ── Tabla de estudiantes del programa ─────────────────────────────────────────

function TablaEstudiantesPrograma({ estudiantes }: { estudiantes: EstudianteRiesgoSnapshot[] }) {
  const [busqueda,    setBusqueda]    = useState('');
  const [filtroNivel, setFiltroNivel] = useState<string>('');

  const filtrados = useMemo(() => {
    let lista = filtroNivel
      ? estudiantes.filter((e) =>
          filtroNivel === 'AC012' ? e.esAc012 : e.nivelRiesgo === filtroNivel,
        )
      : estudiantes;

    if (busqueda.trim()) {
      const q = busqueda.toLowerCase();
      lista = lista.filter(
        (e) =>
          `${e.nombre} ${e.apellido}`.toLowerCase().includes(q) ||
          e.codigoEstudiante.toLowerCase().includes(q),
      );
    }
    return lista;
  }, [estudiantes, filtroNivel, busqueda]);

  const FILTROS = [
    { key: 'ROJO',     label: 'Crítico'  },
    { key: 'NARANJA',  label: 'Moderado' },
    { key: 'AMARILLO', label: 'Leve'     },
    { key: 'AC012',    label: 'AC012'    },
  ];

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      {/* Barra superior: búsqueda + filtros */}
      <div className="px-6 py-4 border-b border-gray-100 flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex items-center gap-2 border border-gray-200 rounded-xl px-3 py-2 w-full sm:w-72 focus-within:border-gray-400 transition-colors">
          <Search size={15} className="text-gray-400 shrink-0" />
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por nombre o código…"
            className="flex-1 outline-none text-sm text-gray-700 placeholder-gray-400 bg-transparent"
          />
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {FILTROS.map(({ key, label }) => {
            const active = filtroNivel === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setFiltroNivel(active ? '' : key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  active ? 'text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
                style={active ? { backgroundColor: '#C0392B' } : {}}
              >
                {label}
              </button>
            );
          })}
          {filtroNivel && (
            <button
              type="button"
              onClick={() => setFiltroNivel('')}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-gray-400 hover:text-gray-600 transition-colors"
            >
              Limpiar
            </button>
          )}
        </div>
      </div>

      {/* Tabla */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-100">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Código</th>
              <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Estudiante</th>
              <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Promedio</th>
              <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Nivel de Riesgo</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filtrados.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-10 text-center text-sm text-gray-400 italic">
                  No se encontraron estudiantes con los filtros aplicados.
                </td>
              </tr>
            ) : (
              filtrados.map((e) => {
                const cfg = NIVEL_CONFIG[e.nivelRiesgo] ?? NIVEL_CONFIG['VERDE'];
                return (
                  <tr key={e.codigoEstudiante} className="hover:bg-gray-50/60 transition-colors">
                    <td className="px-6 py-3.5 text-sm font-mono text-gray-500">{e.codigoEstudiante}</td>
                    <td className="px-6 py-3.5 text-sm font-medium text-gray-800">
                      {e.apellido}, {e.nombre}
                    </td>
                    <td className="px-6 py-3.5 text-sm font-semibold text-gray-700">
                      {typeof e.promedio === 'number' ? e.promedio.toFixed(1) : '-'}
                    </td>
                    <td className="px-6 py-3.5">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ${cfg.bg} ${cfg.text}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
                          {cfg.label}
                        </span>
                        {e.esAc012 && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-gray-800 text-white">
                            AC012
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      <div className="px-6 py-3 border-t border-gray-50 text-xs text-gray-400">
        Mostrando {filtrados.length} de {estudiantes.length} estudiantes.
      </div>
    </div>
  );
}

export const DirectorHomePage = () => {
  const [periodo,   setPeriodo]   = useState<PeriodoPrograma>(PERIODO_SISTEMA);
  const [riesgoData, setRiesgoData] = useState<RiesgoListResponse | null>(null);
  const [loading,   setLoading]   = useState(true);
  const [usandoMock, setUsandoMock] = useState(false);

  // Usado por el botón "Sincronizar" (event handler - setState síncrono permitido)
  const cargarRiesgo = async (p: string) => {
    setLoading(true);
    await riesgoService.sync(COD_PROGRAMA, p);
    const data = await riesgoService.porPrograma(COD_PROGRAMA, p);
    if (data) {
      setRiesgoData(data);
      setUsandoMock(false);
    } else {
      setUsandoMock(true);
    }
    setLoading(false);
  };

  // Solo promise chains en el efecto - sin setState síncrono
  useEffect(() => {
    let cancelled = false;
    riesgoService
      .sync(COD_PROGRAMA, periodo)
      .then(() => riesgoService.porPrograma(COD_PROGRAMA, periodo))
      .then((data) => {
        if (cancelled) return;
        setRiesgoData(data ?? null);
        setUsandoMock(!data);
        setLoading(false);
      })
      .catch(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [periodo]);

  const snapshots = riesgoData?.estudiantes ?? [];

  const counts = riesgoData
    ? {
        total:    riesgoData.total,
        leve:     riesgoData.semaforo.leve,
        moderado: riesgoData.semaforo.moderado,
        critico:  riesgoData.semaforo.critico,
        ac012:    riesgoData.estudiantes.filter((e) => e.esAc012).length,
      }
    : { total: 0, leve: 0, moderado: 0, critico: 0, ac012: 0 };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold" style={{ color: '#C0392B' }}>
            Inicio - Plan de estudios
          </h1>
          <p className="text-sm text-gray-500 mt-1 flex items-center gap-2 flex-wrap">
            <GraduationCap size={16} className="text-gray-400 shrink-0" />
            <span className="font-medium text-gray-700">{NOMBRE_PROGRAMA_DIRECTOR}</span>
            <span className="text-gray-300">·</span>
            <span>Semáforo de riesgo del programa</span>
          </p>
          {usandoMock && (
            <p className="text-xs text-amber-600 mt-1">
              No se pudo conectar al servicio de alertas. Los datos pueden estar desactualizados.
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={() => cargarRiesgo(periodo)}
          disabled={loading}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-gray-200 text-sm text-gray-500 hover:border-red-300 hover:text-red-600 transition-colors disabled:opacity-50 self-start"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          Sincronizar
        </button>
      </div>

      {/* Períodos académicos del programa */}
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
        <p className="text-xs text-gray-400 mt-2">
          La vista inicia en el período de funcionamiento del sistema ({PERIODO_SISTEMA}). Cambie de período para ver el histórico.
        </p>
      </div>

      <div>
        <h2 className="text-sm font-semibold text-gray-700 mb-3">Resumen de riesgo en el programa · {periodo}</h2>
        <RiskSummaryCards counts={counts} />
      </div>

      <div>
        <h2 className="text-sm font-semibold text-gray-700 mb-3">Estudiantes del programa en {periodo}</h2>
        {loading ? (
          <div className="flex justify-center py-16 text-gray-400 text-sm">Cargando datos del programa...</div>
        ) : (
          <TablaEstudiantesPrograma estudiantes={snapshots} />
        )}
      </div>
    </div>
  );
};

export default DirectorHomePage;
