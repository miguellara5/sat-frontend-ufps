import { useEffect, useState } from 'react';
import { alertsApi } from '../../../lib/axios';

interface EstudianteAC012 {
  documento: string;
  codigo: string;
  primerNombre: string;
  segundoNombre?: string;
  primerApellido: string;
  segundoApellido?: string;
  moduloAcu012: string;
}

function nombreCompleto(e: EstudianteAC012) {
  return [e.primerNombre, e.segundoNombre, e.primerApellido, e.segundoApellido]
    .filter(Boolean).join(' ');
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
  const [estudiantes, setEstudiantes] = useState<EstudianteAC012[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    alertsApi
      .get<EstudianteAC012[]>('/alertas/riesgo/estudiantes/ac012')
      .then((r) => setEstudiantes(r.data))
      .catch(() => setError('No se pudieron cargar las alertas de riesgo.'))
      .finally(() => setLoading(false));
  }, []);

  const stats = {
    total: estudiantes.length,
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-bold text-3xl text-gray-800">Dashboard de Alertas Tempranas</h1>
        <p className="text-gray-500 mt-1">
          Estudiantes matriculados en AC012 — Introducción a la Vida Universitaria
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <StatCard label="Estudiantes en AC012" value={stats.total} colorClass="text-gray-800" />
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
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Documento</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Módulo AC012</th>
                </tr>
              </thead>
              <tbody>
                {estudiantes.map((est, idx) => (
                  <tr
                    key={est.codigo}
                    className={`${idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'} hover:bg-gray-100 transition-colors`}
                  >
                    <td className="px-6 py-4 text-sm font-semibold text-gray-800">{est.codigo}</td>
                    <td className="px-6 py-4 text-sm text-gray-700">{nombreCompleto(est)}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">{est.documento}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{est.moduloAcu012}</td>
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
