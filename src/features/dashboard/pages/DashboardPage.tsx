import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users, AlertTriangle, RefreshCw,
  GraduationCap, ShieldAlert, CheckCircle2, Clock,
  Stethoscope, Search, ChevronRight, Building2,
  Brain, CalendarCheck, Heart, UserCircle,
} from 'lucide-react';
import {
  riesgoService,
  type EstudianteRiesgoSnapshot,
  type FacultadSia,
} from '../../alerts/services/riesgoService';
import {
  postulacionService,
  type AutoPostulacionAc012Resumen,
} from '../../materias/services/postulacionService';
import { useAuthStore } from '../../../store/authStore';
import { esJefeDePlan } from '../../../config/roles';
import { Spinner } from '../../../components/ui/Spinner';
import { useDebouncedValue } from '../../../hooks/useDebouncedValue';
import { getEstadoEstudianteDisplay } from '../../../utils/estadoEstudiante';
import { StudentCodeLookupBar } from '../../perfil-estudiante/components/StudentCodeLookupBar';

// ── Semáforo Card (usado en PsicologoDashboard si se necesita) ─────────────────

// ── Helpers jerárquicos (Jefe de plan - vista institucional) ─────────────────

type NavInstitucional =
  | { tipo: 'facultades' }
  | { tipo: 'carreras';   facultadId: string; facultadNombre: string }
  | { tipo: 'periodos';   facultadId: string; facultadNombre: string; programaId: string; programaNombre: string }
  | { tipo: 'estudiantes'; facultadId: string; facultadNombre: string; programaId: string; programaNombre: string; periodo: string };

const NIVEL_CFG = {
  VERDE:    { label: 'Sin Riesgo',            badge: 'bg-green-100 text-green-700',   dot: 'bg-green-500'  },
  AMARILLO: { label: 'Riesgo Leve',           badge: 'bg-yellow-100 text-yellow-700', dot: 'bg-yellow-400' },
  NARANJA:  { label: 'Riesgo Moderado',       badge: 'bg-orange-100 text-orange-700', dot: 'bg-orange-400' },
  ROJO:     { label: 'Riesgo Crítico',        badge: 'bg-red-100 text-red-700',       dot: 'bg-red-500'    },
  // AC012 es el estado MÁS grave: el estudiante ya superó el umbral de reprobaciones
  AC012:    { label: 'AC012 – Mat. Cond.',    badge: 'bg-gray-900 text-white',        dot: 'bg-gray-400'   },
} as const;

/** Convierte el nivelRiesgo del backend al formato que usa EstudianteCard. */
function backendToFrontendNivel(nr: string): 'Leve' | 'Moderado' | 'Crítico' | null {
  if (nr === 'ROJO' || nr === 'AC012') return 'Crítico';
  if (nr === 'NARANJA')  return 'Moderado';
  if (nr === 'AMARILLO') return 'Leve';
  return null;
}

// AC012 se contabiliza aparte (usando esAc012 para prioridad exacta)
interface RiesgoCount { VERDE: number; AMARILLO: number; NARANJA: number; ROJO: number; AC012: number }

function calcRiesgo(lista: EstudianteRiesgoSnapshot[]): RiesgoCount {
  const r = { VERDE: 0, AMARILLO: 0, NARANJA: 0, ROJO: 0, AC012: 0 };
  lista.forEach((e) => {
    if (e.esAc012) { r.AC012++; return; }
    if (e.nivelRiesgo === 'VERDE' || e.nivelRiesgo === 'AMARILLO' || e.nivelRiesgo === 'NARANJA' || e.nivelRiesgo === 'ROJO') {
      r[e.nivelRiesgo]++;
    }
  });
  return r;
}

function RiesgoBar({ riesgo, total }: { riesgo: RiesgoCount; total: number }) {
  if (total === 0) return <div className="h-2 bg-gray-100 rounded-full" />;
  return (
    <div className="flex h-2 rounded-full overflow-hidden">
      {(['AC012', 'ROJO', 'NARANJA', 'AMARILLO', 'VERDE'] as const).map((nivel) => {
        const pct = (riesgo[nivel] / total) * 100;
        if (pct === 0) return null;
        const bg = nivel === 'AC012' ? 'bg-gray-900' : nivel === 'ROJO' ? 'bg-red-500' : nivel === 'NARANJA' ? 'bg-orange-400' : nivel === 'AMARILLO' ? 'bg-yellow-400' : 'bg-green-500';
        return <div key={nivel} style={{ width: `${pct}%` }} className={bg} />;
      })}
    </div>
  );
}

