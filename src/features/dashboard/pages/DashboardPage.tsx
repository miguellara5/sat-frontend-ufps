import { useEffect, useState } from 'react';
import { apiClient } from '../../../lib/axios';

interface EstudianteRiesgo {
  codigo: string;
  nombre: string;
  programa: string;
  nivel: 'ALTO' | 'MEDIO' | 'BAJO';
  motivo?: string;
}

function RiskChip({ nivel }: { nivel: EstudianteRiesgo['nivel'] }) {
  const styles = {
    ALTO:  'bg-error-container text-on-error-container',
    MEDIO: 'bg-surface-container-highest text-secondary',
    BAJO:  'bg-tertiary-container/20 text-tertiary',
  };
  return (
    <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full font-label text-xs font-semibold ${styles[nivel]}`}>
      <span className="material-symbols-outlined text-sm">
        {nivel === 'ALTO' ? 'warning' : nivel === 'MEDIO' ? 'info' : 'check_circle'}
      </span>
      {nivel}
    </span>
  );
}

function StatCard({ label, value, icon, colorClass }: {
  label: string; value: number; icon: string; colorClass: string;
}) {
  return (
    <div className="bg-surface-container-lowest rounded-xl p-6 shadow-card">
      <div className="flex items-start justify-between">
        <div>
          <p className="font-body text-xs font-semibold text-on-surface-variant uppercase tracking-wide mb-1">{label}</p>
          <p className={`font-headline font-extrabold text-3xl ${colorClass}`}>{value}</p>
        </div>
        <div className="p-3 rounded-xl bg-surface-container">
          <span className={`material-symbols-outlined text-2xl ${colorClass}`}>{icon}</span>
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const [estudiantes, setEstudiantes] = useState<EstudianteRiesgo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiClient
      .get<EstudianteRiesgo[]>('/api/alertas/riesgo/estudiantes/ac012')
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
      {/* Header */}
      <div>
        <h1 className="font-headline font-extrabold text-3xl text-on-surface">
          Dashboard de Alertas Tempranas
        </h1>
        <p className="font-body text-on-surface-variant mt-1">
          Estudiantes matriculados en AC012 — Introducción a la Vida Universitaria
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total estudiantes" value={stats.total} icon="groups"        colorClass="text-on-surface" />
        <StatCard label="Riesgo Alto"        value={stats.alto}  icon="warning"       colorClass="text-error" />
        <StatCard label="Riesgo Medio"       value={stats.medio} icon="info"          colorClass="text-secondary" />
        <StatCard label="Riesgo Bajo"        value={stats.bajo}  icon="check_circle"  colorClass="text-tertiary" />
      </div>

      {/* Table */}
      <div className="bg-surface-container-lowest rounded-xl shadow-card overflow-hidden">
        <div className="px-6 py-5 border-b border-surface-container flex items-center justify-between">
          <h2 className="font-headline font-bold text-lg text-on-surface">Estudiantes en Riesgo AC012</h2>
          <span className="font-body text-sm text-on-surface-variant">
            {new Date().toLocaleDateString('es-CO', { dateStyle: 'long' })}
          </span>
        </div>

        {loading && (
          <div className="flex justify-center py-16">
            <div className="w-10 h-10 rounded-full border-4 border-surface-container-high border-t-primary animate-spin" />
          </div>
        )}

        {error && (
          <div className="flex items-center gap-3 px-6 py-8 text-on-error-container">
            <span className="material-symbols-outlined">error</span>
            <p className="font-body text-sm">{error}</p>
          </div>
        )}

        {!loading && !error && estudiantes.length === 0 && (
          <div className="flex flex-col items-center gap-3 py-16 text-on-surface-variant">
            <span className="material-symbols-outlined text-4xl">sentiment_satisfied</span>
            <p className="font-body text-sm">No hay estudiantes en riesgo registrados.</p>
          </div>
        )}

        {!loading && !error && estudiantes.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-surface-container-low">
                  <th className="text-left px-6 py-3 font-label text-xs font-semibold text-on-surface-variant uppercase tracking-wide">Código</th>
                  <th className="text-left px-6 py-3 font-label text-xs font-semibold text-on-surface-variant uppercase tracking-wide">Nombre</th>
                  <th className="text-left px-6 py-3 font-label text-xs font-semibold text-on-surface-variant uppercase tracking-wide">Programa</th>
                  <th className="text-left px-6 py-3 font-label text-xs font-semibold text-on-surface-variant uppercase tracking-wide">Riesgo</th>
                </tr>
              </thead>
              <tbody>
                {estudiantes.map((est, idx) => (
                  <tr
                    key={est.codigo}
                    className={`${idx % 2 === 0 ? 'bg-surface-container-lowest' : 'bg-surface-container-low/40'} hover:bg-surface-container transition-colors`}
                  >
                    <td className="px-6 py-4 font-body text-sm font-semibold text-on-surface">{est.codigo}</td>
                    <td className="px-6 py-4 font-body text-sm text-on-surface">{est.nombre}</td>
                    <td className="px-6 py-4 font-body text-sm text-on-surface-variant">{est.programa}</td>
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
