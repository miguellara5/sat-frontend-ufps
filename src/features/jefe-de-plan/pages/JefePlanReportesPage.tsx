import { useEffect, useMemo, useState } from 'react';
import { Download, BarChart3, ListChecks, Calendar, ChevronUp, ChevronDown } from 'lucide-react';
import { usePostulacionesStore } from '../../../store/postulacionesStore';
import { RiskSummaryCards } from '../../materias/components/RiskSummaryCards';
import { NOMBRE_PROGRAMA_JEFE, COD_PROGRAMA_JEFE, PERIODO_SISTEMA, PERIODOS_PROGRAMA, type PeriodoPrograma } from '../config/programaJefeDePlan';
import { abrirVistaImprimibleListado } from '../utils/imprimirListadoHTML';
import { Badge } from '../../../components/ui/Badge';

// ── Tipos ordenamiento ────────────────────────────────────────────────────────
type SortDir = 'asc' | 'desc';
type SortKey = 'fecha' | 'estudiante' | 'estado' | 'categoria';

// ── Conteos de riesgo (usados para las tarjetas de resumen) ───────────────────
function conteosRiesgo(total: number, postulaciones: { estado: string }[]) {
  // Con datos reales no tenemos nivel de riesgo por postulación, así que mostramos
  // resumen de estados de postulaciones en lugar de niveles de riesgo académico.
  return {
    total,
    leve:     postulaciones.filter((e) => e.estado === 'PENDIENTE').length,
    moderado: postulaciones.filter((e) => e.estado === 'APROBADA').length,
    critico:  postulaciones.filter((e) => e.estado === 'RECHAZADA').length,
    ac012:    0,
  };
}

