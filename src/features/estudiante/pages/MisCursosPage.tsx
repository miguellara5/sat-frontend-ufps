import { useEffect, useState } from 'react';
import { useAuthStore } from '../../../store/authStore';
import { estudiantePropioService } from '../services/estudiantePropioService';
import type { CursoEstudiante, EstudianteSIAPerfil } from '../services/estudiantePropioService';

export default function MisCursosPage() {
  const user = useAuthStore((s) => s.user);
  const [perfil, setPerfil]   = useState<EstudianteSIAPerfil | null>(null);
  const [cursos, setCursos]   = useState<CursoEstudiante[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');

  useEffect(() => {
    if (!user?.sub) return;
    const fetchAll = async () => {
      try {
        setLoading(true);
        const perfilRes = await estudiantePropioService.getPerfilByEmail(user.sub!);
        setPerfil(perfilRes.data);
        const cursosRes = await estudiantePropioService.getCursos(perfilRes.data.codigo);
        setCursos(cursosRes.data);
      } catch {
        setError('No se pudieron cargar los cursos. Verifica tu conexión.');
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, [user?.sub]);

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <div className="w-10 h-10 rounded-full border-4 border-surface-container-high border-t-primary animate-spin" />
      </div>
    );
  }

  if (error || !perfil) {
    return (
      <div className="flex flex-col items-center gap-4 py-16 text-on-surface-variant">
        <span className="material-symbols-outlined text-5xl">error</span>
        <p className="font-body text-sm">{error || 'No se encontró información del estudiante.'}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="font-headline font-extrabold text-3xl text-on-surface">Mis Cursos</h1>
        <p className="font-body text-on-surface-variant mt-1">
          Materias matriculadas en el semestre actual
        </p>
      </div>

      {/* Info rápida */}
      <div className="flex items-center gap-4 bg-surface-container-lowest rounded-2xl shadow-card px-6 py-4">
        <div className="w-12 h-12 rounded-xl bg-primary-container flex items-center justify-center shrink-0">
          <span className="material-symbols-outlined text-2xl text-on-primary-container">person</span>
        </div>
        <div>
          <p className="font-body text-sm font-semibold text-on-surface">
            {perfil.nombre} {perfil.apellido}
          </p>
          <p className="font-body text-xs text-on-surface-variant">{perfil.programa}</p>
        </div>
        <div className="ml-auto text-right">
          <p className="font-headline font-bold text-2xl text-on-surface">{cursos.length}</p>
          <p className="font-body text-xs text-on-surface-variant">materias</p>
        </div>
      </div>

      {cursos.length === 0 ? (
        <div className="flex flex-col items-center gap-4 py-16 text-on-surface-variant bg-surface-container-lowest rounded-2xl shadow-card">
          <span className="material-symbols-outlined text-5xl">school</span>
          <p className="font-body text-sm">No tienes materias matriculadas en este semestre.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {cursos.map((c) => (
            <div
              key={`${c.codigo}-${c.grupo}`}
              className="bg-surface-container-lowest rounded-2xl shadow-card p-5"
            >
              <div className="flex items-start gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  c.codigo === 'AC012' ? 'bg-error-container' : 'bg-primary-container'
                }`}>
                  <span className={`material-symbols-outlined text-lg ${
                    c.codigo === 'AC012' ? 'text-on-error-container' : 'text-on-primary-container'
                  }`}>
                    book
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-xs text-on-surface-variant">{c.codigo}</span>
                    <span className="px-1.5 py-0.5 bg-surface-container text-on-surface-variant rounded text-xs font-medium">
                      Grupo {c.grupo}
                    </span>
                    {c.codigo === 'AC012' && (
                      <span className="px-2 py-0.5 bg-error-container text-on-error-container rounded-full text-xs font-semibold">
                        AC012
                      </span>
                    )}
                  </div>
                  <h3 className="font-body text-sm font-semibold text-on-surface mt-1 leading-tight">
                    {c.nombre}
                  </h3>
                  {c.docenteNombre && (
                    <p className="font-body text-xs text-on-surface-variant mt-1 flex items-center gap-1">
                      <span className="material-symbols-outlined text-sm">person</span>
                      {c.docenteNombre}
                    </p>
                  )}
                  {c.semestre && (
                    <p className="font-body text-xs text-on-surface-variant mt-0.5">
                      Semestre {c.semestre}
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