function RiesgoCounts({ riesgo }: { riesgo: RiesgoCount }) {
  return (
    <div className="flex items-center gap-3 text-xs mt-2.5">
      {riesgo.AC012    > 0 && <span className="flex items-center gap-1 text-gray-900 font-semibold"><span className="w-2 h-2 rounded-full bg-gray-900   inline-block" />AC012: {riesgo.AC012}</span>}
      {riesgo.ROJO     > 0 && <span className="flex items-center gap-1 text-red-600">    <span className="w-2 h-2 rounded-full bg-red-500    inline-block" />{riesgo.ROJO}</span>}
      {riesgo.NARANJA  > 0 && <span className="flex items-center gap-1 text-orange-600"> <span className="w-2 h-2 rounded-full bg-orange-400  inline-block" />{riesgo.NARANJA}</span>}
      {riesgo.AMARILLO > 0 && <span className="flex items-center gap-1 text-yellow-600"> <span className="w-2 h-2 rounded-full bg-yellow-400  inline-block" />{riesgo.AMARILLO}</span>}
      {riesgo.VERDE    > 0 && <span className="flex items-center gap-1 text-green-600">  <span className="w-2 h-2 rounded-full bg-green-500  inline-block" />{riesgo.VERDE}</span>}
    </div>
  );
}

// ── Períodos disponibles ─────────────────────────────────────────────────────────────

const PERIODOS_LISTA = [
  { id: '2026-I',  label: '2026-I',  actual: true  },
  { id: '2025-II', label: '2025-II', actual: false },
  { id: '2025-I',  label: '2025-I',  actual: false },
  { id: '2024-II', label: '2024-II', actual: false },
  { id: '2024-I',  label: '2024-I',  actual: false },
];

const SEMAFORO_CFG = [
  { key: 'AMARILLO' as const, label: 'Riesgo Leve',          bg: 'bg-yellow-50', border: 'border-yellow-200', color: 'text-yellow-700', dot: 'bg-yellow-400' },
  { key: 'NARANJA'  as const, label: 'Riesgo Moderado',      bg: 'bg-orange-50', border: 'border-orange-200', color: 'text-orange-700', dot: 'bg-orange-400' },
  { key: 'ROJO'     as const, label: 'Riesgo Crítico',       bg: 'bg-red-50',    border: 'border-red-200',    color: 'text-red-700',    dot: 'bg-red-500'    },
  // AC012: más grave que ROJO — ya activó la matrícula condicional
  { key: 'AC012'    as const, label: 'AC012 – Mat. Cond.',   bg: 'bg-gray-900',  border: 'border-gray-900',   color: 'text-white',      dot: 'bg-gray-300'   },
];

function formatUltimaSincronizacion(iso?: string | null): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('es-CO', { dateStyle: 'medium', timeStyle: 'short' });
}

