import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Eye, Download, ChevronLeft, ChevronRight } from 'lucide-react';
import type { EstudianteRiesgoSnapshot } from '../../alerts/services/riesgoService';
import type { NivelRiesgo } from '../../materias/types';
import { abrirVistaImprimibleListado } from '../utils/imprimirListadoHTML';
import { NOMBRE_PROGRAMA_JEFE } from '../config/programaJefeDePlan';
import { useDebouncedValue } from '../../../hooks/useDebouncedValue';

const PAGE_SIZE_OPTIONS = [10, 25, 50, 100];

const NIVEL_CONFIG: Record<string, { label: string; bg: string; text: string; dot: string }> = {
  VERDE:    { label: 'Sin riesgo',      bg: 'bg-green-100',  text: 'text-green-700',  dot: 'bg-green-500'  },
  AMARILLO: { label: 'Riesgo Leve',     bg: 'bg-yellow-100', text: 'text-yellow-700', dot: 'bg-yellow-400' },
  NARANJA:  { label: 'Riesgo Moderado', bg: 'bg-orange-100', text: 'text-orange-700', dot: 'bg-orange-400' },
  ROJO:     { label: 'Riesgo Crítico',  bg: 'bg-red-100',    text: 'text-red-700',    dot: 'bg-red-500'    },
};

const FILTROS = [
  { key: 'ROJO',     label: 'Crítico'  },
  { key: 'NARANJA',  label: 'Moderado' },
  { key: 'AMARILLO', label: 'Leve'     },
  { key: 'AC012',    label: 'AC012'    },
] as const;

function snapshotToNivelRiesgo(e: EstudianteRiesgoSnapshot): NivelRiesgo | undefined {
  if (e.esAc012) return 'AC012';
  if (e.nivelRiesgo === 'ROJO') return 'Crítico';
  if (e.nivelRiesgo === 'NARANJA') return 'Moderado';
  if (e.nivelRiesgo === 'AMARILLO') return 'Leve';
  return undefined;
}

export interface JefePlanRiesgoEstudiantesTableProps {
  estudiantes: EstudianteRiesgoSnapshot[];
  periodoLabel: string;
}

export const JefePlanRiesgoEstudiantesTable = ({
  estudiantes,
  periodoLabel,
}: JefePlanRiesgoEstudiantesTableProps) => {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [filtroNivel, setFiltroNivel] = useState<string>('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  const debouncedSearch = useDebouncedValue(search, 250);

  const filtered = useMemo(() => {
    let lista = filtroNivel
      ? estudiantes.filter((e) =>
          filtroNivel === 'AC012' ? e.esAc012 : e.nivelRiesgo === filtroNivel,
        )
      : estudiantes;

    const q = debouncedSearch.trim().toLowerCase();
    if (q) {
      lista = lista.filter(
        (e) =>
          `${e.nombre} ${e.apellido}`.toLowerCase().includes(q) ||
          e.codigoEstudiante.toLowerCase().includes(q),
      );
    }
    return lista;
  }, [estudiantes, filtroNivel, debouncedSearch]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const descargarPdf = () => {
    abrirVistaImprimibleListado({
      titulo: 'Listado de estudiantes por riesgo - SAT',
      subtitulo: `${NOMBRE_PROGRAMA_JEFE} · Período ${periodoLabel} · ${filtered.length} estudiantes`,
      columnas: ['Código', 'Apellidos y nombres', 'Promedio', 'Nivel de riesgo'],
      filas: filtered.map((e) => {
        const cfg = NIVEL_CONFIG[e.nivelRiesgo] ?? NIVEL_CONFIG.VERDE;
        return [
          e.codigoEstudiante,
          `${e.apellido}, ${e.nombre}`,
          typeof e.promedio === 'number' ? e.promedio.toFixed(2) : '-',
          e.esAc012 ? 'AC012' : cfg.label,
        ];
      }),
    });
  };

  const verPerfil = (e: EstudianteRiesgoSnapshot) => {
    navigate(`/director/materias/0/estudiante/${e.codigoEstudiante}`, {
      state: {
        nombres: e.nombre,
        apellidos: e.apellido,
        codigo: e.codigoEstudiante,
        nivelRiesgo: snapshotToNivelRiesgo(e),
        codPrograma: e.programa,
        from: '/jefe-de-plan/inicio',
      },
    });
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100 flex flex-col lg:flex-row gap-3 items-start lg:items-center justify-between">
        <div className="flex items-center gap-2 border border-gray-200 rounded-xl px-3 py-2 w-full lg:w-80 focus-within:border-gray-400 transition-colors">
          <Search size={15} className="text-gray-400 shrink-0" />
          <input
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Buscar por nombre o código…"
            className="flex-1 outline-none text-sm text-gray-700 placeholder-gray-400 bg-transparent"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {FILTROS.map(({ key, label }) => {
            const active = filtroNivel === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => { setFiltroNivel(active ? '' : key); setPage(1); }}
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
              onClick={() => { setFiltroNivel(''); setPage(1); }}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-gray-400 hover:text-gray-600"
            >
              Limpiar
            </button>
          )}
          <button
            type="button"
            onClick={descargarPdf}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-gray-200 text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <Download size={14} />
            Descargar PDF
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-100">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Código</th>
              <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Estudiante</th>
              <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Promedio</th>
              <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Nivel de riesgo</th>
              <th className="px-6 py-3.5 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">Acciones</th>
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
                const cfg = NIVEL_CONFIG[e.nivelRiesgo] ?? NIVEL_CONFIG.VERDE;
                return (
                  <tr key={e.codigoEstudiante} className="hover:bg-gray-50/60 transition-colors">
                    <td className="px-6 py-3.5 text-sm font-mono text-gray-500">{e.codigoEstudiante}</td>
                    <td className="px-6 py-3.5 text-sm font-medium text-gray-800">
                      {e.apellido}, {e.nombre}
                    </td>
                    <td className="px-6 py-3.5 text-sm font-semibold text-gray-700">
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
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-gray-900 text-white">
                          <span className="w-1.5 h-1.5 rounded-full bg-gray-400" />AC012
                        </span>
                      ) : (
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ${cfg.bg} ${cfg.text}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
                          {cfg.label}
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => verPerfil(e)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-blue-600 border border-blue-200 hover:bg-blue-50 transition-colors"
                      >
                        <Eye size={13} />
                        Ver perfil
                      </button>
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
            Mostrando <span className="font-semibold text-gray-600">{paginated.length}</span> de{' '}
            <span className="font-semibold text-gray-600">{filtered.length}</span> estudiantes
          </p>
          <select
            value={pageSize}
            onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }}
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
              className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 disabled:opacity-30"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="text-xs text-gray-500 px-2">
              {currentPage} / {totalPages}
            </span>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 disabled:opacity-30"
            >
              <ChevronRight size={16} />
            </button>
          </nav>
        )}
      </div>
    </div>
  );
};

export default JefePlanRiesgoEstudiantesTable;
