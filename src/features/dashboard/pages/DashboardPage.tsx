import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BarChart3, Users, AlertTriangle, RefreshCw,
  GraduationCap, ShieldAlert, CheckCircle2, Clock,
  Stethoscope, BookOpen, Search,
} from 'lucide-react';
import { alertsApi } from '../../../lib/axios';
import { riesgoService, type RiesgoListResponse } from '../../alerts/services/riesgoService';
import { useAuthStore } from '../../../store/authStore';

// ── Tipos ─────────────────────────────────────────────────────────────────────

interface EstudianteAC012 {
  documento: string;
  codigo: string;
  primerNombre: string;
  segundoNombre?: string;
  primerApellido: string;
  segundoApellido?: string;
  moduloAcu012: string;
}

function nombreCompleto(e: EstudianteAC012) {
  return [e.primerNombre, e.segundoNombre, e.primerApellido, e.segundoApellido]
    .filter(Boolean).join(' ');
}

// ── Semáforo Card ─────────────────────────────────────────────────────────────

interface SemaforoCardProps {
  label: string;
  value: number;
  color: string;
  bgColor: string;
  borderColor: string;
  dot?: string;
  active?: boolean;
  onClick?: () => void;
}

function SemaforoCard({ label, value, color, bgColor, borderColor, dot, active, onClick }: SemaforoCardProps) {
  return (
    <button
      onClick={onClick}
      disabled={!onClick}
      className={`${bgColor} border-2 ${active ? 'border-current ring-2 ring-offset-1' : borderColor} rounded-2xl p-5 text-left transition-all ${
        onClick ? 'hover:shadow-md hover:scale-[1.02] cursor-pointer' : 'cursor-default'
      }`}
    >
      <div className="flex items-center gap-2 mb-2">
        {dot && <span className={`w-3 h-3 rounded-full ${dot}`} />}
        <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide leading-tight">{label}</p>
      </div>
      <p className={`text-4xl font-extrabold ${color}`}>{value}</p>
    </button>
  );
}

// ── Vista Vicerrector / Admin ─────────────────────────────────────────────────

