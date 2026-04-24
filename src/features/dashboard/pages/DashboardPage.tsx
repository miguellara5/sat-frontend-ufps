import { useEffect, useState } from 'react';
import { alertsApi } from '../../../lib/axios';

interface EstudianteRiesgo {
  codigo: string;
  nombre: string;
  programa: string;
  nivel: 'ALTO' | 'MEDIO' | 'BAJO';
  motivo?: string;
}

function RiskChip({ nivel }: { nivel: EstudianteRiesgo['nivel'] }) {
  const styles = {
    ALTO:  'bg-red-100 text-red-700',
    MEDIO: 'bg-yellow-100 text-yellow-700',
    BAJO:  'bg-green-100 text-green-700',
  };
  return (
    <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${styles[nivel]}`}>
      {nivel}
    </span>
  );
}

function StatCard({ label, value, colorClass }: {
  label: string; value: number; colorClass: string;
}) {
  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">{label}</p>
      <p className={`font-extrabold text-3xl ${colorClass}`}>{value}</p>
    </div>
  );
}

export default function DashboardPage() {
  const [estudiantes, setEstudiantes] = useState<EstudianteRiesgo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    alertsApi
      .get<EstudianteRiesgo[]>('/alertas/riesgo/estudiantes/ac012')
      .then((r) => setEstudiantes(r.data))
      .catch(() => setError('No se pudieron cargar las alertas de riesgo.'))
      .finally(() => setLoading(false));
  }, []);

  const stats = {
    total: estudiantes.length,
    alto:  estudiantes.filter((e) => e.nivel === 'ALTO').length,
    medio: estudiantes.filter((e) => e.nivel === 'MEDIO').length,
    bajo:  estudiantes.filter((e) => e.nivel === 'BAJO').length,
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-bold text-3xl text-gray-800">Dashboard de Alertas Tempranas</h1>
        <p className="text-gray-500 mt-1">
          Estudiantes matriculados en AC012 — Introducción a la Vida Universitaria
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total estudiantes" value={stats.total} colorClass="text-gray-800" />
        <StatCard label="Riesgo Alto"        value={stats.alto}  colorClass="text-red-600" />
        <StatCard label="Riesgo Medio"       value={stats.medio} colorClass="text-yellow-600" />
        <StatCard label="Riesgo Bajo"        value={stats.bajo}  colorClass="text-green-600" />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-bold text-lg text-gray-800">Estudiantes en Riesgo AC012</h2>
          <span className="text-sm text-gray-500">
            {new Date().toLocaleDateString('es-CO', { dateStyle: 'long' })}
          </span>
        </div>

        {loading && (
          <div className="flex justify-center py-16">
            <div className="w-10 h-10 rounded-full border-4 border-gray-200 border-t-red-600 animate-spin" />
          </div>
        )}

        {error && (
          <div className="px-6 py-8 text-red-600 text-sm">{error}</div>
        )}

        {!loading && !error && estudiantes.length === 0 && (
          <div className="flex flex-col items-center gap-3 py-16 text-gray-400">
            <p className="text-sm">No hay estudiantes en riesgo registrados.</p>
          </div>
        )}

        {!loading && !error && estudiantes.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50">
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Código</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Nombre</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Programa</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Riesgo</th>
                </tr>
              </thead>
              <tbody>
                {estudiantes.map((est, idx) => (
                  <tr
                    key={est.codigo}
                    className={`${idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'} hover:bg-gray-100 transition-colors`}
                  >
                    <td className="px-6 py-4 text-sm font-semibold text-gray-800">{est.codigo}</td>
                    <td className="px-6 py-4 text-sm text-gray-700">{est.nombre}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">{est.programa}</td>
                    <td className="px-6 py-4"><RiskChip nivel={est.nivel} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