function InstitucionalDashboard() {
  const navigate = useNavigate();
  const rol = useAuthStore((s) => s.user?.rol ?? '');
  const basePath = rol === 'VICERRECTOR' ? '/facultades' : '/dashboard';
  const PERIODO_ACTUAL = '2026-I';

  const [nav, setNav]                               = useState<NavInstitucional>({ tipo: 'facultades' });
  const [snapshotsTodos, setSnapshotsTodos]         = useState<EstudianteRiesgoSnapshot[]>([]);
  const [ultimaSincronizacion, setUltimaSincronizacion] = useState<string | null>(null);
  const [facultades, setFacultades]                 = useState<FacultadSia[]>([]);
  const [periodos, setPeriodos]                     = useState<{ id: string; label: string; actual: boolean }[]>(PERIODOS_LISTA);
  const [estudiantesPeriodo, setEstudiantesPeriodo] = useState<EstudianteRiesgoSnapshot[]>([]);
  const [loading, setLoading]                       = useState(true);
  const [syncing, setSyncing]                       = useState(false);
  const [ac012Resumen, setAc012Resumen]             = useState<AutoPostulacionAc012Resumen | null>(null);
  const [ac012Error, setAc012Error]                 = useState<string | null>(null);
  const [loadingEstudiantes, setLoadingEstudiantes] = useState(false);
  const [filtroNivel, setFiltroNivel]               = useState<string>('');
  const [busqueda, setBusqueda]                     = useState('');

  useEffect(() => {
    let cancelled = false;
    const init = async () => {
      setLoading(true);
      try {
        const [facs, pers, inicial] = await Promise.all([
          riesgoService.getFacultades(),
          riesgoService.getPeriodos(),
          riesgoService.todos(PERIODO_ACTUAL),
        ]);
        if (!cancelled) {
          setFacultades(facs);
          if (pers && pers.length > 0) {
            setPeriodos(
              pers.map((p) => ({
                id: p.id,
                label: p.nombre,
                actual: p.esActual,
              })),
            );
          }
        }
        let r = inicial;
        if (!r || r.total === 0) {
          const programas = await riesgoService.getProgramas();
          await Promise.allSettled(programas.map((p) => riesgoService.sync(p, PERIODO_ACTUAL)));
          r = await riesgoService.todos(PERIODO_ACTUAL);
        }
        if (!cancelled && r) {
          setSnapshotsTodos(r.estudiantes);
          setUltimaSincronizacion(r.ultimaSincronizacion ?? null);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    init();
    return () => { cancelled = true; };
  }, []);

  const sincronizar = async () => {
    setSyncing(true);
    setAc012Error(null);
    try {
      const programas = await riesgoService.getProgramas();
      await Promise.allSettled(programas.map((p) => riesgoService.sync(p, PERIODO_ACTUAL)));
      const r = await riesgoService.todos(PERIODO_ACTUAL);
      if (r) {
        setSnapshotsTodos(r.estudiantes);
        setUltimaSincronizacion(r.ultimaSincronizacion ?? null);
      }

      if (rol === 'VICERRECTOR') {
        try {
          const resumen = await postulacionService.ejecutarPostulacionAutomaticaAc012(PERIODO_ACTUAL);
          setAc012Resumen(resumen);
        } catch {
          setAc012Resumen(null);
          setAc012Error('El riesgo SIA se sincronizó, pero no se pudieron generar las postulaciones automáticas AC012.');
        }
      }
    } finally {
      setSyncing(false);
    }
  };

  const irAEstudiantes = async (
    facultadId: string, facultadNombre: string,
    programaId: string, programaNombre: string,
    periodo: string,
  ) => {
    setBusqueda(''); setFiltroNivel(''); setEstudiantesPeriodo([]);
    setLoadingEstudiantes(true);
    setNav({ tipo: 'estudiantes', facultadId, facultadNombre, programaId, programaNombre, periodo });
    let r = await riesgoService.porPrograma(programaId, periodo);
    if (!r || r.total === 0) {
      await riesgoService.sync(programaId, periodo);
      r = await riesgoService.porPrograma(programaId, periodo);
    }
    setEstudiantesPeriodo(r?.estudiantes ?? []);
    if (r?.ultimaSincronizacion) setUltimaSincronizacion(r.ultimaSincronizacion);
    setLoadingEstudiantes(false);
  };

  const back = (destino: NavInstitucional) => { setBusqueda(''); setFiltroNivel(''); setNav(destino); };

  const breadcrumbs = (): { label: string; onClick?: () => void }[] => {
    const items: { label: string; onClick?: () => void }[] = [
      { label: 'Facultades', onClick: nav.tipo !== 'facultades' ? () => back({ tipo: 'facultades' }) : undefined },
    ];
    if (nav.tipo === 'carreras' || nav.tipo === 'periodos' || nav.tipo === 'estudiantes') {
      const n = nav;
      items.push({ label: n.facultadNombre, onClick: nav.tipo !== 'carreras' ? () => back({ tipo: 'carreras', facultadId: n.facultadId, facultadNombre: n.facultadNombre }) : undefined });
    }
    if (nav.tipo === 'periodos' || nav.tipo === 'estudiantes') {
      const n = nav;
      items.push({ label: n.programaNombre, onClick: nav.tipo !== 'periodos' ? () => back({ tipo: 'periodos', facultadId: n.facultadId, facultadNombre: n.facultadNombre, programaId: n.programaId, programaNombre: n.programaNombre }) : undefined });
    }
    if (nav.tipo === 'estudiantes') items.push({ label: nav.periodo });
    return items;
  };

  // AC012 tiene prioridad: si es AC012 NO se cuenta en su nivel de riesgo
  const countFor = (key: 'AMARILLO' | 'NARANJA' | 'ROJO' | 'AC012') =>
    key === 'AC012'
      ? estudiantesPeriodo.filter((e) => e.esAc012).length
      : estudiantesPeriodo.filter((e) => !e.esAc012 && e.nivelRiesgo === key).length;

  const busquedaDebounced = useDebouncedValue(busqueda, 250);

  const filtrados = useMemo(() => {
    let lista = estudiantesPeriodo;
    if (filtroNivel === 'AC012') lista = lista.filter((e) => e.esAc012);
    // Al filtrar por nivel de riesgo, excluir AC012 (tienen su propia categoría)
    else if (filtroNivel)        lista = lista.filter((e) => !e.esAc012 && e.nivelRiesgo === filtroNivel);
    if (busquedaDebounced.trim()) {
      const q = busquedaDebounced.toLowerCase();
      lista = lista.filter((e) =>
        `${e.nombre} ${e.apellido}`.toLowerCase().includes(q) || e.codigoEstudiante.toLowerCase().includes(q),
      );
    }
    return lista;
  }, [estudiantesPeriodo, filtroNivel, busquedaDebounced]);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">

      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold" style={{ color: '#C0392B' }}>Dashboard Institucional</h1>
          <p className="text-sm text-gray-500 mt-1 flex items-center gap-2 flex-wrap">
            <GraduationCap size={16} className="text-gray-400" />
            <span>Sistema de Alertas Tempranas - UFPS</span>
            {formatUltimaSincronizacion(ultimaSincronizacion) && (
              <>
                <span className="text-gray-300">·</span>
                <span className="text-xs text-gray-400">
                  Última sincronización: {formatUltimaSincronizacion(ultimaSincronizacion)}
                </span>
              </>
            )}
          </p>
        </div>
        <button onClick={sincronizar} disabled={syncing || loading}
          className="flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-200 bg-white text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50 transition-colors shadow-sm"
        >
          <RefreshCw size={15} className={syncing ? 'animate-spin' : ''} />
          {syncing ? 'Sincronizando...' : 'Sincronizar SIA'}
        </button>
      </div>

      {ac012Resumen && (
        <div
          role="status"
          className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800 flex flex-wrap items-center justify-between gap-2"
        >
          <span>
            <strong>Postulaciones AC012 ({ac012Resumen.periodo}):</strong>{' '}
            {ac012Resumen.creadas} creadas, {ac012Resumen.omitidasYaExistentes} omitidas por existir,{' '}
            {ac012Resumen.omitidasConPostulacionAbierta} por postulación abierta,{' '}
            {ac012Resumen.omitidasPorPrograma ?? 0} por programa y{' '}
            {ac012Resumen.omitidasPorEstado ?? 0} por estado.
          </span>
          <button
            type="button"
            onClick={() => setAc012Resumen(null)}
            className="text-xs font-semibold text-green-700 hover:underline"
          >
            Ocultar
          </button>
        </div>
      )}

      {ac012Error && (
        <div
          role="alert"
          className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800"
        >
          {ac012Error}
        </div>
      )}

      {rol === 'VICERRECTOR' && (
        <StudentCodeLookupBar
          buildProfilePath={(codigo) => `${basePath}/estudiante/${codigo}`}
          fromPath={basePath}
          description="Consulta el perfil de cualquier estudiante registrado en el SIA ingresando su código."
        />
      )}

      {/* Migas de pan */}
      {nav.tipo !== 'facultades' && (
        <nav className="flex items-center gap-1 text-sm flex-wrap">
          {breadcrumbs().map((item, i) => (
            <span key={i} className="flex items-center gap-1">
              {i > 0 && <ChevronRight size={14} className="text-gray-400" />}
              {item.onClick
                ? <button onClick={item.onClick} className="text-gray-500 hover:text-red-600 transition-colors">{item.label}</button>
                : <span className="font-semibold text-gray-800">{item.label}</span>}
            </span>
          ))}
        </nav>
      )}

      {/* Loader inicial */}
      {loading ? (
        <div className="flex justify-center py-20">
          <Spinner size={40} />
        </div>
      ) : (
        <>
          {/* ── NIVEL 1: Facultades ──────────────────────────────────────── */}
          {nav.tipo === 'facultades' && (
            <section>
              <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-4 flex items-center gap-2">
                <Building2 size={14} className="text-red-500" /> Facultades
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {facultades.length === 0
                  ? <p className="col-span-2 py-16 text-center text-gray-400 text-sm">No se encontraron facultades.</p>
                  : facultades.map((fac) => {
                      const estFac = snapshotsTodos.filter((e) => fac.programas.some((p) => p.codigo === e.programa));
                      const riesgo = calcRiesgo(estFac);
                      return (
                        <button key={fac.id}
                          onClick={() => setNav({ tipo: 'carreras', facultadId: fac.id, facultadNombre: fac.nombre })}
                          className="bg-white border border-gray-100 rounded-2xl p-6 text-left shadow-sm hover:shadow-md hover:border-red-200 transition-all group"
                        >
                          <div className="flex items-start gap-3 mb-4">
                            <div className="p-2.5 rounded-xl bg-red-50 text-red-600 group-hover:bg-red-100 transition-colors shrink-0"><Building2 size={20} /></div>
                            <div className="min-w-0">
                              <h3 className="font-bold text-gray-800 leading-tight">{fac.nombre}</h3>
                              <p className="text-xs text-gray-500 mt-0.5">{fac.programas.length} carreras · {estFac.length} estudiantes</p>
                            </div>
                          </div>
                          <RiesgoBar riesgo={riesgo} total={estFac.length} />
                          <RiesgoCounts riesgo={riesgo} />
                        </button>
                      );
                    })
                }
              </div>
            </section>
          )}

          {/* ── NIVEL 2: Carreras ────────────────────────────────────────── */}
          {nav.tipo === 'carreras' && (() => {
            const fac = facultades.find((f) => f.id === nav.facultadId);
            return (
              <section>
                <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-4 flex items-center gap-2">
                  <GraduationCap size={14} className="text-red-500" /> Carreras - {nav.facultadNombre}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {(fac?.programas ?? []).map((prog) => {
                    const estProg = snapshotsTodos.filter((e) => e.programa === prog.codigo);
                    const riesgo  = calcRiesgo(estProg);
                    return (
                      <button key={prog.codigo}
                        onClick={() => setNav({ tipo: 'periodos', facultadId: nav.facultadId, facultadNombre: nav.facultadNombre, programaId: prog.codigo, programaNombre: prog.nombre })}
                        className="bg-white border border-gray-100 rounded-2xl p-5 text-left shadow-sm hover:shadow-md hover:border-red-200 transition-all group"
                      >
                        <div className="flex items-start gap-3 mb-4">
                          <div className="p-2.5 rounded-xl bg-red-50 text-red-600 group-hover:bg-red-100 transition-colors shrink-0"><GraduationCap size={18} /></div>
                          <div className="min-w-0">
                            <h3 className="font-semibold text-gray-800 text-sm leading-tight">{prog.nombre}</h3>
                            <p className="text-xs text-gray-500 mt-0.5">{prog.codigo} · {estProg.length} estudiantes</p>
                          </div>
                        </div>
                        <RiesgoBar riesgo={riesgo} total={estProg.length} />
                        <RiesgoCounts riesgo={riesgo} />
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })()}

          {/* ── NIVEL 3: Períodos ────────────────────────────────────────── */}
          {nav.tipo === 'periodos' && (
            <section>
              <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-4 flex items-center gap-2">
                <Clock size={14} className="text-red-500" /> Período académico - {nav.programaNombre}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {periodos.map((p) => (
                  <button key={p.id}
                    onClick={() => irAEstudiantes(nav.facultadId, nav.facultadNombre, nav.programaId, nav.programaNombre, p.id)}
                    className="bg-white border border-gray-100 rounded-xl p-5 text-left shadow-sm hover:shadow-md hover:border-red-200 transition-all group flex items-center gap-4"
                  >
                    <div className={`p-2.5 rounded-xl shrink-0 transition-colors ${p.actual ? 'bg-red-50 text-red-600 group-hover:bg-red-100' : 'bg-gray-100 text-gray-500 group-hover:bg-gray-200'}`}>
                      <Clock size={18} />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-800">{p.label}</p>
                      {p.actual && <span className="text-xs font-bold text-red-600 uppercase tracking-wide">Actual</span>}
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* ── NIVEL 4: Estudiantes ─────────────────────────────────────── */}
          {nav.tipo === 'estudiantes' && (
            <div className="space-y-5">

              {/* Semáforo */}
              <section>
                <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <Users size={14} className="text-red-500" />
                  {nav.programaNombre} · {nav.periodo}
                  {filtroNivel && <button onClick={() => setFiltroNivel('')} className="ml-1 text-xs font-normal normal-case text-red-500 hover:underline">(ver todos)</button>}
                </h2>
                {loadingEstudiantes ? (
                  <div className="flex justify-center py-12"><Spinner size={32} /></div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {SEMAFORO_CFG.map((cfg) => {
                      const count  = countFor(cfg.key);
                      const active = filtroNivel === cfg.key;
                      return (
                        <button key={cfg.key}
                          onClick={() => setFiltroNivel(active ? '' : cfg.key)}
                          className={`${cfg.bg} border-2 ${active ? 'ring-2 ring-offset-1 border-current' : cfg.border} rounded-xl p-4 text-left transition-all hover:shadow-md`}
                        >
                          <div className="flex items-center gap-2 mb-1">
                            <span className={`w-2.5 h-2.5 rounded-full ${cfg.dot}`} />
                            <p className={`text-xs font-semibold uppercase tracking-wide ${cfg.color}`}>{cfg.label}</p>
                          </div>
                          <p className={`text-3xl font-extrabold ${cfg.color}`}>{count}</p>
                        </button>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* Tabla de estudiantes */}
              {!loadingEstudiantes && (
                <section className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                  <div className="px-6 py-4 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center gap-3">
                    <span className="text-sm font-semibold text-gray-700">{filtrados.length} estudiante{filtrados.length !== 1 ? 's' : ''}</span>
                    <div className="flex items-center gap-2 border border-gray-200 rounded-xl px-3 py-2 w-full sm:w-72 focus-within:border-gray-400 transition-colors ml-auto">
                      <Search size={15} className="text-gray-400 shrink-0" />
                      <input type="text" value={busqueda} onChange={(ev) => setBusqueda(ev.target.value)}
                        placeholder="Buscar por nombre o código…"
                        className="flex-1 outline-none text-sm text-gray-700 placeholder-gray-400 bg-transparent"
                      />
                    </div>
                  </div>
                  {filtrados.length === 0 ? (
                    <div className="py-16 text-center text-gray-400 text-sm flex flex-col items-center gap-3">
                      <AlertTriangle size={32} className="opacity-20" />
                      <p>No hay estudiantes en este período{filtroNivel ? ' con este filtro' : ''}.</p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="bg-gray-50 border-b border-gray-100">
                            <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Código</th>
                            <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Nombre</th>
                            <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide hidden sm:table-cell">Estado matrícula</th>
                            <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Riesgo</th>
                            <th className="px-5 py-3" />
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                          {filtrados.map((e) => {
                            const cfg = NIVEL_CFG[e.nivelRiesgo];
                            const estadoDisplay = getEstadoEstudianteDisplay(e.activo, e.estado);
                            return (
                              <tr key={e.codigoEstudiante} className="hover:bg-gray-50/60 transition-colors">
                                <td className="px-5 py-3.5 font-mono text-xs text-gray-500">{e.codigoEstudiante}</td>
                                <td className="px-5 py-3.5 font-medium text-gray-800">{e.nombre} {e.apellido}</td>
                                <td className="px-5 py-3.5 hidden sm:table-cell">
                                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${estadoDisplay.badgeClass}`}>
                                    {estadoDisplay.label}
                                  </span>
                                </td>
                                <td className="px-5 py-3.5">
                                  {/* AC012 tiene prioridad exclusiva */}
                                  {e.esAc012 ? (
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold bg-gray-900 text-white">
                                      <span className="w-1.5 h-1.5 rounded-full bg-gray-300" />AC012
                                    </span>
                                  ) : (
                                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${cfg.badge}`}>
                                      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />{cfg.label}
                                    </span>
                                  )}
                                </td>
                                <td className="px-5 py-3.5 text-right">
                                  <button
                                    onClick={() => navigate(`${basePath}/estudiante/${e.codigoEstudiante}`, {
                                      state: { nombres: e.nombre, apellidos: e.apellido, codigo: e.codigoEstudiante, nivelRiesgo: backendToFrontendNivel(e.nivelRiesgo), codPrograma: e.programa, from: basePath },
                                    })}
                                    className="text-xs font-semibold text-red-600 hover:underline whitespace-nowrap"
                                  >
                                    Ver perfil →
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}

// ── Vista Psicólogo ───────────────────────────────────────────────────────────


const PSICOLOGO_SEMAFORO = [
  { key: 'AMARILLO' as const, label: 'Riesgo Leve',         bg: 'bg-yellow-50',  border: 'border-yellow-200', color: 'text-yellow-700', dot: 'bg-yellow-400' },
  { key: 'NARANJA'  as const, label: 'Riesgo Moderado',     bg: 'bg-orange-50',  border: 'border-orange-200', color: 'text-orange-700', dot: 'bg-orange-400' },
  { key: 'ROJO'     as const, label: 'Riesgo Crítico',      bg: 'bg-red-50',     border: 'border-red-200',    color: 'text-red-700',    dot: 'bg-red-500'    },
  { key: 'AC012'    as const, label: 'AC012 – Mat. Cond.',  bg: 'bg-gray-900',   border: 'border-gray-900',   color: 'text-white',      dot: 'bg-gray-300'   },
];

function PsicologoDashboard() {
  const navigate = useNavigate();
  const PERIODO_ACTUAL = '2026-I';

  const [estudiantes,  setEstudiantes]  = useState<EstudianteRiesgoSnapshot[]>([]);
  const [ultimaSincronizacion, setUltimaSincronizacion] = useState<string | null>(null);
  const [loading,      setLoading]      = useState(true);
  const [syncing,      setSyncing]      = useState(false);
  const [filtroNivel,  setFiltroNivel]  = useState<string>('');
  const [busqueda,     setBusqueda]     = useState('');

  useEffect(() => {
    let cancelled = false;
    const init = async () => {
      setLoading(true);
      try {
        let r = await riesgoService.todos(PERIODO_ACTUAL);
        if (!r || r.total === 0) {
          const programas = await riesgoService.getProgramas();
          await Promise.allSettled(programas.map((p) => riesgoService.sync(p, PERIODO_ACTUAL)));
          r = await riesgoService.todos(PERIODO_ACTUAL);
        }
        if (!cancelled && r) {
          setEstudiantes(r.estudiantes);
          setUltimaSincronizacion(r.ultimaSincronizacion ?? null);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    init();
    return () => { cancelled = true; };
  }, []);

  const sincronizar = async () => {
    setSyncing(true);
    try {
      const programas = await riesgoService.getProgramas();
      await Promise.allSettled(programas.map((p) => riesgoService.sync(p, PERIODO_ACTUAL)));
      const r = await riesgoService.todos(PERIODO_ACTUAL);
      if (r) {
        setEstudiantes(r.estudiantes);
        setUltimaSincronizacion(r.ultimaSincronizacion ?? null);
      }
    } finally {
      setSyncing(false);
    }
  };

  // AC012 tiene prioridad: si es AC012 NO se cuenta en su nivel de riesgo
  const countFor = (key: 'AMARILLO' | 'NARANJA' | 'ROJO' | 'AC012') =>
    key === 'AC012'
      ? estudiantes.filter((e) => e.esAc012).length
      : estudiantes.filter((e) => !e.esAc012 && e.nivelRiesgo === key).length;

  const busquedaDebounced = useDebouncedValue(busqueda, 250);

  const filtrados = useMemo(() => {
    let lista = filtroNivel === 'AC012'
      ? estudiantes.filter((e) => e.esAc012)
      : filtroNivel
        // Al filtrar por nivel de riesgo, excluir AC012
        ? estudiantes.filter((e) => !e.esAc012 && e.nivelRiesgo === filtroNivel)
        : estudiantes.filter((e) => e.nivelRiesgo !== 'VERDE');
    if (busquedaDebounced.trim()) {
      const q = busquedaDebounced.toLowerCase();
      lista = lista.filter((e) =>
        `${e.nombre} ${e.apellido}`.toLowerCase().includes(q) || e.codigoEstudiante.toLowerCase().includes(q),
      );
    }
    return lista;
  }, [estudiantes, filtroNivel, busquedaDebounced]);

  return (
    <div className="space-y-6 max-w-6xl mx-auto">

      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold" style={{ color: '#C0392B' }}>Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1 flex items-center gap-2 flex-wrap">
            <span>Panel de seguimiento psicológico - SAT UFPS</span>
            {formatUltimaSincronizacion(ultimaSincronizacion) && (
              <>
                <span className="text-gray-300">·</span>
                <span className="text-xs text-gray-400">
                  Última sincronización: {formatUltimaSincronizacion(ultimaSincronizacion)}
                </span>
              </>
            )}
          </p>
        </div>
        <button onClick={sincronizar} disabled={syncing || loading}
          className="flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-200 bg-white text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50 transition-colors shadow-sm"
        >
          <RefreshCw size={15} className={syncing ? 'animate-spin' : ''} />
          {syncing ? 'Sincronizando...' : 'Sincronizar SIA'}
        </button>
      </div>

      {/* Accesos rápidos */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { icon: CalendarCheck, label: 'Citas',              path: '/psicologo/citas',                 bg: 'bg-teal-50',   color: 'text-teal-600',   hover: 'hover:border-teal-200'   },
          { icon: Stethoscope,   label: 'Mis casos',          path: '/psicologo/casos',                 bg: 'bg-blue-50',   color: 'text-blue-600',   hover: 'hover:border-blue-200'   },
          { icon: Brain,         label: 'Hist. Psicológica',  path: '/psicologo/historia-psicologica',  bg: 'bg-purple-50', color: 'text-purple-600', hover: 'hover:border-purple-200' },
          { icon: Heart,         label: 'Hist. Familiar',     path: '/psicologo/historia-familiar',     bg: 'bg-rose-50',   color: 'text-rose-600',   hover: 'hover:border-rose-200'   },
        ].map(({ icon: Icon, label, path, bg, color, hover }) => (
          <button key={path} onClick={() => navigate(path)}
            className={`bg-white rounded-2xl border border-gray-100 shadow-sm p-5 text-left ${hover} hover:shadow-md transition-all group`}
          >
            <div className={`p-2.5 rounded-xl ${bg} ${color} w-fit mb-3 group-hover:scale-110 transition-transform`}>
              <Icon size={20} />
            </div>
            <p className="text-sm font-semibold text-gray-800">{label}</p>
          </button>
        ))}
      </div>

      {/* Semáforo de riesgo */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {PSICOLOGO_SEMAFORO.map((cfg) => {
          const count  = countFor(cfg.key);
          const active = filtroNivel === cfg.key;
          return (
            <button key={cfg.key}
              onClick={() => setFiltroNivel(active ? '' : cfg.key)}
              className={`${cfg.bg} border-2 ${
                active ? 'ring-2 ring-offset-1 border-current' : cfg.border
              } rounded-xl p-4 text-left transition-all hover:shadow-md`}
            >
              <div className="flex items-center gap-2 mb-1">
                <span className={`w-2.5 h-2.5 rounded-full ${cfg.dot}`} />
                <p className={`text-xs font-semibold uppercase tracking-wide ${cfg.color}`}>{cfg.label}</p>
              </div>
              <p className={`text-3xl font-extrabold ${cfg.color}`}>{loading ? '-' : count}</p>
            </button>
          );
        })}
      </div>

      {/* Tabla de estudiantes con riesgo */}
      <section className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="flex items-center gap-2">
            <ShieldAlert size={16} className="text-gray-500" />
            <span className="text-sm font-semibold text-gray-700">
              {filtrados.length} estudiante{filtrados.length !== 1 ? 's' : ''} con riesgo
              {filtroNivel ? ` · ${PSICOLOGO_SEMAFORO.find((s) => s.key === filtroNivel)?.label}` : ''}
            </span>
          </div>
          <div className="flex items-center gap-2 border border-gray-200 rounded-xl px-3 py-2 w-full sm:w-72 focus-within:border-gray-400 transition-colors ml-auto">
            <Search size={15} className="text-gray-400 shrink-0" />
            <input type="text" value={busqueda} onChange={(ev) => setBusqueda(ev.target.value)}
              placeholder="Buscar por nombre o código…"
              className="flex-1 outline-none text-sm text-gray-700 placeholder-gray-400 bg-transparent"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-14">
            <Spinner size={32} colorClass="border-t-teal-600" />
          </div>
        ) : filtrados.length === 0 ? (
          <div className="py-14 text-center text-gray-400 text-sm flex flex-col items-center gap-3">
            <AlertTriangle size={28} className="opacity-20" />
            <p>{estudiantes.length === 0 ? 'Sin datos. Sincroniza el SIA para cargar estudiantes.' : 'No hay estudiantes con ese filtro.'}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Código</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Nombre</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide hidden md:table-cell">Programa</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Riesgo</th>
                  <th className="px-5 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wide">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtrados.map((e) => {
                  const cfg = NIVEL_CFG[e.nivelRiesgo];
                  return (
                    <tr key={e.codigoEstudiante} className="hover:bg-gray-50/60 transition-colors">
                      <td className="px-5 py-3.5 font-mono text-xs text-gray-500">{e.codigoEstudiante}</td>
                      <td className="px-5 py-3.5 font-medium text-gray-800">
                        {e.nombre} {e.apellido}
                      </td>
                      <td className="px-5 py-3.5 text-gray-500 text-xs hidden md:table-cell">{e.nombrePrograma || e.programa}</td>
                      <td className="px-5 py-3.5">
                        {/* AC012 tiene prioridad exclusiva */}
                        {e.esAc012 ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-gray-900 text-white">
                            <span className="w-1.5 h-1.5 rounded-full bg-gray-300" />AC012
                          </span>
                        ) : (
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${cfg.badge}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
                            {cfg.label}
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="flex items-center justify-end gap-2 flex-wrap">
                          <button
                            onClick={() =>
                              navigate(`/dashboard/estudiante/${e.codigoEstudiante}`, {
                                state: {
                                  nombres: e.nombre,
                                  apellidos: e.apellido,
                                  codigo: e.codigoEstudiante,
                                  codPrograma: e.programa,
                                  from: '/dashboard',
                                },
                              })
                            }
                            title="Ver perfil del estudiante"
                            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-red-50 text-red-700 hover:bg-red-100 transition-colors"
                          >
                            <UserCircle size={13} /> Ver perfil
                          </button>
                          <button
                            onClick={() => navigate(`/psicologo/historia-psicologica/${e.codigoEstudiante}`)}
                            title="Historia psicológica"
                            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-purple-50 text-purple-700 hover:bg-purple-100 transition-colors"
                          >
                            <Brain size={13} /> Psicológica
                          </button>
                          <button
                            onClick={() => navigate(`/psicologo/historia-familiar/${e.codigoEstudiante}`)}
                            title="Historia familiar"
                            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-rose-50 text-rose-700 hover:bg-rose-100 transition-colors"
                          >
                            <Heart size={13} /> Familiar
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

// ── Vista genérica (otros roles) ──────────────────────────────────────────────

function GenericDashboard() {
  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold" style={{ color: '#C0392B' }}>Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">Sistema de Alertas Tempranas - UFPS</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { icon: CheckCircle2, label: 'Atendidos',      color: 'text-green-600', bg: 'bg-green-50'  },
          { icon: Clock,        label: 'Citas pendientes', color: 'text-amber-600', bg: 'bg-amber-50'  },
          { icon: Users,        label: 'En seguimiento', color: 'text-blue-600',  bg: 'bg-blue-50'   },
        ].map(({ icon: Icon, label, color, bg }) => (
          <div key={label} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <div className={`p-2.5 rounded-xl ${bg} ${color} w-fit mb-3`}>
              <Icon size={20} />
            </div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{label}</p>
            <p className={`text-4xl font-extrabold ${color} mt-1`}>-</p>
          </div>
        ))}
      </div>
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-10 text-center text-gray-400">
        <p className="text-sm">Las funcionalidades específicas de su rol estarán disponibles próximamente.</p>
      </div>
    </div>
  );
}

// ── Componente principal ──────────────────────────────────────────────────────

export default function DashboardPage() {
  const rol = useAuthStore((s) => s.user?.rol ?? '');
  // VICERRECTOR usa esta página para su módulo de "Facultades" (vista jerárquica)
  if (rol === 'VICERRECTOR') return <InstitucionalDashboard />;
  if (esJefeDePlan(rol))     return <InstitucionalDashboard />;
  if (rol === 'PSICOLOGO')   return <PsicologoDashboard />;
  return <GenericDashboard />;
}