function VicerrectorDashboard() {
  const [riesgoData, setRiesgoData] = useState<RiesgoListResponse | null>(null);
  const [ac012, setAc012] = useState<EstudianteAC012[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [filtroNivel, setFiltroNivel] = useState<string>('');
  const [busqueda, setBusqueda] = useState('');
  const PERIODO = '2026-I';

  const cargarDatos = async () => {
    const [riesgo, ac] = await Promise.allSettled([
      riesgoService.todos(PERIODO),
      alertsApi.get<EstudianteAC012[]>('/alertas/riesgo/estudiantes/ac012'),
    ]);
    if (riesgo.status === 'fulfilled') setRiesgoData(riesgo.value);
    if (ac.status === 'fulfilled') setAc012(ac.value.data);
  };

  const cargar = async () => {
    setLoading(true);
    try {
      await cargarDatos();
    } finally {
      setLoading(false);
    }
  };

  const sincronizar = async () => {
    setSyncing(true);
    // Obtiene los programas dinámicamente desde el SIA y sincroniza todos en paralelo
    const programas = await riesgoService.getProgramas();
    await Promise.allSettled(
      programas.map((prog) => riesgoService.sync(prog, PERIODO)),
    );
    await cargarDatos();
    setSyncing(false);
  };

  // Al montar: obtiene programas del SIA, sincroniza todos y carga datos
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    riesgoService
      .getProgramas()
      .then((programas) =>
        Promise.allSettled(programas.map((prog) => riesgoService.sync(prog, PERIODO))),
      )
      .then(() => { if (!cancelled) return cargarDatos(); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const semaforo = riesgoData?.semaforo;
  const estudiantes = riesgoData?.estudiantes ?? [];

  const NIVEL_CONFIG = {
    VERDE:    { label: 'Sin Riesgo',       color: 'text-green-700',  bg: 'bg-green-50',  border: 'border-green-200',  dot: 'bg-green-500'  },
    AMARILLO: { label: 'Riesgo Leve',      color: 'text-yellow-700', bg: 'bg-yellow-50', border: 'border-yellow-200', dot: 'bg-yellow-400' },
    NARANJA:  { label: 'Riesgo Moderado',  color: 'text-orange-700', bg: 'bg-orange-50', border: 'border-orange-200', dot: 'bg-orange-400' },
    ROJO:     { label: 'Riesgo Crítico',   color: 'text-red-700',    bg: 'bg-red-50',    border: 'border-red-200',    dot: 'bg-red-500'    },
  } as const;

  const nivelBadge: Record<string, string> = {
    VERDE:    'bg-green-100 text-green-700',
    AMARILLO: 'bg-yellow-100 text-yellow-700',
    NARANJA:  'bg-orange-100 text-orange-700',
    ROJO:     'bg-red-100 text-red-700',
  };

  const filtrados = (() => {
    let lista = filtroNivel
      ? estudiantes.filter((e) => {
          if (filtroNivel === 'AC012') return e.esAc012;
          return e.nivelRiesgo === filtroNivel;
        })
      : estudiantes;

    if (busqueda.trim()) {
      const q = busqueda.toLowerCase().trim();
      lista = lista.filter(
        (e) =>
          `${e.nombre} ${e.apellido}`.toLowerCase().includes(q) ||
          e.codigoEstudiante.toLowerCase().includes(q) ||
          (e.nombrePrograma ?? e.programa ?? '').toLowerCase().includes(q),
      );
    }
    return lista;
  })();

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold" style={{ color: '#C0392B' }}>
            Dashboard Institucional
          </h1>
          <p className="text-sm text-gray-500 mt-1 flex items-center gap-2">
            <GraduationCap size={16} className="text-gray-400" />
            Sistema de Alertas Tempranas — UFPS · Período {PERIODO}
          </p>
        </div>
        <button
          onClick={sincronizar}
          disabled={syncing || loading}
          className="flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-200 bg-white text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50 transition-colors shadow-sm"
        >
          <RefreshCw size={15} className={syncing ? 'animate-spin' : ''} />
          {syncing ? 'Sincronizando...' : 'Sincronizar SIA'}
        </button>
      </div>

      {/* Semáforo */}
      <section>
        <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-4 flex items-center gap-2">
          <BarChart3 size={14} className="text-red-500" />
          Semáforo de Riesgo Académico
          {filtroNivel && (
            <button onClick={() => setFiltroNivel('')} className="ml-2 text-red-500 hover:underline font-normal normal-case text-xs">
              (ver todos)
            </button>
          )}
        </h2>
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-10 h-10 rounded-full border-4 border-gray-200 border-t-red-600 animate-spin" />
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
            <SemaforoCard
              label="Total registrados"
              value={riesgoData?.total ?? 0}
              color="text-gray-800"
              bgColor="bg-gray-50"
              borderColor="border-gray-200"
              active={filtroNivel === ''}
              onClick={() => setFiltroNivel('')}
            />
            {(Object.entries(NIVEL_CONFIG) as [keyof typeof NIVEL_CONFIG, typeof NIVEL_CONFIG[keyof typeof NIVEL_CONFIG]][]).map(([key, cfg]) => (
              <SemaforoCard
                key={key}
                label={cfg.label}
                value={
                  key === 'VERDE'    ? (semaforo?.sinRiesgo ?? 0) :
                  key === 'AMARILLO' ? (semaforo?.leve ?? 0) :
                  key === 'NARANJA'  ? (semaforo?.moderado ?? 0) :
                                       (semaforo?.critico ?? 0)
                }
                color={cfg.color}
                bgColor={cfg.bg}
                borderColor={cfg.border}
                dot={cfg.dot}
                active={filtroNivel === key}
                onClick={() => setFiltroNivel(filtroNivel === key ? '' : key)}
              />
            ))}
          </div>
        )}
      </section>

      {/* Tabla de estudiantes */}
      {!loading && estudiantes.length > 0 && (
        <section className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center gap-3 flex-wrap">
            <div className="flex items-center gap-2 min-w-0">
              <Users size={18} className="text-gray-500 shrink-0" />
              <h2 className="font-bold text-gray-800 whitespace-nowrap">
                Estudiantes
                {filtroNivel && filtroNivel in NIVEL_CONFIG && (
                  <span className="ml-2 text-sm font-normal text-gray-500">
                    — {NIVEL_CONFIG[filtroNivel as keyof typeof NIVEL_CONFIG].label}
                  </span>
                )}
              </h2>
              <span className="text-xs text-gray-400 ml-0.5">({filtrados.length})</span>
            </div>
            <div className="flex items-center gap-2 border border-gray-200 rounded-xl px-3 py-2 w-full sm:w-72 focus-within:border-gray-400 transition-colors ml-auto">
              <Search size={15} className="text-gray-400 shrink-0" />
              <input
                type="text"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar por nombre o código…"
                className="flex-1 outline-none text-sm text-gray-700 placeholder-gray-400 bg-transparent"
              />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Estudiante</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Código</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Programa</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Promedio</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Riesgo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtrados.slice(0, 100).map((e) => (
                  <tr key={e.codigoEstudiante} className="hover:bg-gray-50/60 transition-colors">
                    <td className="px-6 py-3.5 font-medium text-gray-800">{e.nombre} {e.apellido}</td>
                    <td className="px-6 py-3.5 text-gray-500 font-mono text-xs">{e.codigoEstudiante}</td>
                    <td className="px-6 py-3.5 text-gray-600 text-xs">{e.nombrePrograma || e.programa}</td>
                    <td className="px-6 py-3.5 font-semibold text-gray-700">
                      {typeof e.promedio === 'number' ? e.promedio.toFixed(1) : '—'}
                    </td>
                    <td className="px-6 py-3.5">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {e.nivelRiesgo && e.nivelRiesgo !== 'VERDE' && (
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ${nivelBadge[e.nivelRiesgo] ?? 'bg-gray-100 text-gray-600'}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${
                              e.nivelRiesgo === 'ROJO'     ? 'bg-red-500'    :
                              e.nivelRiesgo === 'NARANJA'  ? 'bg-orange-400' :
                              e.nivelRiesgo === 'AMARILLO' ? 'bg-yellow-400' : 'bg-green-500'
                            }`} />
                            {NIVEL_CONFIG[e.nivelRiesgo as keyof typeof NIVEL_CONFIG]?.label ?? e.nivelRiesgo}
                          </span>
                        )}
                        {e.nivelRiesgo === 'VERDE' && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-700">
                            <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                            Sin riesgo
                          </span>
                        )}
                        {e.esAc012 && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-gray-800 text-white">
                            AC012
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtrados.length > 100 && (
              <p className="px-6 py-3 text-xs text-gray-400 border-t border-gray-50">
                Mostrando 100 de {filtrados.length} estudiantes.
              </p>
            )}
          </div>
        </section>
      )}

      {/* AC012 — siempre visible cuando hay datos */}
      {!loading && ac012.length > 0 && (
        <section className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2">
            <ShieldAlert size={18} className="text-gray-700" />
            <h2 className="font-bold text-gray-800">Estudiantes AC012</h2>
            <span className="text-xs text-gray-400">({ac012.length})</span>
            <span className="text-xs text-gray-400 ml-1">— Introducción a la Vida Universitaria</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Nombre</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Código</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Documento</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Módulo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {ac012.map((e) => (
                  <tr key={e.codigo} className="hover:bg-gray-50/60 transition-colors">
                    <td className="px-6 py-3 font-medium text-gray-800">{nombreCompleto(e)}</td>
                    <td className="px-6 py-3 text-gray-500 font-mono text-xs">{e.codigo}</td>
                    <td className="px-6 py-3 text-gray-500 text-xs">{e.documento}</td>
                    <td className="px-6 py-3 text-gray-600 text-xs">{e.moduloAcu012}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Estado vacío */}
      {!loading && !riesgoData && ac012.length === 0 && (
        <div className="flex flex-col items-center gap-4 py-20 text-gray-400">
          <AlertTriangle size={48} className="opacity-20" />
          <p className="text-sm">No se pudieron cargar los datos del SIA.</p>
          <button onClick={cargar} className="text-xs underline hover:text-red-600 transition-colors">Reintentar</button>
        </div>
      )}
    </div>
  );
}

// ── Vista Psicólogo ───────────────────────────────────────────────────────────

function PsicologoDashboard() {
  const navigate = useNavigate();
  const [ac012, setAc012] = useState<EstudianteAC012[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    alertsApi
      .get<EstudianteAC012[]>('/alertas/riesgo/estudiantes/ac012')
      .then((r) => setAc012(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold" style={{ color: '#C0392B' }}>Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">Panel de seguimiento — SAT UFPS</p>
      </div>

      {/* Accesos rápidos */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <button
          onClick={() => navigate('/psicologo/casos')}
          className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 text-left hover:shadow-md hover:border-teal-200 transition-all group"
        >
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2.5 rounded-xl bg-teal-50 text-teal-600 group-hover:bg-teal-100 transition-colors">
              <Stethoscope size={20} />
            </div>
            <h3 className="font-bold text-gray-800">Mis casos</h3>
          </div>
          <p className="text-sm text-gray-500">Ver citas pendientes y estudiantes derivados para atención psicológica</p>
          <p className="text-xs text-teal-600 font-semibold mt-3">Ir a mis casos →</p>
        </button>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600">
              <BookOpen size={20} />
            </div>
            <h3 className="font-bold text-gray-800">Bitácoras</h3>
          </div>
          <p className="text-sm text-gray-500">Accede a las bitácoras individuales desde la vista de tus casos activos</p>
        </div>
      </div>

      {/* AC012 */}
      <section className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2">
          <ShieldAlert size={18} className="text-gray-600" />
          <h2 className="font-bold text-gray-800">Estudiantes AC012</h2>
          <span className="text-xs text-gray-400">({ac012.length})</span>
        </div>
        {loading ? (
          <div className="flex justify-center py-10">
            <div className="w-8 h-8 rounded-full border-4 border-gray-200 border-t-teal-600 animate-spin" />
          </div>
        ) : ac012.length === 0 ? (
          <p className="px-6 py-10 text-sm text-center text-gray-400">Sin datos disponibles.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Nombre</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Código</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Módulo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {ac012.map((e) => (
                  <tr key={e.codigo} className="hover:bg-gray-50/60 transition-colors">
                    <td className="px-6 py-3 font-medium text-gray-800">{nombreCompleto(e)}</td>
                    <td className="px-6 py-3 text-gray-500 font-mono text-xs">{e.codigo}</td>
                    <td className="px-6 py-3 text-gray-600 text-xs">{e.moduloAcu012}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

// ── Vista genérica (Médico / Coordinador) ─────────────────────────────────────

function GenericDashboard() {
  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold" style={{ color: '#C0392B' }}>Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">Sistema de Alertas Tempranas — UFPS</p>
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
            <p className={`text-4xl font-extrabold ${color} mt-1`}>—</p>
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

  if (rol === 'VICERRECTOR') return <VicerrectorDashboard />;
  if (rol === 'PSICOLOGO') return <PsicologoDashboard />;
  return <GenericDashboard />;
}
