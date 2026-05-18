import { useEffect, useMemo, useState } from 'react';
import { Download, BarChart3, ListChecks, Calendar } from 'lucide-react';
import type { EstudianteMateria, Materia } from '../../materias/types';
import materiasData    from '../../materias/mocks/materias.json';
import estudiantesData from '../../materias/mocks/estudiantes.json';
import { usePostulacionesStore } from '../../../store/postulacionesStore';
import { RiskSummaryCards } from '../../materias/components/RiskSummaryCards';
import { NOMBRE_PROGRAMA_DIRECTOR, COD_PROGRAMA_DIRECTOR, PERIODO_SISTEMA, PERIODOS_PROGRAMA, type PeriodoPrograma } from '../config/programaDirector';
import { estudiantesDelProgramaEnPeriodo } from '../utils/listadoPrograma';
import { abrirVistaImprimibleListado } from '../utils/imprimirListadoHTML';
import { Badge } from '../../../components/ui/Badge';
import { periodoAcademicoDeEstudiante } from '../utils/periodoEstudiante';

const materias = materiasData as Materia[];
const todosEst = estudiantesData as EstudianteMateria[];

function conteosRiesgo(list: EstudianteMateria[]) {
  return {
    total:    list.length,
    leve:     list.filter((e) => e.nivelRiesgo === 'Leve').length,
    moderado: list.filter((e) => e.nivelRiesgo === 'Moderado').length,
    critico:  list.filter((e) => e.nivelRiesgo === 'Crítico').length,
    ac012:    list.filter((e) => e.nivelRiesgo === 'AC012').length,
  };
}

