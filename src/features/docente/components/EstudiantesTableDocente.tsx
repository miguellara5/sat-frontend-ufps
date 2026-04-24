import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Eye, UserPlus, ArrowUp, ArrowDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { RiskBadge } from './RiskBadge';
import type { EstudianteGrupoUI, NivelRiesgoDocente } from '../types';

type SortField = 'codigo' | 'nombres';
type SortDir   = 'asc' | 'desc';

const PAGE_SIZE_OPTIONS = [10, 25, 50];

const FILTRO_OPTIONS: { label: string; value: NonNullable<NivelRiesgoDocente> }[] = [
  { label: 'Crítico',  value: 'Crítico'  },
  { label: 'Moderado', value: 'Moderado' },
  { label: 'Leve',     value: 'Leve'     },
  { label: 'AC012',    value: 'AC012'    },
];

interface EstudiantesTableDocenteProps {
  estudiantes: EstudianteGrupoUI[];
  materiaKey: string; // para construir la ruta de detalle
}

export const EstudiantesTableDocente = ({
  estudiantes,
  materiaKey,
}: EstudiantesTableDocenteProps) => {
  const navigate = useNavigate();

  const [search,    setSearch]    = useState('');
  const [filtros,   setFiltros]   = useState<Set<NonNullable<NivelRiesgoDocente>>>(new Set());
  const [page,      setPage]      = useState(1);
  const [pageSize,  setPageSize]  = useState(10);
  const [sortField, setSortField] = useState<SortField | null>(null);
  const [sortDir,   setSortDir]   = useState<SortDir>('asc');

  const handleSort = (field: SortField, dir: SortDir) => {
    setSortField(field);
    setSortDir(dir);
    setPage(1);
  };

  const toggleFiltro = (value: NonNullable<NivelRiesgoDocente>) => {
    setFiltros((prev) => {
      const next = new Set(prev);
      if (next.has(value)) { next.delete(value); } else { next.add(value); }
      return next;
    });
    setPage(1);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return estudiantes.filter((e) => {
      const matchSearch =
        !q ||
        e.codigo.toLowerCase().includes(q) ||
        e.nombres.toLowerCase().includes(q) ||
        e.apellidos.toLowerCase().includes(q);

      const matchFiltro =
        filtros.size === 0 ||
        (e.nivelRiesgo !== null && filtros.has(e.nivelRiesgo));

      return matchSearch && matchFiltro;
    });
  }, [estudiantes, search, filtros]);

  const sorted = useMemo(() => {
    if (!sortField) return filtered;
    return [...filtered].sort((a, b) => {
      const va = sortField === 'codigo' ? a.codigo : `${a.apellidos} ${a.nombres}`;
      const vb = sortField === 'codigo' ? b.codigo : `${b.apellidos} ${b.nombres}`;
      return sortDir === 'asc' ? va.localeCompare(vb) : vb.localeCompare(va);
    });
  }, [filtered, sortField, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const paginated  = sorted.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
      {/* Barra de herramientas */}
      <div className="flex flex-wrap items-center gap-3 px-5 pt-5 pb-4 border-b border-gray-100">
        {/* Búsqueda */}
        <div className="relative flex-1 min-w-[180px]">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Buscar por nombre o código..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-gray-200 bg-gray-50 focus:outline-none focus:border-red-400 focus:bg-white transition-colors"
          />
        </div>

        {/* Filtros de riesgo */}
        <div className="flex flex-wrap gap-2">
          {FILTRO_OPTIONS.map(({ label, value }) => {
            const active = filtros.has(value);
            return (
              <button
                key={value}
                type="button"
                onClick={() => toggleFiltro(value)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                  active
                    ? 'bg-red-600 text-white border-red-600'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-red-300 hover:text-red-600'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* Tamaño de página */}
        <select
          value={pageSize}
          onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }}
          className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 text-gray-600 focus:outline-none focus:border-red-400"
        >
          {PAGE_SIZE_OPTIONS.map((s) => (
            <option key={s} value={s}>{s} / pág.</option>
          ))}
        </select>
      </div>

      {/* Tabla */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase tracking-wide">
              <th className="text-left py-3 px-5">
                <button type="button" className="flex items-center gap-0.5" onClick={() => handleSort('codigo', sortDir === 'asc' ? 'desc' : 'asc')}>
                  Código
                  {sortField === 'codigo'
                    ? sortDir === 'asc' ? <ArrowUp size={11} className="text-red-600" /> : <ArrowDown size={11} className="text-red-600" />
                    : <ArrowUp size={11} className="text-gray-300" />}
                </button>
              </th>
              <th className="text-left py-3 px-4">
                <button type="button" className="flex items-center gap-0.5" onClick={() => handleSort('nombres', sortDir === 'asc' ? 'desc' : 'asc')}>
                  Estudiante
                  {sortField === 'nombres'
                    ? sortDir === 'asc' ? <ArrowUp size={11} className="text-red-600" /> : <ArrowDown size={11} className="text-red-600" />
                    : <ArrowUp size={11} className="text-gray-300" />}
                </button>
              </th>
              <th className="text-left py-3 px-4">Riesgo</th>
              <th className="text-left py-3 px-4">Asistencia</th>
              <th className="text-left py-3 px-4">Estado</th>
              <th className="py-3 px-4 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {paginated.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-10 text-center text-sm text-gray-400">
                  No se encontraron estudiantes con los filtros aplicados.
                </td>
              </tr>
            ) : (
              paginated.map((e) => (
                <tr
                  key={e.codigo}
                  className="hover:bg-gray-50/60 transition-colors cursor-pointer"
                  onClick={() => navigate(`/docente/materias/${materiaKey}/estudiante/${e.codigo}`)}
                >
                  <td className="py-3 px-5 font-mono text-xs text-gray-500">{e.codigo}</td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-red-50 flex items-center justify-center text-red-600 text-xs font-bold shrink-0">
                        {e.nombres.charAt(0)}{e.apellidos.charAt(0)}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{e.apellidos}, {e.nombres}</p>
                        {e.correo && <p className="text-xs text-gray-400">{e.correo}</p>}
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <RiskBadge nivel={e.nivelRiesgo} />
                  </td>
                  <td className="py-3 px-4">
                    {e.asistencia !== null ? (
                      <span className={`text-sm font-semibold ${
                        e.asistencia >= 80 ? 'text-green-600' :
                        e.asistencia >= 60 ? 'text-amber-600' : 'text-red-600'
                      }`}>
                        {e.asistencia.toFixed(1)}%
                      </span>
                    ) : (
                      <span className="text-xs text-gray-400 italic">N/D</span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded ${
                      e.estado === 'ACTIVO' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                    }`}>
                      {e.estado}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex items-center gap-1" onClick={(ev) => ev.stopPropagation()}>
                      <button
                        type="button"
                        title="Ver perfil"
                        className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                        onClick={() => navigate(`/docente/materias/${materiaKey}/estudiante/${e.codigo}`)}
                      >
                        <Eye size={15} />
                      </button>
                      <button
                        type="button"
                        title="Postular al SAT"
                        className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                        onClick={() => navigate(`/docente/materias/${materiaKey}/estudiante/${e.codigo}/postular`)}
                      >
                        <UserPlus size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Paginación */}
      <div className="flex items-center justify-between px-5 py-3 border-t border-gray-100 text-xs text-gray-500">
        <span>
          {sorted.length === 0 ? 'Sin resultados' :
            `${(page - 1) * pageSize + 1}–${Math.min(page * pageSize, sorted.length)} de ${sorted.length}`}
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={page === 1}
            onClick={() => setPage((p) => p - 1)}
            className="p-1 rounded disabled:opacity-30 hover:text-gray-700 transition-colors"
          >
            <ChevronLeft size={14} />
          </button>
          <span className="px-2 font-medium text-gray-700">{page} / {totalPages}</span>
          <button
            type="button"
            disabled={page === totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="p-1 rounded disabled:opacity-30 hover:text-gray-700 transition-colors"
          >
            <ChevronRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
};
