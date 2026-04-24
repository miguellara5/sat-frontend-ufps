import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Users, ChevronLeft, ChevronRight, GraduationCap } from 'lucide-react';
import type { Materia, EstudianteMateria } from '../../materias/types';
import materiasData    from '../../materias/mocks/materias.json';
import estudiantesData from '../../materias/mocks/estudiantes.json';
import { Badge } from '../../../components/ui/Badge';

const materias    = materiasData    as Materia[];
const estudiantes = estudiantesData as EstudianteMateria[];

function riesgoTotal(materiaId: string): number {
  return estudiantes.filter((e) => e.materiaId === materiaId && e.nivelRiesgo !== null).length;
}

export const DirectorMateriasListPage = () => {
  const porDocente = useMemo(() => {
    const map = new Map<string, Materia[]>();
    materias.forEach((m) => {
      const key = m.docenteId;
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(m);
    });
    return map;
  }, []);

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <Link
        to="/director/inicio"
        className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors w-fit"
      >
        <ChevronLeft size={16} /> Volver al inicio
      </Link>
      <div>
        <h1 className="text-3xl font-bold" style={{ color: '#C0392B' }}>
          Materias del Plan de Estudios
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Ingeniería de Sistemas · Semestre 2026-I · {materias.length} materias
        </p>
      </div>

      {/* Resumen rápido */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total materias',   value: materias.length,                                                          color: 'bg-blue-50 text-blue-700' },
          { label: 'Docentes activos', value: porDocente.size,                                                           color: 'bg-purple-50 text-purple-700' },
          { label: 'Estudiantes',      value: estudiantes.length,                                                        color: 'bg-gray-50 text-gray-700' },
          { label: 'En riesgo',        value: estudiantes.filter((e) => e.nivelRiesgo !== null).length,                  color: 'bg-red-50 text-red-700' },
        ].map(({ label, value, color }) => (
          <div key={label} className={`rounded-2xl p-4 ${color} border border-current/10`}>
            <p className="text-2xl font-bold">{value}</p>
            <p className="text-xs font-medium mt-0.5 opacity-80">{label}</p>
          </div>
        ))}
      </div>

      {/* Materias por docente */}
      {Array.from(porDocente.entries()).map(([docenteId, mats]) => {
        const docenteNombre = mats[0]?.docenteNombre ?? `Docente ${docenteId}`;
        return (
          <div key={docenteId} className="space-y-3">
            <div className="flex items-center gap-2">
              <GraduationCap size={16} className="text-gray-400" />
              <h2 className="text-sm font-semibold text-gray-700">{docenteNombre}</h2>
              <span className="text-xs text-gray-400">· código {docenteId}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {mats.map((m) => {
                const totalEst  = estudiantes.filter((e) => e.materiaId === m.id).length;
                const enRiesgo  = riesgoTotal(m.id);
                const criticos  = estudiantes.filter((e) => e.materiaId === m.id && e.nivelRiesgo === 'Crítico').length;

                return (
                  <Link key={m.id} to={`/director/materias/${m.id}`}
                    className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 hover:shadow-md hover:border-red-200 transition-all group">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <BookOpen size={15} className="text-gray-400 shrink-0" />
                          <span className="text-xs text-gray-400 font-mono">{m.codigo}</span>
                          <span className="text-xs bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded font-medium">
                            Grupo {m.grupo}
                          </span>
                        </div>
                        <h3 className="text-base font-semibold text-gray-900 group-hover:text-red-700 transition-colors leading-tight">
                          {m.nombre}
                        </h3>
                        <div className="flex items-center gap-1 mt-2 text-xs text-gray-500">
                          <Users size={12} />
                          <span>{totalEst} estudiantes</span>
                        </div>
                      </div>
                      <ChevronRight size={18} className="text-gray-300 group-hover:text-red-400 shrink-0 mt-1 transition-colors" />
                    </div>

                    <div className="flex gap-2 mt-3">
                      {enRiesgo > 0 && (
                        <Badge color="amber">{enRiesgo} en riesgo</Badge>
                      )}
                      {criticos > 0 && (
                        <Badge color="red">{criticos} críticos</Badge>
                      )}
                      {enRiesgo === 0 && (
                        <Badge color="green">Sin riesgo detectado</Badge>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default DirectorMateriasListPage;