export const DirectorReportesPage = () => {
  const [periodo, setPeriodo] = useState<PeriodoPrograma>(PERIODO_SISTEMA);
  const postulaciones       = usePostulacionesStore((s) => s.postulaciones);
  const cargarPostulaciones = usePostulacionesStore((s) => s.cargar);

  // Hydrate from API on mount
  useEffect(() => {
    cargarPostulaciones(COD_PROGRAMA_DIRECTOR);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const enPrograma = useMemo(
    () => estudiantesDelProgramaEnPeriodo(todosEst, materias, periodo),
    [periodo]
  );
  const countsRiesgo = useMemo(() => conteosRiesgo(enPrograma), [enPrograma]);

  const postulacionesPrograma = useMemo(
    () => postulaciones.filter((p) => {
      // Accept both the friendly program name (local) and the program code (from API)
      const enPlan = p.carrera === NOMBRE_PROGRAMA_DIRECTOR || p.carrera === COD_PROGRAMA_DIRECTOR;
      const esPeriodo = periodoAcademicoDeEstudiante({ id: p.estudianteId } as EstudianteMateria) === periodo;
      return enPlan && esPeriodo;
    }),
    [postulaciones, periodo]
  );

  const resumenPost = useMemo(() => {
    const p = postulacionesPrograma;
    return {
      total:  p.length,
      pend:   p.filter((x) => x.estado === 'PENDIENTE').length,
      aprob:  p.filter((x) => x.estado === 'APROBADA').length,
      rech:   p.filter((x) => x.estado === 'RECHAZADA').length,
    };
  }, [postulacionesPrograma]);

  const recientes = useMemo(
    () => [...postulacionesPrograma].sort((a, b) => b.fechaPostulacion - a.fechaPostulacion).slice(0, 15),
    [postulacionesPrograma]
  );

  const imprimirReporteRiesgo = () => {
    abrirVistaImprimibleListado({
      titulo: 'Reporte de riesgo académico (SAT)',
      subtitulo: `${NOMBRE_PROGRAMA_DIRECTOR} · Período ${periodo} · Resumen y detalle de estudiantes`,
      columnas: ['Indicador', 'Cantidad'],
      filas: [
        ['Total estudiantes (en este período)', String(countsRiesgo.total)],
        ['Riesgo leve', String(countsRiesgo.leve)],
        ['Riesgo moderado', String(countsRiesgo.moderado)],
        ['Riesgo crítico', String(countsRiesgo.critico)],
        ['AC012', String(countsRiesgo.ac012)],
        ['', ''],
        ['Postulaciones totales (seguimiento)', String(resumenPost.total)],
        ['Pendientes de aprobación', String(resumenPost.pend)],
        ['Aprobadas', String(resumenPost.aprob)],
        ['Rechazadas', String(resumenPost.rech)],
      ],
    });
  };

  const imprimirSeguimientos = () => {
    abrirVistaImprimibleListado({
      titulo: 'Reporte de seguimiento — postulaciones SAT',
      subtitulo: `${NOMBRE_PROGRAMA_DIRECTOR} · Período ${periodo} · Últimas ${recientes.length} entradas`,
      columnas: ['Fecha', 'Estudiante', 'Materia', 'Estado', 'Categoría'],
      filas: recientes.map((p) => {
        const fecha = new Date(p.fechaPostulacion).toLocaleString('es-CO', { dateStyle: 'short', timeStyle: 'short' });
        return [
          fecha,
          `${p.estudianteApellidos} ${p.estudianteNombres}`,
          p.materiaNombre,
          p.estado,
          p.categoria,
        ];
      }),
    });
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold" style={{ color: '#C0392B' }}>
            Reportes
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Resumen de riesgo y seguimiento para {NOMBRE_PROGRAMA_DIRECTOR}
          </p>
        </div>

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

      {/* Riesgo */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <h2 className="text-sm font-semibold text-gray-800 flex items-center gap-2">
            <BarChart3 size={18} className="text-red-500" />
            Riesgo académico en el programa ({periodo})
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
            Seguimiento — postulaciones SAT ({periodo})
          </h2>
          <button
            type="button"
            onClick={imprimirSeguimientos}
            disabled={recientes.length === 0}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            <Download size={14} />
            PDF / imprimir listado
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Total',      value: resumenPost.total,  color: 'bg-gray-50 text-gray-800 border-gray-200' },
            { label: 'Pendientes', value: resumenPost.pend,   color: 'bg-amber-50 text-amber-900 border-amber-200' },
            { label: 'Aprobadas',  value: resumenPost.aprob,  color: 'bg-green-50 text-green-900 border-green-200' },
            { label: 'Rechazadas', value: resumenPost.rech,   color: 'bg-red-50 text-red-900 border-red-200' },
          ].map((x) => (
            <div key={x.label} className={`rounded-2xl border p-4 ${x.color}`}>
              <p className="text-xs font-semibold opacity-80">{x.label}</p>
              <p className="text-2xl font-bold mt-0.5">{x.value}</p>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <span className="text-sm font-semibold text-gray-800">Postulaciones del período</span>
            <span className="text-xs text-gray-400">Orden: más reciente primero</span>
          </div>
          {recientes.length === 0 ? (
            <p className="px-6 py-10 text-center text-sm text-gray-400 italic">
              No hay postulaciones registradas para el período {periodo}.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    <th className="px-6 py-3">Estudiante</th>
                    <th className="px-6 py-3">Materia</th>
                    <th className="px-6 py-3">Estado</th>
                    <th className="px-6 py-3">Categoría</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {recientes.map((p) => (
                    <tr key={p.id} className="hover:bg-gray-50/80">
                      <td className="px-6 py-3.5 text-gray-800">
                        {p.estudianteApellidos}, {p.estudianteNombres}
                        <span className="block text-xs text-gray-400 font-mono">{p.estudianteCodigo}</span>
                      </td>
                      <td className="px-6 py-3.5 text-gray-600">
                        {p.materiaNombre} · {p.materiaGrupo}
                      </td>
                      <td className="px-6 py-3.5">
                        {p.estado === 'PENDIENTE' && <Badge color="amber">{p.estado}</Badge>}
                        {p.estado === 'APROBADA'  && <Badge color="green">{p.estado}</Badge>}
                        {p.estado === 'RECHAZADA' && <Badge color="red">{p.estado}</Badge>}
                      </td>
                      <td className="px-6 py-3.5 text-gray-600">{p.categoria}</td>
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

export default DirectorReportesPage;
