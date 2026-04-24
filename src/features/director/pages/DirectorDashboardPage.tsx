import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search, Users, AlertTriangle, ChevronLeft, ChevronRight,
  Printer, GraduationCap, Circle,
} from 'lucide-react';
import { programaService } from '../services/programaService';
import type { EstudianteProgramaSIA } from '../services/programaService';
import { calcularNivelRiesgo, NIVEL_RIESGO_CONFIG } from '../types';
import type { NivelRiesgoDirector, EstadisticasPrograma } from '../types';

const PROGRAMA_DEFAULT = '2118';
const PROGRAMA_NOMBRE  = 'Ingeniería de Sistemas';

const PERIODOS_DISPONIBLES = ['2024-1', '2024-2', '2025-1', '2025-2', '2026-1'];
const PERIODO_ACTUAL        = '2026-1';

type FiltroRiesgo = 'TODOS' | NivelRiesgoDirector;

function Semaforo({ nivel }: { nivel: NivelRiesgoDirector }) {
  const cfg = NIVEL_RIESGO_CONFIG[nivel];
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full ${cfg.bg} ${cfg.text} border ${cfg.border}`}>
      <Circle size={8} className={`fill-current ${cfg.dot.replace('bg-', 'text-')}`} />
      {cfg.label}
    </span>
  );
}

export const DirectorDashboardPage = () => {
  const navigate                      = useNavigate();
  const [estudiantes, setEstudiantes] = useState<EstudianteProgramaSIA[]>([]);
  const [loading, setLoading]         = useState(true);
  const [apiError, setApiError]       = useState(false);
  const [periodo, setPeriodo]         = useState(PERIODO_ACTUAL);
  const [busqueda, setBusqueda]       = useState('');
  const [filtroRiesgo, setFiltroRiesgo] = useState<FiltroRiesgo>('TODOS');
  const printRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const load = () => {
      setLoading(true);
      setApiError(false);
      programaService
        .getEstudiantesPrograma(PROGRAMA_DEFAULT)
        .then((r) => setEstudiantes(r.data))
        .catch(() => setApiError(true))
        .finally(() => setLoading(false));
    };
    load();
  }, [periodo]);

  const enriquecidos = useMemo(
    () =>
      estudiantes.map((e) => ({
        ...e,
        nivelCalculado: calcularNivelRiesgo(e.riesgo, e.ac012),
      })),
    [estudiantes],
  );

  const stats: EstadisticasPrograma = useMemo(() => ({
    totalEstudiantes: enriquecidos.length,
    criticos:  enriquecidos.filter((e) => e.nivelCalculado === 'Crítico').length,
    moderados: enriquecidos.filter((e) => e.nivelCalculado === 'Moderado').length,
    leves:     enriquecidos.filter((e) => e.nivelCalculado === 'Leve').length,
    ac012:     enriquecidos.filter((e) => e.nivelCalculado === 'AC012').length,
    sinRiesgo: enriquecidos.filter((e) => e.nivelCalculado === 'Sin riesgo').length,
  }), [enriquecidos]);

  const visible = useMemo(() => {
    let lista = enriquecidos;
    if (filtroRiesgo !== 'TODOS') {
      lista = lista.filter((e) => e.nivelCalculado === filtroRiesgo);
    }
    if (busqueda.trim()) {
      const q = busqueda.trim().toLowerCase();
      lista = lista.filter(
        (e) =>
          e.codigo.toLowerCase().includes(q) ||
          e.nombre.toLowerCase().includes(q) ||
          e.apellido.toLowerCase().includes(q),
      );
    }
    return lista;
  }, [enriquecidos, filtroRiesgo, busqueda]);

  const handleBuscarCodigo = () => {
    const exacto = enriquecidos.find(
      (e) => e.codigo.toLowerCase() === busqueda.trim().toLowerCase(),
    );
    if (exacto) {
      navigate(`/director/materias/${PROGRAMA_DEFAULT}_000000_1/estudiante/${exacto.codigo}`);
    }
  };

  const handleImprimir = () => window.print();

  const periodoPrevio = () => {
    const idx = PERIODOS_DISPONIBLES.indexOf(periodo);
    if (idx > 0) setPeriodo(PERIODOS_DISPONIBLES[idx - 1]);
  };
  const periodoSiguiente = () => {
    const idx = PERIODOS_DISPONIBLES.indexOf(periodo);
    if (idx < PERIODOS_DISPONIBLES.length - 1) setPeriodo(PERIODOS_DISPONIBLES[idx + 1]);
  };

  const FILTROS: { label: string; value: FiltroRiesgo; count: number; color: string }[] = [
    { label: 'Todos',      value: 'TODOS',      count: stats.totalEstudiantes, color: 'bg-gray-100 text-gray-700 border-gray-200' },
    { label: 'Crítico',    value: 'Crítico',    count: stats.criticos,         color: 'bg-red-100 text-red-700 border-red-200'     },
    { label: 'Moderado',   value: 'Moderado',   count: stats.moderados,        color: 'bg-orange-100 text-orange-700 border-orange-200' },
    { label: 'Leve',       value: 'Leve',       count: stats.leves,            color: 'bg-yellow-100 text-yellow-700 border-yellow-200' },
    { label: 'AC012',      value: 'AC012',      count: stats.ac012,            color: 'bg-purple-100 text-purple-700 border-purple-200' },
    { label: 'Sin riesgo', value: 'Sin riesgo', count: stats.sinRiesgo,        color: 'bg-green-100 text-green-700 border-green-200'    },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-6 print:space-y-4">
      {/* HEADER */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold" style={{ color: '#C0392B' }}>
            Inicio — Jefe de Plan
          </h1>
          <div className="flex items-center gap-2 mt-1 text-sm text-gray-500">
            <GraduationCap size={14} />
            <span>{PROGRAMA_NOMBRE} · Programa {PROGRAMA_DEFAULT}</span>
          </div>
        </div>

        {/* Selector de Periodo */}
        <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3 py-2 print:hidden">
          <button
            type="button"
            onClick={periodoPrevio}
            disabled={PERIODOS_DISPONIBLES.indexOf(periodo) === 0}
            className="p-1 rounded-lg hover:bg-gray-100 disabled:opacity-30 transition-colors"
          >
            <ChevronLeft size={16} />
          </button>
          <span className="text-sm font-semibold text-gray-800 min-w-[60px] text-center">
            {periodo}
          </span>
          <button
            type="button"
            onClick={periodoSiguiente}
            disabled={PERIODOS_DISPONIBLES.indexOf(periodo) === PERIODOS_DISPONIBLES.length - 1}
            className="p-1 rounded-lg hover:bg-gray-100 disabled:opacity-30 transition-colors"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* SEMÁFORO: STATS CARDS */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {[
          { label: 'Total Estudiantes', value: stats.totalEstudiantes, dot: 'bg-gray-400',   bg: 'bg-gray-50',    text: 'text-gray-700'    },
          { label: 'Riesgo Crítico',    value: stats.criticos,         dot: 'bg-red-500',    bg: 'bg-red-50',     text: 'text-red-700'     },
          { label: 'Riesgo Moderado',   value: stats.moderados,        dot: 'bg-orange-500', bg: 'bg-orange-50',  text: 'text-orange-700'  },
          { label: 'Riesgo Leve',       value: stats.leves,            dot: 'bg-yellow-400', bg: 'bg-yellow-50',  text: 'text-yellow-700'  },
          { label: 'Con AC012',         value: stats.ac012,            dot: 'bg-purple-500', bg: 'bg-purple-50',  text: 'text-purple-700'  },
        ].map(({ label, value, dot, bg, text }) => (
          <div key={label} className={`${bg} rounded-2xl p-4 border border-current/10`}>
            <div className="flex items-center gap-2 mb-1">
              <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${dot}`} />
              <p className={`text-xs font-medium ${text} truncate`}>{label}</p>
            </div>
            <p className={`text-2xl font-bold ${text}`}>
              {loading ? '—' : value}
            </p>
          </div>
        ))}
      </div>

      {/* BÚSQUEDA + BOTÓN PDF */}
      <div className="flex flex-wrap gap-3 items-center print:hidden">
        <div className="flex-1 min-w-[240px] relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleBuscarCodigo()}
            placeholder="Buscar estudiante por código o nombre..."
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:border-red-400 transition-colors"
          />
        </div>
        <button
          type="button"
          onClick={handleBuscarCodigo}
          className="px-4 py-2.5 rounded-xl text-white text-sm font-semibold"
          style={{ backgroundColor: '#C0392B' }}
        >
          Buscar
        </button>
        <button
          type="button"
          onClick={handleImprimir}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
        >
          <Printer size={15} />
          Descargar PDF
        </button>
      </div>

      {/* FILTROS POR RIESGO */}
      <div className="flex flex-wrap gap-2 print:hidden">
        {FILTROS.map(({ label, value, count, color }) => (
          <button
            key={value}
            type="button"
            onClick={() => setFiltroRiesgo(value)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
              filtroRiesgo === value
                ? `${color} ring-2 ring-offset-1 ring-current/30`
                : `bg-white border-gray-200 text-gray-600 hover:border-gray-300`
            }`}
          >
            {label} ({count})
          </button>
        ))}
      </div>

      {/* AVISO API NO DISPONIBLE */}
      {apiError && (
        <div className="flex items-center gap-2 text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
          <AlertTriangle size={16} className="shrink-0" />
          No se pudo cargar la lista de estudiantes del SIA. Verifica la conexión con el servicio.
        </div>
      )}

      {/* TABLA DE ESTUDIANTES */}
      <div ref={printRef} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {/* Print header */}
        <div className="hidden print:block px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-900">
            Reporte de Estudiantes — {PROGRAMA_NOMBRE} · Periodo {periodo}
          </h2>
        </div>

        <div className="px-5 py-3 border-b border-gray-100 flex items-center gap-2">
          <Users size={16} className="text-gray-400" />
          <span className="text-sm font-semibold text-gray-700">
            Estudiantes del programa
          </span>
          <span className="ml-auto text-xs text-gray-400 print:hidden">
            {visible.length} de {stats.totalEstudiantes}
          </span>
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <div className="w-10 h-10 rounded-full border-4 border-gray-200 border-t-red-600 animate-spin" />
          </div>
        ) : visible.length === 0 ? (
          <div className="text-center py-16 text-gray-400 text-sm">
            {busqueda || filtroRiesgo !== 'TODOS'
              ? 'No hay estudiantes con los filtros seleccionados.'
              : 'No hay estudiantes registrados en el programa.'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/50 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  <th className="text-left px-5 py-3">Código</th>
                  <th className="text-left px-5 py-3">Estudiante</th>
                  <th className="text-left px-5 py-3">Correo</th>
                  <th className="text-left px-5 py-3">Nivel de Riesgo</th>
                  <th className="text-left px-5 py-3 print:hidden">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {visible.map((e) => (
                  <tr
                    key={e.codigo}
                    className="hover:bg-gray-50/50 transition-colors"
                  >
                    <td className="px-5 py-3 font-mono text-xs text-gray-500">{e.codigo}</td>
                    <td className="px-5 py-3">
                      <span className="font-medium text-gray-900">
                        {e.apellido}, {e.nombre}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-gray-500">{e.correo}</td>
                    <td className="px-5 py-3">
                      <Semaforo nivel={e.nivelCalculado} />
                    </td>
                    <td className="px-5 py-3 print:hidden">
                      <Link
                        to={`/director/materias/${PROGRAMA_DEFAULT}_000000_1/estudiante/${e.codigo}`}
                        className="text-xs font-semibold text-red-600 hover:text-red-800 transition-colors"
                      >
                        Ver perfil →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ACCESOS RÁPIDOS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 print:hidden">
        {[
          { label: 'Plan de Estudios',    desc: 'Ver todas las materias por semestre', to: '/director/materias',      icon: '📚' },
          { label: 'Postulaciones',        desc: 'Gestionar solicitudes pendientes',   to: '/director/postulaciones', icon: '📋' },
          { label: 'Reportes',             desc: 'Generar reportes de riesgo',         to: '/director/reportes',      icon: '📊' },
        ].map(({ label, desc, to, icon }) => (
          <Link
            key={to}
            to={to}
            className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 hover:shadow-md hover:border-red-200 transition-all group flex items-start gap-4"
          >
            <span className="text-2xl">{icon}</span>
            <div>
              <p className="text-sm font-semibold text-gray-900 group-hover:text-red-700 transition-colors">
                {label}
              </p>
              <p className="text-xs text-gray-500 mt-0.5">{desc}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default DirectorDashboardPage;
