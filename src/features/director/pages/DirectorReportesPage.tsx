import { useMemo, useRef } from 'react';
import { Printer, TrendingDown, Users, CheckCircle2, XCircle, Clock, BarChart3 } from 'lucide-react';
import { usePostulacionesStore } from '../../../store/postulacionesStore';
import { calcularNivelRiesgo, NIVEL_RIESGO_CONFIG } from '../types';
import type { NivelRiesgoDirector } from '../types';

// ─── Helpers ──────────────────────────────────────────────────────────────────

const FECHA = new Intl.DateTimeFormat('es-CO', { dateStyle: 'long' }).format(new Date());

// ─── Subcomponentes ───────────────────────────────────────────────────────────

const StatCard = ({
  label,
  value,
  icon,
  bg,
  text,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  bg: string;
  text: string;
}) => (
  <div className={`${bg} rounded-2xl border border-gray-100 shadow-sm p-5 flex items-center gap-4`}>
    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${text} bg-white/60`}>
      {icon}
    </div>
    <div>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      <p className={`text-xs font-medium ${text}`}>{label}</p>
    </div>
  </div>
);

// ─── Página ───────────────────────────────────────────────────────────────────

export const DirectorReportesPage = () => {
  const postulaciones = usePostulacionesStore((s) => s.postulaciones);
  const printRef = useRef<HTMLDivElement>(null);

  const stats = useMemo(() => {
    const total      = postulaciones.length;
    const aprobadas  = postulaciones.filter((p) => p.estado === 'APROBADA').length;
    const pendientes = postulaciones.filter((p) => p.estado === 'PENDIENTE').length;
    const rechazadas = postulaciones.filter((p) => p.estado === 'RECHAZADA').length;

    const porCategoria = postulaciones.reduce<Record<string, number>>((acc, p) => {
      acc[p.categoria] = (acc[p.categoria] ?? 0) + 1;
      return acc;
    }, {});

    const porDocente = postulaciones.reduce<Record<string, number>>((acc, p) => {
      const key = p.docenteNombre ?? 'Desconocido';
      acc[key] = (acc[key] ?? 0) + 1;
      return acc;
    }, {});

    return { total, aprobadas, pendientes, rechazadas, porCategoria, porDocente };
  }, [postulaciones]);

  const handlePrint = () => window.print();

  const ESTADO_ICON  = { PENDIENTE: Clock, APROBADA: CheckCircle2, RECHAZADA: XCircle };
  const ESTADO_COLOR = {
    PENDIENTE: 'bg-amber-50 text-amber-700',
    APROBADA:  'bg-green-50 text-green-700',
    RECHAZADA: 'bg-red-50 text-red-700',
  } as const;

  return (
    <>
      {/* Estilos de impresión */}
      <style>{`
        @media print {
          body * { visibility: hidden; }
          #reporte-print, #reporte-print * { visibility: visible; }
          #reporte-print { position: absolute; inset: 0; padding: 24px; }
          .no-print { display: none !important; }
        }
      `}</style>

      <div className="max-w-5xl mx-auto space-y-6">
        {/* Cabecera */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Reportes del Plan</h1>
            <p className="text-sm text-gray-500 mt-1">Generado el {FECHA}</p>
          </div>
          <button
            type="button"
            onClick={handlePrint}
            className="no-print inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-white text-sm font-semibold"
            style={{ backgroundColor: '#C0392B' }}
          >
            <Printer size={15} />
            Exportar PDF
          </button>
        </div>

        <div id="reporte-print" ref={printRef} className="space-y-6">
          {/* Título del reporte (solo en impresión) */}
          <div className="hidden print:block mb-6 pb-4 border-b-2 border-gray-200">
            <h1 className="text-2xl font-bold text-gray-900">Reporte de Postulaciones SAT</h1>
            <p className="text-sm text-gray-500 mt-1">Fecha de generación: {FECHA}</p>
          </div>

          {/* Estadísticas rápidas */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <StatCard label="Total postulaciones" value={stats.total}     icon={<Users size={20} />}        bg="bg-white"      text="text-gray-500" />
            <StatCard label="Aprobadas"            value={stats.aprobadas}  icon={<CheckCircle2 size={20} />} bg="bg-green-50"   text="text-green-700" />
            <StatCard label="Pendientes"           value={stats.pendientes} icon={<Clock size={20} />}        bg="bg-amber-50"   text="text-amber-700" />
            <StatCard label="Rechazadas"           value={stats.rechazadas} icon={<XCircle size={20} />}      bg="bg-red-50"     text="text-red-700" />
          </div>

          {/* Por categoría */}
          {Object.keys(stats.porCategoria).length > 0 && (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <div className="flex items-center gap-2 mb-4">
                <BarChart3 size={18} className="text-red-500" />
                <h2 className="text-base font-semibold text-gray-800">Postulaciones por Categoría</h2>
              </div>
              <div className="space-y-3">
                {Object.entries(stats.porCategoria)
                  .sort(([, a], [, b]) => b - a)
                  .map(([cat, count]) => {
                    const pct = stats.total > 0 ? Math.round((count / stats.total) * 100) : 0;
                    return (
                      <div key={cat} className="flex items-center gap-3">
                        <span className="text-sm text-gray-700 w-28 shrink-0 truncate">{cat}</span>
                        <div className="flex-1 bg-gray-100 rounded-full h-2">
                          <div className="h-2 rounded-full" style={{ width: `${pct}%`, backgroundColor: '#C0392B' }} />
                        </div>
                        <span className="text-sm font-semibold text-gray-900 w-6 text-right">{count}</span>
                        <span className="text-xs text-gray-400 w-10 text-right">{pct}%</span>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}

          {/* Por docente */}
          {Object.keys(stats.porDocente).length > 0 && (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <div className="flex items-center gap-2 mb-4">
                <TrendingDown size={18} className="text-red-500" />
                <h2 className="text-base font-semibold text-gray-800">Postulaciones por Docente</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                      <th className="text-left py-2 pr-6">Docente</th>
                      <th className="text-right py-2">Postulaciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {Object.entries(stats.porDocente)
                      .sort(([, a], [, b]) => b - a)
                      .map(([docente, count]) => (
                        <tr key={docente} className="hover:bg-gray-50/50">
                          <td className="py-3 pr-6 font-medium text-gray-800">{docente}</td>
                          <td className="py-3 text-right font-bold text-gray-900">{count}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Listado completo de postulaciones */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <div className="flex items-center gap-2 mb-4">
              <Users size={18} className="text-red-500" />
              <h2 className="text-base font-semibold text-gray-800">
                Todas las Postulaciones
                <span className="ml-2 text-xs font-normal text-gray-400">({postulaciones.length})</span>
              </h2>
            </div>

            {postulaciones.length === 0 ? (
              <div className="py-10 text-center">
                <Users size={36} className="text-gray-200 mx-auto mb-3" />
                <p className="text-sm text-gray-400">Aún no hay postulaciones registradas.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                      <th className="text-left py-2 pr-4">Estudiante</th>
                      <th className="text-left py-2 pr-4">Materia</th>
                      <th className="text-left py-2 pr-4">Categoría</th>
                      <th className="text-left py-2 pr-4">Docente</th>
                      <th className="text-left py-2 pr-4">Riesgo</th>
                      <th className="text-left py-2">Estado</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {postulaciones.map((p) => {
                      const nivel    = calcularNivelRiesgo(p.riesgoEstudiante ?? 0, p.ac012Estudiante ?? false);
                      const nivelCfg = NIVEL_RIESGO_CONFIG[nivel];
                      const Icon     = ESTADO_ICON[p.estado];
                      return (
                        <tr key={p.id} className="hover:bg-gray-50/50">
                          <td className="py-3 pr-4">
                            <p className="font-medium text-gray-900">{p.estudianteApellidos}, {p.estudianteNombres}</p>
                            <p className="text-xs text-gray-400">{p.estudianteId}</p>
                          </td>
                          <td className="py-3 pr-4 text-gray-600">{p.materiaNombre} — G{p.materiaGrupo}</td>
                          <td className="py-3 pr-4 text-gray-600">{p.categoria}</td>
                          <td className="py-3 pr-4 text-gray-600">{p.docenteNombre}</td>
                          <td className="py-3 pr-4">
                            <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${nivelCfg.bg} ${nivelCfg.text} border ${nivelCfg.border}`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${nivelCfg.dot}`} />
                              {nivelCfg.label}
                            </span>
                          </td>
                          <td className="py-3">
                            <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2 py-1 rounded-lg ${ESTADO_COLOR[p.estado]}`}>
                              <Icon size={11} />{p.estado}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default DirectorReportesPage;
