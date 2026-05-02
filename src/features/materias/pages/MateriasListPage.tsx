import { useEffect, useState } from 'react';
import { MateriaCard }   from '../components/MateriaCard';
import { EmptyState }    from '../../../components/feedback/EmptyState';
import { LoadingState }  from '../../../components/feedback/LoadingState';
import type { Materia }  from '../types';
import { siaDocenteService } from '../services/siaDocenteService';
import { useAuthStore }  from '../../../store/authStore';

export const MateriasListPage = () => {
  const email   = useAuthStore((s) => s.user?.username ?? '');
  const [materias, setMaterias] = useState<Materia[]>([]);
  const [loading, setLoading]   = useState(true);
  const [error,   setError]     = useState<string | null>(null);

  useEffect(() => {
    if (!email) return;
    let cancelled = false;
    siaDocenteService
      .getCursosDocente(email)
      .then((data) => {
        if (!cancelled) { setMaterias(data); setLoading(false); setError(null); }
      })
      .catch((e: unknown) => {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : 'Error al cargar materias');
          setLoading(false);
        }
      });
    return () => { cancelled = true; };
  }, [email]);

  if (loading) return <LoadingState message="Cargando materias..." />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold" style={{ color: '#C0392B' }}>
          Mis Materias
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Materias que se encuentran activas durante el semestre actual.
        </p>
        {error && (
          <p className="text-sm text-amber-600 mt-1">
            No se pudo conectar con el SIA. Mostrando datos de ejemplo.
          </p>
        )}
      </div>

      {materias.length === 0 ? (
        <EmptyState message="No tienes materias asignadas para este semestre." />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {materias.map((m) => (
            <MateriaCard key={m.id} materia={m} />
          ))}
        </div>
      )}
    </div>
  );
};

export default MateriasListPage;
