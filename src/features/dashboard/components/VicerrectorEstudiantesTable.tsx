import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ChevronLeft, ChevronRight, Eye } from 'lucide-react';
import type { RiesgoListResponse } from '../../alerts/services/riesgoService';
import { useDebouncedValue } from '../../../hooks/useDebouncedValue';
import { getEstadoEstudianteDisplay } from '../../../utils/estadoEstudiante';

type EstudianteRow = RiesgoListResponse['estudiantes'][number];

const PAGE_SIZE_OPTIONS = [10, 25, 50, 100];

const nivelBadge: Record<string, string> = {
  VERDE:    'bg-green-100 text-green-700',
  AMARILLO: 'bg-yellow-100 text-yellow-700',
  NARANJA:  'bg-orange-100 text-orange-700',
  ROJO:     'bg-red-100 text-red-700',
};

const nivelLabel: Record<string, string> = {
  VERDE:    'Sin riesgo',
  AMARILLO: 'Riesgo leve',
  NARANJA:  'Riesgo moderado',
  ROJO:     'Riesgo crítico',
};

function backendToFrontendNivel(nr: string): 'Leve' | 'Moderado' | 'Crítico' | null {
  if (nr === 'ROJO')     return 'Crítico';
  if (nr === 'NARANJA')  return 'Moderado';
  if (nr === 'AMARILLO') return 'Leve';
  return null;
}

interface VicerrectorEstudiantesTableProps {
  estudiantes: EstudianteRow[];
  periodoLabel: string;
}

export const VicerrectorEstudiantesTable = ({
  estudiantes,
  periodoLabel,
}: VicerrectorEstudiantesTableProps) => {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  const debouncedSearch = useDebouncedValue(search, 250);

  const filtered = useMemo(() => {
    const q = debouncedSearch.toLowerCase().trim();
    if (!q) return estudiantes;
    return estudiantes.filter(
      (e) =>
        e.codigoEstudiante.includes(q) ||
        e.nombre.toLowerCase().includes(q) ||
        e.apellido.toLowerCase().includes(q) ||
        (e.nombrePrograma ?? e.programa).toLowerCase().includes(q),
    );
  }, [estudiantes, debouncedSearch]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
        <h2 className="text-sm font-semibold text-gray-700">
          Estudiantes institucionales · {periodoLabel}
          <span className="text-gray-400 font-normal ml-1">({filtered.length})</span>
        </h2>
        <div className="flex items-center gap-2 border border-gray-200 rounded-xl px-3 py-2 w-full sm:w-72 focus-within:border-gray-400 transition-colors">
          <Search size={16} className="text-gray-400 shrink-0" />
          <input
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Buscar por nombre, código o programa"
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
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Estado</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Promedio</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Riesgo</th>
              <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wide">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {paginated.map((e) => {
              const estadoDisplay = getEstadoEstudianteDisplay(e.activo, e.estado);
              return (
              <tr key={e.codigoEstudiante} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-3.5 font-medium text-gray-800">
                  {e.nombre} {e.apellido}
                </td>
                <td className="px-6 py-3.5 text-gray-500 font-mono text-xs">{e.codigoEstudiante}</td>
                <td className="px-6 py-3.5 text-gray-600 text-xs">{e.nombrePrograma || e.programa}</td>
                <td className="px-6 py-3.5">
                  <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${estadoDisplay.badgeClass}`}>
                    {estadoDisplay.label}
                  </span>
                </td>
                <td className="px-6 py-3.5 font-semibold text-gray-700">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span>{typeof e.promedio === 'number' ? e.promedio.toFixed(1) : '-'}</span>
                    {e.fuenteNotas === 'SIMULADA' && (
                      <span className="inline-flex px-2 py-0.5 rounded-full text-[11px] font-medium bg-amber-50 text-amber-700 border border-amber-200">
                        Notas simuladas
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-6 py-3.5">
                  {/* AC012 tiene prioridad exclusiva: no se muestra nivel de riesgo si es AC012 */}
                  {e.esAc012 ? (
                    <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-bold bg-gray-800 text-white">
                      AC012
                    </span>
                  ) : (
                    <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${nivelBadge[e.nivelRiesgo] ?? 'bg-gray-100 text-gray-600'}`}>
                      {nivelLabel[e.nivelRiesgo] ?? 'Sin riesgo'}
                    </span>
                  )}
                </td>
                <td className="px-6 py-3.5 text-right">
                  <button
                    type="button"
                    onClick={() => navigate(`/vicerrector/estudiante/${e.codigoEstudiante}`, {
                      state: { nombres: e.nombre, apellidos: e.apellido, codigo: e.codigoEstudiante, nivelRiesgo: backendToFrontendNivel(e.nivelRiesgo), codPrograma: e.programa, from: '/facultades' },
                    })}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-blue-600 border border-blue-200 hover:bg-blue-50 transition-colors"
                  >
                    <Eye size={13} />
                    Ver perfil
                  </button>
                </td>
              </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {filtered.length === 0 && (
        <p className="px-6 py-10 text-center text-sm text-gray-400">Sin estudiantes para mostrar.</p>
      )}

      {filtered.length > 0 && (
        <div className="px-6 py-3 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3 text-sm text-gray-500">
          <div className="flex items-center gap-2">
            <span>Filas por página</span>
            <select
              value={pageSize}
              onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }}
              className="border border-gray-200 rounded-lg px-2 py-1 text-sm"
            >
              {PAGE_SIZE_OPTIONS.map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="p-1.5 rounded-lg border border-gray-200 disabled:opacity-40 hover:bg-gray-50"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="px-2 text-xs">
              {currentPage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="p-1.5 rounded-lg border border-gray-200 disabled:opacity-40 hover:bg-gray-50"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default VicerrectorEstudiantesTable;
