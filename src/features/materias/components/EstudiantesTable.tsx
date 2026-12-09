import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ChevronLeft, ChevronRight, ArrowUp, ArrowDown } from 'lucide-react';
import type { EstudianteMateria, NivelRiesgo } from '../types';
import type { PostulacionBackend } from '../services/postulacionService';
import { followupApi } from '../../../lib/axios';
import { API_ENDPOINTS } from '../../../config/apiEndpoints';
import { useDebouncedValue } from '../../../hooks/useDebouncedValue';

type SortField = 'codigo' | 'nombre';
type SortDir   = 'asc' | 'desc';

const PAGE_SIZE_OPTIONS = [10, 25, 50, 100];

const riskBadge: Record<NonNullable<NivelRiesgo> | 'SinRiesgo', { bg: string; text: string; label: string }> = {
  'Crítico':   { bg: 'bg-red-100',    text: 'text-red-700',    label: 'Crítico'    },
  'Moderado':  { bg: 'bg-amber-100',  text: 'text-amber-700',  label: 'Moderado'   },
  'Leve':      { bg: 'bg-yellow-100', text: 'text-yellow-700', label: 'Leve'       },
  'AC012':     { bg: 'bg-gray-900',   text: 'text-white',      label: 'AC012'      },
  'SinRiesgo': { bg: 'bg-green-100',  text: 'text-green-700',  label: 'Sin riesgo' },
};

const seguimientoBadge: Record<string, { bg: string; text: string; label: string }> = {
  // estados en español (backend actual)
  SIN_ATENDER:            { bg: 'bg-amber-100',  text: 'text-amber-700',  label: 'Sin atender'  },
  EN_REVISION:            { bg: 'bg-blue-100',   text: 'text-blue-700',   label: 'En revisión'  },
  NOTIFICADO_PARA_CITA:   { bg: 'bg-purple-100', text: 'text-purple-700', label: 'Cita agendada'},
  ATENDIDO:               { bg: 'bg-green-100',  text: 'text-green-700',  label: 'Atendido'     },
  RECHAZADO:              { bg: 'bg-red-100',    text: 'text-red-700',    label: 'Rechazado'    },
  // aliases en inglés (compatibilidad hacia atrás)
  PENDIENTE:              { bg: 'bg-amber-100',  text: 'text-amber-700',  label: 'En revisión'  },
  APROBADA:               { bg: 'bg-green-100',  text: 'text-green-700',  label: 'Aprobado'     },
  RECHAZADA:              { bg: 'bg-red-100',    text: 'text-red-700',    label: 'Rechazado'    },
  PENDING:                { bg: 'bg-amber-100',  text: 'text-amber-700',  label: 'Pendiente'    },
  IN_REVIEW:              { bg: 'bg-blue-100',   text: 'text-blue-700',   label: 'En revisión'  },
  APPOINTMENT_SCHEDULED:  { bg: 'bg-purple-100', text: 'text-purple-700', label: 'Cita agendada'},
  ATTENDED:               { bg: 'bg-green-100',  text: 'text-green-700',  label: 'Atendido'     },
  REJECTED:               { bg: 'bg-red-100',    text: 'text-red-700',    label: 'Rechazado'    },
};

function formatEstadoMatricula(estado?: string): string {
  if (!estado) return 'Sin dato';
  const upper = estado.trim().toUpperCase();
  if (!upper || upper === 'NO PROPORCIONADO' || upper === 'NO_PROPORCIONADO' || upper === 'DESCONOCIDO' || upper === 'SIN DATO') {
    return 'Sin dato';
  }
  if (upper === 'MATRICULADO' || upper === 'ACTIVO' || upper.includes('MATRICUL')) return 'Matriculado';
  if (upper === 'CANCELADO') return 'Cancelado';
  return estado.charAt(0).toUpperCase() + estado.slice(1).toLowerCase();
}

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

interface EstudiantesTableProps {
  estudiantes: EstudianteMateria[];
  materiaId: string;
}

