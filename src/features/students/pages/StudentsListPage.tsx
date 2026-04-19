import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiClient } from '../../../lib/axios';

interface Estudiante {
  codigo: string;
  nombre: string;
  programa: string;
  semestre: number;
  nivelRiesgo?: 'ALTO' | 'MEDIO' | 'BAJO' | null;
  creditosAprobados?: number;
  promedio?: number;
}

function RiskChip({ nivel }: { nivel?: Estudiante['nivelRiesgo'] }) {
  if (!nivel) return <span className="text-xs text-on-surface-variant">—</span>;
  const styles = {
    ALTO:  'bg-error-container text-on-error-container',
    MEDIO: 'bg-surface-container-highest text-secondary',
    BAJO:  'bg-tertiary-container/20 text-tertiary',
  };
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${styles[nivel]}`}>
      {nivel}
    </span>
  );
}

export default function StudentsListPage() {
  const navigate = useNavigate();
  const [estudiantes, setEstudiantes] = useState<Estudiante[]>([]);
  const [busqueda, setBusqueda] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiClient
      .get<Estudiante[]>('/api/v1/students')
      .then((r) => setEstudiantes(r.data))
      .catch(() => setError('No se pudieron cargar los estudiantes.'))
      .finally(() => setLoading(false));
  }, []);

  const filtrados = estudiantes.filter((e) => {
    const q = busqueda.toLowerCase();
    return (
      e.codigo.toLowerCase().includes(q) ||
      e.nombre.toLowerCase().includes(q) ||
      e.programa.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="font-headline font-extrabold text-3xl text-on-surface">Estudiantes</h1>
          <p className="font-body text-on-surface-variant mt-1">
            {estudiantes.length} estudiantes registrados
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant select-none">
          search
        </span>
        <input
          type="text"
          placeholder="Buscar por código, nombre o programa…"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          className="w-full pl-12 pr-4 py-3 bg-surface-container-low rounded-xl font-body text-sm text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:ring-2 focus:ring-primary/30"
        />
      </div>

      {/* Table */}
      <div className="bg-surface-container-lowest rounded-xl shadow-card overflow-hidden">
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

        {!loading && !error && filtrados.length === 0 && (
          <div className="flex flex-col items-center gap-3 py-16 text-on-surface-variant">
            <span className="material-symbols-outlined text-4xl">person_search</span>
            <p className="font-body text-sm">No se encontraron estudiantes.</p>
          </div>
        )}

        {!loading && !error && filtrados.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-surface-container-low">
                  <th className="text-left px-6 py-3 font-label text-xs font-semibold text-on-surface-variant uppercase tracking-wide">Código</th>
                  <th className="text-left px-6 py-3 font-label text-xs font-semibold text-on-surface-variant uppercase tracking-wide">Nombre</th>
                  <th className="text-left px-6 py-3 font-label text-xs font-semibold text-on-surface-variant uppercase tracking-wide">Programa</th>
                  <th className="text-left px-6 py-3 font-label text-xs font-semibold text-on-surface-variant uppercase tracking-wide">Semestre</th>
                  <th className="text-left px-6 py-3 font-label text-xs font-semibold text-on-surface-variant uppercase tracking-wide">Riesgo</th>
                  <th className="px-6 py-3" />
                </tr>
              </thead>
              <tbody>
                {filtrados.map((est, idx) => (
                  <tr
                    key={est.codigo}
                    onClick={() => navigate(`/estudiantes/${est.codigo}`)}
                    className={`cursor-pointer ${idx % 2 === 0 ? 'bg-surface-container-lowest' : 'bg-surface-container-low/40'} hover:bg-surface-container transition-colors`}
                  >
                    <td className="px-6 py-4 font-body text-sm font-semibold text-on-surface">{est.codigo}</td>
                    <td className="px-6 py-4 font-body text-sm text-on-surface">{est.nombre}</td>
                    <td className="px-6 py-4 font-body text-sm text-on-surface-variant">{est.programa}</td>
                    <td className="px-6 py-4 font-body text-sm text-on-surface-variant">{est.semestre}</td>
                    <td className="px-6 py-4"><RiskChip nivel={est.nivelRiesgo} /></td>
                    <td className="px-6 py-4 text-right">
                      <span className="material-symbols-outlined text-on-surface-variant text-lg">chevron_right</span>
                    </td>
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
