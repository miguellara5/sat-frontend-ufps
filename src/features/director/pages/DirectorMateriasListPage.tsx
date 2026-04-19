import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Users, ChevronRight, GraduationCap, AlertTriangle } from 'lucide-react';
import { programaService } from '../services/programaService';
import type { CursoPrograma } from '../services/programaService';

const PROGRAMA_DEFAULT = '2118';

export const DirectorMateriasListPage = () => {
  const [cursos, setCursos]                     = useState<CursoPrograma[]>([]);
  const [totalEstudiantes, setTotalEstudiantes] = useState<number | null>(null);
  const [totalAc012, setTotalAc012]             = useState<number | null>(null);
  const [loading, setLoading]                   = useState(true);
  const [apiError, setApiError]                 = useState(false);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        setLoading(true);
        const semRes = await programaService.getSemestres(PROGRAMA_DEFAULT);
        const totalSemestres = semRes.data.semestres;
        const cursosAll: CursoPrograma[] = [];
        for (let s = 1; s <= totalSemestres; s++) {
          try {
            const r = await programaService.getCursosSemestre(PROGRAMA_DEFAULT, s);
            cursosAll.push(...r.data);
          } catch { /* skip failed semester */ }
        }
        setCursos(cursosAll);
      } catch {
        setApiError(true);
      } finally {
        setLoading(false);
      }

      programaService.getTotalEstudiantes(PROGRAMA_DEFAULT)
        .then((r) => setTotalEstudiantes(r.data.total))
        .catch(() => {});
      programaService.getTotalAc012(PROGRAMA_DEFAULT)
        .then((r) => setTotalAc012(r.data.total))
        .catch(() => {});
    };
    fetchAll();
  }, []);

  const porDocente = cursos.reduce((map, c) => {
    const key = c.docenteNombre ?? 'Sin docente asignado';
    if (!map.has(key)) map.set(key, []);
    map.get(key)!.push(c);
    return map;
  }, new Map<string, CursoPrograma[]>());

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <div className="w-10 h-10 rounded-full border-4 border-gray-200 border-t-red-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold" style={{ color: '#C0392B' }}>
          Materias del Plan de Estudios
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Ingeniería de Sistemas · Semestre 2026-I · {cursos.length} materias
        </p>
      </div>

      {apiError && (
        <div className="flex items-center gap-2 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
          <AlertTriangle size={14} />
          No se pudo cargar la lista de materias del SIA.
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total materias',   value: cursos.length,           color: 'bg-blue-50 text-blue-700'    },
          { label: 'Docentes activos', value: porDocente.size,         color: 'bg-purple-50 text-purple-700' },
          { label: 'Estudiantes',      value: totalEstudiantes ?? '—', color: 'bg-gray-50 text-gray-700'    },
          { label: 'Con AC012',        value: totalAc012 ?? '—',       color: 'bg-red-50 text-red-700'      },
        ].map(({ label, value, color }) => (
          <div key={label} className={`rounded-2xl p-4 ${color} border border-current/10`}>
            <p className="text-2xl font-bold">{value}</p>
            <p className="text-xs font-medium mt-0.5 opacity-80">{label}</p>
          </div>
        ))}
      </div>

      {cursos.length === 0 ? (
        <div className="text-center py-16 text-gray-400 text-sm">
          No hay materias registradas en el SIA.
        </div>
      ) : (
        Array.from(porDocente.entries()).map(([docenteNombre, mats]) => (
          <div key={docenteNombre} className="space-y-3">
            <div className="flex items-center gap-2">
              <GraduationCap size={16} className="text-gray-400" />
              <h2 className="text-sm font-semibold text-gray-700">{docenteNombre}</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {mats.map((c) => {
                const materiaKey = `${PROGRAMA_DEFAULT}_${c.codigo}_${c.grupo ?? '1'}`;
                return (
                  <Link
                    key={materiaKey}
                    to={`/director/materias/${materiaKey}`}
                    className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 hover:shadow-md hover:border-red-200 transition-all group"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <BookOpen size={15} className="text-gray-400 shrink-0" />
                          <span className="text-xs text-gray-400 font-mono">{c.codigo}</span>
                          {c.grupo && (
                            <span className="text-xs bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded font-medium">
                              Grupo {c.grupo}
                            </span>
                          )}
                        </div>
                        <h3 className="text-base font-semibold text-gray-900 group-hover:text-red-700 transition-colors leading-tight">
                          {c.nombre}
                        </h3>
                        <div className="flex items-center gap-2 mt-1.5 text-xs text-gray-500">
                          <Users size={12} />
                          <span>Semestre {c.semestre}</span>
                        </div>
                      </div>
                      <ChevronRight size={18} className="text-gray-300 group-hover:text-red-400 shrink-0 mt-1 transition-colors" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default DirectorMateriasListPage;
