import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Eye, Download, ChevronLeft, ChevronRight, ArrowUp, ArrowDown } from 'lucide-react';
import type { EstudianteMateria, Materia, NivelRiesgo } from '../../materias/types';
import { abrirVistaImprimibleListado } from '../utils/imprimirListadoHTML';
import { NOMBRE_PROGRAMA_JEFE } from '../config/programaJefeDePlan';
import { materiaNombre } from '../utils/listadoPrograma';
import { useDebouncedValue } from '../../../hooks/useDebouncedValue';

type SortField = 'codigo' | 'nombre' | 'materia';
type SortDir   = 'asc' | 'desc';

const PAGE_SIZE_OPTIONS = [10, 25, 50, 100];

const riskBadge: Record<NonNullable<NivelRiesgo> | 'SinRiesgo', { bg: string; text: string; label: string }> = {
  'Crítico':   { bg: 'bg-red-100',    text: 'text-red-700',    label: 'Crítico'    },
  'Moderado':  { bg: 'bg-amber-100',  text: 'text-amber-700',  label: 'Moderado'   },
  'Leve':      { bg: 'bg-yellow-100', text: 'text-yellow-700', label: 'Leve'       },
  'AC012':     { bg: 'bg-gray-900',   text: 'text-white',      label: 'AC012'      },
  'SinRiesgo': { bg: 'bg-green-100',  text: 'text-green-700',  label: 'Sin riesgo' },
};

const filterButtons: { label: string; value: NonNullable<NivelRiesgo> }[] = [
  { label: 'Riesgo Crítico',  value: 'Crítico'  },
  { label: 'Riesgo Moderado', value: 'Moderado' },
  { label: 'Riesgo Leve',     value: 'Leve'     },
  { label: 'AC012',           value: 'AC012'    },
];

interface SortButtonsProps {
  field: SortField;
  active: SortField | null;
  dir: SortDir;
  onSort: (field: SortField, dir: SortDir) => void;
}

const SortButtons = ({ field, active, dir, onSort }: SortButtonsProps) => (
  <span className="inline-flex flex-col ml-1.5 gap-0">
    <button
      type="button"
      onClick={() => onSort(field, 'asc')}
      className={`leading-none transition-colors ${active === field && dir === 'asc' ? 'text-red-600' : 'text-gray-300 hover:text-gray-500'}`}
      title="Ordenar ascendente"
    >
      <ArrowUp size={11} strokeWidth={2.5} />
    </button>
    <button
      type="button"
      onClick={() => onSort(field, 'desc')}
      className={`leading-none transition-colors ${active === field && dir === 'desc' ? 'text-red-600' : 'text-gray-300 hover:text-gray-500'}`}
      title="Ordenar descendente"
    >
      <ArrowDown size={11} strokeWidth={2.5} />
    </button>
  </span>
);

interface ActionIconButtonProps {
  tooltip: string;
  onClick: () => void;
  hoverClass: string;
  children: React.ReactNode;
}

const ActionIconButton = ({ tooltip, onClick, hoverClass, children }: ActionIconButtonProps) => (
  <div className="relative group/tip">
    <button
      type="button"
      onClick={onClick}
      aria-label={tooltip}
      className={`p-1.5 rounded-lg text-gray-400 transition-colors ${hoverClass}`}
    >
      {children}
    </button>
    <div className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-20 opacity-0 group-hover/tip:opacity-100 transition-opacity">
      <div className="bg-gray-800 text-white text-xs rounded-lg px-2.5 py-1.5 whitespace-nowrap shadow-lg">
        {tooltip}
      </div>
      <div className="w-2 h-2 bg-gray-800 rotate-45 mx-auto -mt-1" />
    </div>
  </div>
);

export interface JefePlanProgramaEstudiantesTableProps {
  estudiantes: EstudianteMateria[];
  materias: Materia[];
  periodoLabel: string;
}