export const EstudiantesTable = ({ estudiantes, materiaId }: EstudiantesTableProps) => {
  const navigate = useNavigate();
  // Postulaciones cargadas desde MongoDB (backend)
  const [postulacionesApi, setPostulacionesApi] = useState<PostulacionBackend[]>([]);
  const [search,    setSearch]    = useState('');
  const [filtros,   setFiltros]   = useState<Set<NonNullable<NivelRiesgo>>>(new Set());
  const [page,      setPage]      = useState(1);
  const [pageSize,  setPageSize]  = useState(10);
  const [sortField, setSortField] = useState<SortField | null>(null);
  const [sortDir,   setSortDir]   = useState<SortDir>('asc');

  useEffect(() => {
    // Cargar postulaciones desde el backend con el estado real (SIN_ATENDER, EN_REVISION, etc.)
    followupApi.get<PostulacionBackend[]>(API_ENDPOINTS.followup.postulaciones)
      .then(r => setPostulacionesApi(r.data))
      .catch(() => setPostulacionesApi([]));
  }, []);

  const handleSort = (field: SortField, dir: SortDir) => {
    setSortField(field);
    setSortDir(dir);
    setPage(1);
  };

  const toggleFiltro = (value: NonNullable<NivelRiesgo>) => {
    setFiltros((prev) => {
      const next = new Set(prev);
      if (next.has(value)) { next.delete(value); } else { next.add(value); }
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
        (e.nivelRiesgo?.toLowerCase().includes(q) ?? false);
      const matchFiltro = filtros.size === 0 || (
        (filtros.has('AC012') && e.esAc012) ||
        filtros.has(e.nivelRiesgo as NonNullable<NivelRiesgo>)
      );
      return matchSearch && matchFiltro;
    });
  }, [estudiantes, debouncedSearch, filtros]);

  const sorted = useMemo(() => {
    if (!sortField) return filtered;
    return [...filtered].sort((a, b) => {
      const aVal = sortField === 'codigo'
        ? a.codigo
        : `${a.apellidos} ${a.nombres}`.toLowerCase();
      const bVal = sortField === 'codigo'
        ? b.codigo
        : `${b.apellidos} ${b.nombres}`.toLowerCase();
      const cmp = aVal.localeCompare(bVal, 'es');
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [filtered, sortField, sortDir]);

  const totalPages  = Math.max(1, Math.ceil(sorted.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paginated   = sorted.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const handleSearch   = (val: string) => { setSearch(val);   setPage(1); };
  const handlePageSize = (val: number) => { setPageSize(val); setPage(1); };

  const pageNumbers = () => {
    const total = totalPages;
    if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);
    if (currentPage <= 3)          return [1, 2, 3, 4, 5];
    if (currentPage >= total - 2)  return [total - 4, total - 3, total - 2, total - 1, total];
    return [currentPage - 2, currentPage - 1, currentPage, currentPage + 1, currentPage + 2];
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      {/* Toolbar */}
      <div className="px-6 py-4 border-b border-gray-100 flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex items-center gap-2 border border-gray-200 rounded-xl px-3 py-2 w-full sm:w-72 focus-within:border-gray-400 transition-colors">
          <Search size={16} className="text-gray-400 shrink-0" />
          <input
            type="text"
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="Buscar por nombre o código"
            className="flex-1 outline-none text-sm text-gray-700 placeholder-gray-400 bg-transparent"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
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
      </div>

      {/* Table */}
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
              <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Nivel de Riesgo
              </th>
              <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Matrícula
              </th>
              <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Seguimiento
              </th>
              <th className="px-6 py-3.5 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {paginated.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-10 text-center text-sm text-gray-400 italic">
                  No se encontraron estudiantes con los filtros aplicados.
                </td>
              </tr>
            ) : (
              paginated.map((e) => {
                // AC012 tiene prioridad exclusiva sobre el nivel de riesgo
                const riskKey   = e.esAc012 ? 'AC012' : (e.nivelRiesgo ?? 'SinRiesgo');
                const risk      = riskBadge[riskKey];
                // Buscar postulación por código de estudiante (datos de MongoDB)
                const postulacion = postulacionesApi.find(
                  (p) => p.studentCode === e.codigo,
                );
                const seguimiento = postulacion ? seguimientoBadge[postulacion.status] : null;

                return (
                  <tr key={e.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 text-sm font-medium text-gray-800 whitespace-nowrap">
                      {e.codigo}
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-gray-800 whitespace-nowrap">
                      {e.apellidos}, {e.nombres}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold ${risk.bg} ${risk.text}`}>
                        {risk.label}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {formatEstadoMatricula(e.estadoMatricula)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {seguimiento ? (
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold ${seguimiento.bg} ${seguimiento.text}`}>
                          {seguimiento.label}
                        </span>
                      ) : (
                        <span className="text-xs text-gray-400">Sin postular</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => navigate(`/materias/${materiaId}/estudiante/${e.id}`, { state: { nombres: e.nombres, apellidos: e.apellidos, codigo: e.codigo, nivelRiesgo: e.nivelRiesgo, codPrograma: e.codPrograma } })}
                          className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white transition-colors"
                          style={{ backgroundColor: '#C0392B' }}
                          onMouseEnter={(ev) => { ev.currentTarget.style.backgroundColor = '#a93226'; }}
                          onMouseLeave={(ev) => { ev.currentTarget.style.backgroundColor = '#C0392B'; }}
                        >
                          Permanencia
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Footer */}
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
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 disabled:opacity-30 transition-colors"
            >
              <ChevronLeft size={16} />
            </button>

            {pageNumbers().map((n) => (
              <button
                key={n}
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

export default EstudiantesTable;
