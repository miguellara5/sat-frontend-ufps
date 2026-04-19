import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Users, ChevronRight, AlertTriangle } from 'lucide-react';
import { useAuthStore } from '../../../store/authStore';
import { docenteService } from '../services/docenteService';
import type { CursoDocente } from '../services/docenteService';
import { EmptyState } from '../../../components/feedback/EmptyState';
import mockData from '../mocks/materias.json';
import type { Materia } from '../types';

const mockMaterias = mockData as Materia[];

function cursoToMateriaKey(curso: CursoDocente): string {
  return `${curso.carrera}_${curso.codigo}_${curso.grupo}`;
}

export const MateriasListPage = () => {
  const user = useAuthStore((s) => s.user);
  const [cursos, setCursos] = useState<CursoDocente[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user?.sub) return;
    const fetchCursos = async () => {
      try {
        setLoading(true);
        const perfilRes = await docenteService.getPerfilByEmail(user.sub!);
        const cursosRes = await docenteService.getCursos(perfilRes.data.codigo);
        setCursos(cursosRes.data);
      } catch {
        // Fallback a datos mock si el API no está disponible
        const mapped: CursoDocente[] = mockMaterias.map((m) => ({
          codigo: m.codigo,
          nombre: m.nombre,
          grupo: m.grupo,
          carrera: '2118',
          semestre: parseInt(m.semestre) || 1,
        }));
        setCursos(mapped);
        setError('Mostrando datos de ejemplo (API no disponible).');
      } finally {
        setLoading(false);
      }
    };
    fetchCursos();
  }, [user?.sub]);

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <div className="w-10 h-10 rounded-full border-4 border-gray-200 border-t-red-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold" style={{ color: '#C0392B' }}>
          Mis Materias
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Materias asignadas durante el semestre actual.
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-2 px-4 py-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-700 text-sm">
          <AlertTriangle size={16} />
          {error}
        </div>
      )}

      {cursos.length === 0 ? (
        <EmptyState message="No tienes materias asignadas para este semestre." />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {cursos.map((curso) => {
            const key = cursoToMateriaKey(curso);
            return (
              <Link
                key={key}
                to={`/materias/${key}`}
                className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 hover:shadow-md hover:border-red-200 transition-all group"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <BookOpen size={14} className="text-gray-400 shrink-0" />
                      <span className="text-xs text-gray-400 font-mono">{curso.codigo}</span>
                      <span className="text-xs bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded font-medium">
                        Grupo {curso.grupo}
                      </span>
                    </div>
                    <h3 className="text-base font-semibold text-gray-900 group-hover:text-red-700 transition-colors leading-tight">
                      {curso.nombre}
                    </h3>
                    {curso.semestre && (
                      <div className="flex items-center gap-1 mt-2 text-xs text-gray-500">
                        <Users size={12} />
                        <span>Semestre {curso.semestre}</span>
                      </div>
                    )}
                  </div>
                  <ChevronRight size={18} className="text-gray-300 group-hover:text-red-400 shrink-0 mt-1 transition-colors" />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MateriasListPage;
