import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { apiClient } from '../../../lib/axios';

interface Materia {
  codigo: string;
  nombre: string;
  creditos: number;
  nota?: number;
  estado: 'APROBADA' | 'REPROBADA' | 'EN_CURSO' | 'CANCELADA';
}

interface Semestre {
  semestre: string;
  promedio?: number;
  materias: Materia[];
}

interface EstudianteDetalle {
  codigo: string;
  nombre: string;
  programa: string;
  semestre: number;
  nivelRiesgo?: 'ALTO' | 'MEDIO' | 'BAJO' | null;
  creditosAprobados: number;
  creditosTotales: number;
  promedio: number;
  correo?: string;
  telefono?: string;
  categoriasRiesgo?: string[];
  historial: Semestre[];
}

function RiskChip({ nivel }: { nivel?: EstudianteDetalle['nivelRiesgo'] }) {
  if (!nivel) return null;
  const styles = {
    ALTO:  'bg-error-container text-on-error-container',
    MEDIO: 'bg-surface-container-highest text-secondary',
    BAJO:  'bg-tertiary-container/20 text-tertiary',
  };
  const icons = { ALTO: 'warning', MEDIO: 'info', BAJO: 'check_circle' };
  return (
    <span className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full font-label text-sm font-semibold ${styles[nivel]}`}>
      <span className="material-symbols-outlined text-base">{icons[nivel]}</span>
      Riesgo {nivel}
    </span>
  );
}

function MateriaRow({ materia }: { materia: Materia }) {
  const estadoStyles: Record<Materia['estado'], string> = {
    APROBADA:  'text-tertiary',
    REPROBADA: 'text-error',
    EN_CURSO:  'text-secondary',
    CANCELADA: 'text-on-surface-variant line-through',
  };
  return (
    <tr className="hover:bg-surface-container transition-colors">
      <td className="px-4 py-3 font-body text-sm text-on-surface">{materia.nombre}</td>
      <td className="px-4 py-3 font-body text-sm text-on-surface-variant text-center">{materia.creditos}</td>
      <td className="px-4 py-3 font-body text-sm text-center">
        {materia.nota != null ? (
          <span className={materia.nota >= 3.0 ? 'text-tertiary font-semibold' : 'text-error font-semibold'}>
            {materia.nota.toFixed(1)}
          </span>
        ) : '—'}
      </td>
      <td className="px-4 py-3 font-body text-sm">
        <span className={`font-medium ${estadoStyles[materia.estado]}`}>{materia.estado.replace('_', ' ')}</span>
      </td>
    </tr>
  );
}

export default function StudentProfilePage() {
  const { codigo } = useParams<{ codigo: string }>();
  const navigate = useNavigate();
  const [estudiante, setEstudiante] = useState<EstudianteDetalle | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiClient
      .get<EstudianteDetalle>(`/api/estudiantes/${codigo}`)
      .then((r) => setEstudiante(r.data))
      .catch(() => setError('No se pudo cargar el perfil del estudiante.'))
      .finally(() => setLoading(false));
  }, [codigo]);

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <div className="w-10 h-10 rounded-full border-4 border-surface-container-high border-t-primary animate-spin" />
      </div>
    );
  }

  if (error || !estudiante) {
    return (
      <div className="flex flex-col items-center gap-4 py-16 text-on-surface-variant">
        <span className="material-symbols-outlined text-4xl">error</span>
        <p className="font-body text-sm">{error || 'Estudiante no encontrado.'}</p>
        <button
          onClick={() => navigate('/estudiantes')}
          className="px-4 py-2 bg-primary text-on-primary rounded-xl font-label text-sm font-semibold hover:bg-primary/90 transition-colors"
        >
          Volver al listado
        </button>
      </div>
    );
  }

  const avance = estudiante.creditosTotales > 0
    ? Math.round((estudiante.creditosAprobados / estudiante.creditosTotales) * 100)
    : 0;

  return (
    <div className="space-y-6">
      {/* Back */}
      <button
        onClick={() => navigate('/estudiantes')}
        className="flex items-center gap-1.5 font-body text-sm text-on-surface-variant hover:text-on-surface transition-colors"
      >
        <span className="material-symbols-outlined text-base">arrow_back</span>
        Volver al listado
      </button>

      {/* Hero card */}
      <div className="bg-surface-container-lowest rounded-2xl shadow-card p-6">
        <div className="flex flex-col md:flex-row md:items-start gap-6">
          {/* Avatar */}
          <div className="flex-shrink-0 w-20 h-20 rounded-2xl bg-primary-container flex items-center justify-center">
            <span className="material-symbols-outlined text-4xl text-on-primary-container">person</span>
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex flex-col md:flex-row md:items-center gap-3 mb-1">
              <h1 className="font-headline font-extrabold text-2xl text-on-surface truncate">{estudiante.nombre}</h1>
              <RiskChip nivel={estudiante.nivelRiesgo} />
            </div>
            <p className="font-body text-on-surface-variant mb-1">{estudiante.programa}</p>
            <p className="font-body text-sm text-on-surface-variant">Código: <span className="font-semibold text-on-surface">{estudiante.codigo}</span></p>
            {estudiante.correo && (
              <p className="font-body text-sm text-on-surface-variant mt-0.5">Correo: <span className="text-on-surface">{estudiante.correo}</span></p>
            )}
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 md:gap-6">
            {[
              { label: 'Semestre', value: estudiante.semestre },
              { label: 'Promedio',  value: estudiante.promedio.toFixed(2) },
              { label: 'Avance',    value: `${avance}%` },
            ].map(({ label, value }) => (
              <div key={label} className="text-center">
                <p className="font-headline font-extrabold text-2xl text-on-surface">{value}</p>
                <p className="font-body text-xs text-on-surface-variant mt-0.5">{label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Progress bar */}
        <div className="mt-6">
          <div className="flex justify-between mb-1.5">
            <span className="font-label text-xs font-semibold text-on-surface-variant uppercase tracking-wide">Avance curricular</span>
            <span className="font-label text-xs font-semibold text-on-surface">{estudiante.creditosAprobados} / {estudiante.creditosTotales} créditos</span>
          </div>
          <div className="h-2 bg-surface-container-high rounded-full overflow-hidden">
            <div
              className="h-full bg-primary rounded-full transition-all duration-700"
              style={{ width: `${avance}%` }}
            />
          </div>
        </div>
      </div>

      {/* Risk categories */}
      {estudiante.categoriasRiesgo && estudiante.categoriasRiesgo.length > 0 && (
        <div className="bg-error-container rounded-xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <span className="material-symbols-outlined text-on-error-container">flag</span>
            <h2 className="font-headline font-bold text-base text-on-error-container">Categorías de Riesgo Identificadas</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {estudiante.categoriasRiesgo.map((cat) => (
              <span key={cat} className="px-3 py-1 rounded-full bg-on-error-container/10 text-on-error-container font-label text-xs font-semibold">
                {cat}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Academic history */}
      <div className="bg-surface-container-lowest rounded-xl shadow-card overflow-hidden">
        <div className="px-6 py-5 border-b border-surface-container">
          <h2 className="font-headline font-bold text-lg text-on-surface">Historial Académico</h2>
        </div>

        {estudiante.historial.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-12 text-on-surface-variant">
            <span className="material-symbols-outlined text-4xl">school</span>
            <p className="font-body text-sm">Sin historial académico disponible.</p>
          </div>
        ) : (
          <div className="divide-y divide-surface-container">
            {estudiante.historial.map((sem) => (
              <div key={sem.semestre}>
                <div className="flex items-center justify-between px-6 py-3 bg-surface-container-low">
                  <span className="font-label text-xs font-semibold text-on-surface-variant uppercase tracking-wide">{sem.semestre}</span>
                  {sem.promedio != null && (
                    <span className="font-label text-xs font-semibold text-on-surface">
                      Promedio: {sem.promedio.toFixed(2)}
                    </span>
                  )}
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-surface-container-low/50">
                        <th className="text-left px-4 py-2 font-label text-xs font-semibold text-on-surface-variant uppercase tracking-wide">Materia</th>
                        <th className="text-center px-4 py-2 font-label text-xs font-semibold text-on-surface-variant uppercase tracking-wide">Créditos</th>
                        <th className="text-center px-4 py-2 font-label text-xs font-semibold text-on-surface-variant uppercase tracking-wide">Nota</th>
                        <th className="text-left px-4 py-2 font-label text-xs font-semibold text-on-surface-variant uppercase tracking-wide">Estado</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-surface-container">
                      {sem.materias.map((m) => <MateriaRow key={m.codigo} materia={m} />)}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