export const JefePlanProgramaEstudiantesTable = ({
  estudiantes,
  materias,
  periodoLabel,
}: JefePlanProgramaEstudiantesTableProps) => {
  const navigate = useNavigate();
  const [search,    setSearch]    = useState('');
  const [filtros,   setFiltros]   = useState<Set<NonNullable<NivelRiesgo>>>(new Set());
  const [page,      setPage]      = useState(1);
  const [pageSize,  setPageSize]  = useState(10);
  const [sortField, setSortField] = useState<SortField | null>(null);
  const [sortDir,   setSortDir]   = useState<SortDir>('asc');

  const handleSort = (field: SortField, dir: SortDir) => {
    setSortField(field);
    setSortDir(dir);
    setPage(1);
  };

  const toggleFiltro = (value: NonNullable<NivelRiesgo>) => {
    setFiltros((prev) => {
      const next = new Set(prev);
      if (next.has(value)) next.delete(value);
      else next.add(value);
      return next;
    });
    setPage(1);
  };

  const debouncedSearch = useDebouncedValue(search, 250);

  const filtered = useMemo(() => {
    const q = debouncedSearch.toLowerCase().trim();
    return estudiantes.filter((e) => {
      const matchSearch = !q ||
        e.codigo.includes(q) ||
        e.apellidos.toLowerCase().includes(q) ||
        e.nombres.toLowerCase().includes(q) ||
        (e.nivelRiesgo?.toLowerCase().includes(q) ?? false) ||
        materiaNombre(materias, e.materiaId).toLowerCase().includes(q);
      const matchFiltro = filtros.size === 0 || (
        (filtros.has('AC012') && e.esAc012) ||
        (e.nivelRiesgo != null && filtros.has(e.nivelRiesgo as NonNullable<NivelRiesgo>))
      );
      return matchSearch && matchFiltro;
    });
  }, [estudiantes, debouncedSearch, filtros, materias]);

  const sorted = useMemo(() => {
    if (!sortField) return filtered;
    return [...filtered].sort((a, b) => {
      const ma = materiaNombre(materias, a.materiaId);
      const mb = materiaNombre(materias, b.materiaId);
      const aVal = sortField === 'codigo'
        ? a.codigo
        : sortField === 'materia'
          ? ma.toLowerCase()
          : `${a.apellidos} ${a.nombres}`.toLowerCase();
      const bVal = sortField === 'codigo'
        ? b.codigo
        : sortField === 'materia'
          ? mb.toLowerCase()
          : `${b.apellidos} ${b.nombres}`.toLowerCase();
      const cmp = aVal.localeCompare(bVal, 'es');
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [filtered, sortField, sortDir, materias]);

  const totalPages  = Math.max(1, Math.ceil(sorted.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paginated   = sorted.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const handleSearch   = (val: string) => { setSearch(val);   setPage(1); };
  const handlePageSize = (val: number) => { setPageSize(val); setPage(1); };

  const pageNumList = useMemo(() => {
    const total = totalPages;
    if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);
    if (currentPage <= 3)         return [1, 2, 3, 4, 5];
    if (currentPage >= total - 2) return [total - 4, total - 3, total - 2, total - 1, total];
    return [currentPage - 2, currentPage - 1, currentPage, currentPage + 1, currentPage + 2];
  }, [currentPage, totalPages]);

  const descargarListado = () => {
    const riesgoLabel = (e: EstudianteMateria) =>
      e.nivelRiesgo == null ? 'Sin riesgo' : e.nivelRiesgo;
    abrirVistaImprimibleListado({
      titulo: 'Listado de estudiantes - SAT (Jefe de Plan)',
      subtitulo: `${NOMBRE_PROGRAMA_JEFE} · Período ${periodoLabel} · Filtros de búsqueda aplicados (${sorted.length} registros)`,
      columnas: ['Código', 'Apellidos y nombres', 'Materia', 'Nivel de riesgo'],
      filas: sorted.map((e) => [
        e.codigo,
        `${e.apellidos}, ${e.nombres}`,
        materiaNombre(materias, e.materiaId),
        riesgoLabel(e),
      ]),
    });
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100 flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex items-center gap-2 border border-gray-200 rounded-xl px-3 py-2 w-full sm:w-72 focus-within:border-gray-400 transition-colors">
          <Search size={16} className="text-gray-400 shrink-0" />
          <input
            type="text"
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="Buscar por nombre, código o materia"
            className="flex-1 outline-none text-sm text-gray-700 placeholder-gray-400 bg-transparent"
          />
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
          <div className="flex items-center gap-2 flex-wrap justify-end">
            {filterButtons.map(({ label, value }) => {
              const isActive = filtros.has(value);
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => toggleFiltro(value)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    isActive ? 'text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                  style={isActive ? { backgroundColor: '#C0392B' } : {}}
                >
                  {label}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={descargarListado}
            disabled={sorted.length === 0}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Download size={14} />
            PDF / imprimir listado
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-100">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3.5 text-left">
                <span className="inline-flex items-center text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Código
                  <SortButtons field="codigo" active={sortField} dir={sortDir} onSort={handleSort} />
                </span>
              </th>
              <th className="px-6 py-3.5 text-left">
                <span className="inline-flex items-center text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Nombre
                  <SortButtons field="nombre" active={sortField} dir={sortDir} onSort={handleSort} />
                </span>
              </th>
              <th className="px-6 py-3.5 text-left">
                <span className="inline-flex items-center text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Materia
                  <SortButtons field="materia" active={sortField} dir={sortDir} onSort={handleSort} />
                </span>
              </th>
              <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Nivel de Riesgo
              </th>
              <th className="px-6 py-3.5 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {paginated.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-10 text-center text-sm text-gray-400 italic">
                  No se encontraron estudiantes con los filtros aplicados.
                </td>
              </tr>
            ) : (
              paginated.map((e) => {
                const riskKey = e.nivelRiesgo ?? 'SinRiesgo';
                const risk    = riskBadge[riskKey];

                return (
                  <tr key={`${e.id}-${e.materiaId}`} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 text-sm font-medium text-gray-800 whitespace-nowrap">
                      {e.codigo}
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-gray-800 whitespace-nowrap">
                      {e.apellidos}, {e.nombres}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600 max-w-[200px] truncate" title={materiaNombre(materias, e.materiaId)}>
                      {materiaNombre(materias, e.materiaId)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {/* AC012 tiene prioridad exclusiva: no se muestra nivel de riesgo si es AC012 */}
                      {e.esAc012 ? (
                        <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold bg-gray-800 text-white">
                          AC012
                        </span>
                      ) : (
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold ${risk.bg} ${risk.text}`}>
                          {risk.label}
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <div className="flex items-center justify-end gap-2">
                        <ActionIconButton
                          tooltip="Ver perfil de estudiante"
                          onClick={() => navigate(`/director/materias/${e.materiaId}/estudiante/${e.codigo}`, { state: { nombres: e.nombres, apellidos: e.apellidos, codigo: e.codigo, nivelRiesgo: e.nivelRiesgo } })}
                          hoverClass="hover:text-blue-600 hover:bg-blue-50"
                        >
                          <Eye size={16} />
                        </ActionIconButton>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="px-6 py-4 border-t border-gray-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <p className="text-xs text-gray-400">
            Mostrando{' '}
            <span className="font-semibold text-gray-600">{paginated.length}</span>{' '}
            de{' '}
            <span className="font-semibold text-gray-600">{sorted.length}</span>{' '}
            estudiantes
          </p>
          <select
            value={pageSize}
            onChange={(e) => handlePageSize(Number(e.target.value))}
            className="text-xs border border-gray-200 rounded-lg px-2 py-1 text-gray-600 focus:outline-none"
          >
            {PAGE_SIZE_OPTIONS.map((s) => (
              <option key={s} value={s}>{s} por página</option>
            ))}
          </select>
        </div>

        {totalPages > 1 && (
          <nav className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 disabled:opacity-30 transition-colors"
            >
              <ChevronLeft size={16} />
            </button>

            {pageNumList.map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setPage(n)}
                className={`w-8 h-8 rounded-lg text-xs font-semibold transition-colors ${
                  n === currentPage ? 'text-white' : 'text-gray-500 hover:bg-gray-100'
                }`}
                style={n === currentPage ? { backgroundColor: '#C0392B' } : {}}
              >
                {n}
              </button>
            ))}

            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 disabled:opacity-30 transition-colors"
            >
              <ChevronRight size={16} />
            </button>
          </nav>
        )}
      </div>
    </div>
  );
};

export default JefePlanProgramaEstudiantesTable;