export const JefePlanReportesPage = () => {
  const [periodo, setPeriodo] = useState<PeriodoPrograma>(PERIODO_SISTEMA);
  const [filtroEstado, setFiltroEstado] = useState('');
  const [sortKey,  setSortKey]  = useState<SortKey>('fecha');
  const [sortDir,  setSortDir]  = useState<SortDir>('desc');

  const postulaciones       = usePostulacionesStore((s) => s.postulaciones);
  const cargarPostulaciones = usePostulacionesStore((s) => s.cargar);

  // Hidrata desde la API al montar
  useEffect(() => {
    cargarPostulaciones(COD_PROGRAMA_JEFE);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Filtra solo postulaciones del programa de este jefe de plan
  const postulacionesPrograma = useMemo(
    () => postulaciones.filter((p) =>
      p.carrera === NOMBRE_PROGRAMA_JEFE || p.carrera === COD_PROGRAMA_JEFE
    ),
    [postulaciones]
  );

  const resumenPost = useMemo(() => {
    const p = postulacionesPrograma;
    return {
      total: p.length,
      pend:  p.filter((x) => x.estado === 'PENDIENTE').length,
      aprob: p.filter((x) => x.estado === 'APROBADA').length,
      rech:  p.filter((x) => x.estado === 'RECHAZADA').length,
    };
  }, [postulacionesPrograma]);

  // Conteos para las tarjetas (basados en estados reales)
  const countsRiesgo = useMemo(
    () => conteosRiesgo(postulacionesPrograma.length, postulacionesPrograma.map(p => ({ estado: p.estado }))),
    [postulacionesPrograma]
  );

  // Filtrado por estado y ordenamiento
  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('asc'); }
  };

  const SortIcon = ({ k }: { k: SortKey }) =>
    sortKey === k
      ? (sortDir === 'asc' ? <ChevronUp size={12} className="inline ml-0.5" /> : <ChevronDown size={12} className="inline ml-0.5" />)
      : <ChevronUp size={12} className="inline ml-0.5 opacity-30" />;

  const filtradas = useMemo(() => {
    const base = filtroEstado
      ? postulacionesPrograma.filter(p => p.estado === filtroEstado)
      : postulacionesPrograma;
    return [...base].sort((a, b) => {
      const dir = sortDir === 'asc' ? 1 : -1;
      if (sortKey === 'fecha')      return (a.fechaPostulacion < b.fechaPostulacion ? -1 : 1) * dir;
      if (sortKey === 'estudiante') return `${a.estudianteApellidos} ${a.estudianteNombres}`.localeCompare(`${b.estudianteApellidos} ${b.estudianteNombres}`) * dir;
      if (sortKey === 'estado')     return a.estado.localeCompare(b.estado) * dir;
      return (a.categoria ?? '').localeCompare(b.categoria ?? '') * dir;
    });
  }, [postulacionesPrograma, filtroEstado, sortKey, sortDir]);

  const imprimirReporteRiesgo = () => {
    abrirVistaImprimibleListado({
      titulo: 'Reporte de postulaciones SAT',
      subtitulo: `${NOMBRE_PROGRAMA_JEFE} · Resumen de estados`,
      columnas: ['Indicador', 'Cantidad'],
      filas: [
        ['Total postulaciones', String(resumenPost.total)],
        ['Pendientes', String(resumenPost.pend)],
        ['Aprobadas / En proceso', String(resumenPost.aprob)],
        ['Rechazadas', String(resumenPost.rech)],
      ],
    });
  };

  const imprimirSeguimientos = () => {
    abrirVistaImprimibleListado({
      titulo: 'Reporte de seguimiento - postulaciones SAT',
      subtitulo: `${NOMBRE_PROGRAMA_JEFE} · ${filtradas.length} registros`,
      columnas: ['Fecha', 'Estudiante', 'Código', 'Estado', 'Categoría'],
      filas: filtradas.map((p) => {
        const fecha = new Date(p.fechaPostulacion).toLocaleString('es-CO', { dateStyle: 'short', timeStyle: 'short' });
        return [
          fecha,
          `${p.estudianteApellidos} ${p.estudianteNombres}`,
          p.estudianteCodigo,
          p.estado,
          p.categoria,
        ];
      }),
    });
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">

      {/* Cabecera */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold" style={{ color: '#C0392B' }}>
            Reportes
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Resumen de postulaciones y seguimiento para {NOMBRE_PROGRAMA_JEFE}
          </p>
        </div>

        {/* Selector de período (usado solo como referencia de visualización) */}
        <div className="flex items-center gap-2 bg-white p-1.5 rounded-2xl border border-gray-200 shadow-sm">
          <div className="pl-3 text-gray-400">
            <Calendar size={16} />
          </div>
          <select
            value={periodo}
            onChange={(e) => setPeriodo(e.target.value as PeriodoPrograma)}
            className="bg-transparent border-none text-sm font-semibold text-gray-700 focus:ring-0 pr-8"
          >
            {PERIODOS_PROGRAMA.map((p) => (
              <option key={p} value={p}>
                Período {p} {p === PERIODO_SISTEMA ? '(Actual)' : ''}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Tarjetas de resumen */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <h2 className="text-sm font-semibold text-gray-800 flex items-center gap-2">
            <BarChart3 size={18} className="text-red-500" />
            Resumen de postulaciones
          </h2>
          <button
            type="button"
            onClick={imprimirReporteRiesgo}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50"
          >
            <Download size={14} />
            PDF / imprimir resumen
          </button>
        </div>
        <RiskSummaryCards counts={countsRiesgo} />
      </section>

      {/* Postulaciones como seguimiento */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <h2 className="text-sm font-semibold text-gray-800 flex items-center gap-2">
            <ListChecks size={18} className="text-red-500" />
            Seguimiento – postulaciones SAT
          </h2>
          <button
            type="button"
            onClick={imprimirSeguimientos}
            disabled={filtradas.length === 0}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            <Download size={14} />
            PDF / imprimir listado
          </button>
        </div>

        {/* Tarjetas de conteo */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Total',      value: resumenPost.total,  color: 'bg-gray-50 text-gray-800 border-gray-200',   key: '' },
            { label: 'Pendientes', value: resumenPost.pend,   color: 'bg-amber-50 text-amber-900 border-amber-200', key: 'PENDIENTE' },
            { label: 'Aprobadas',  value: resumenPost.aprob,  color: 'bg-green-50 text-green-900 border-green-200', key: 'APROBADA' },
            { label: 'Rechazadas', value: resumenPost.rech,   color: 'bg-red-50 text-red-900 border-red-200',       key: 'RECHAZADA' },
          ].map((x) => (
            <button
              key={x.label}
              onClick={() => setFiltroEstado(filtroEstado === x.key ? '' : x.key)}
              className={`rounded-2xl border p-4 text-left transition-all ${x.color} ${filtroEstado === x.key ? 'ring-2 ring-red-400' : 'hover:shadow-sm'}`}
            >
              <p className="text-xs font-semibold opacity-80">{x.label}</p>
              <p className="text-2xl font-bold mt-0.5">{x.value}</p>
            </button>
          ))}
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <span className="text-sm font-semibold text-gray-800">
              {filtroEstado ? `Postulaciones: ${filtroEstado}` : 'Todas las postulaciones'}
            </span>
            <span className="text-xs text-gray-400">{filtradas.length} registro{filtradas.length !== 1 ? 's' : ''}</span>
          </div>
          {filtradas.length === 0 ? (
            <p className="px-6 py-10 text-center text-sm text-gray-400 italic">
              No hay postulaciones registradas para este programa.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    <th className="px-6 py-3 cursor-pointer select-none hover:text-gray-700" onClick={() => toggleSort('estudiante')}>
                      Estudiante<SortIcon k="estudiante" />
                    </th>
                    <th className="px-6 py-3">Materia</th>
                    <th className="px-6 py-3 cursor-pointer select-none hover:text-gray-700" onClick={() => toggleSort('estado')}>
                      Estado<SortIcon k="estado" />
                    </th>
                    <th className="px-6 py-3 cursor-pointer select-none hover:text-gray-700" onClick={() => toggleSort('categoria')}>
                      Categoría<SortIcon k="categoria" />
                    </th>
                    <th className="px-6 py-3 cursor-pointer select-none hover:text-gray-700" onClick={() => toggleSort('fecha')}>
                      Fecha<SortIcon k="fecha" />
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filtradas.map((p) => (
                    <tr key={p.id} className="hover:bg-gray-50/80">
                      <td className="px-6 py-3.5 text-gray-800">
                        {p.estudianteApellidos}, {p.estudianteNombres}
                        <span className="block text-xs text-gray-400 font-mono">{p.estudianteCodigo}</span>
                      </td>
                      <td className="px-6 py-3.5 text-gray-600">
                        {p.materiaNombre ? `${p.materiaNombre}${p.materiaGrupo ? ' · ' + p.materiaGrupo : ''}` : <span className="text-gray-400 italic">—</span>}
                      </td>
                      <td className="px-6 py-3.5">
                        {p.estado === 'PENDIENTE' && <Badge color="amber">{p.estado}</Badge>}
                        {p.estado === 'APROBADA'  && <Badge color="green">{p.estado}</Badge>}
                        {p.estado === 'RECHAZADA' && <Badge color="red">{p.estado}</Badge>}
                      </td>
                      <td className="px-6 py-3.5 text-gray-600">{p.categoria}</td>
                      <td className="px-6 py-3.5 text-xs text-gray-400 whitespace-nowrap">
                        {new Date(p.fechaPostulacion).toLocaleDateString('es-CO', { dateStyle: 'short' })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

    </div>
  );
};

export default JefePlanReportesPage;
