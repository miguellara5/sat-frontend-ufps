import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, GraduationCap, FileBarChart, ArrowRight, ClipboardList } from 'lucide-react';
import type { Materia, EstudianteMateria } from '../../materias/types';
import materiasData    from '../../materias/mocks/materias.json';
import estudiantesData from '../../materias/mocks/estudiantes.json';
import { RiskSummaryCards } from '../../materias/components/RiskSummaryCards';
import { DirectorProgramaEstudiantesTable } from '../components/DirectorProgramaEstudiantesTable';
import { estudiantesDelProgramaEnPeriodo } from '../utils/listadoPrograma';
import {
  NOMBRE_PROGRAMA_DIRECTOR,
  PERIODO_SISTEMA,
  PERIODOS_PROGRAMA,
  type PeriodoPrograma,
} from '../config/programaDirector';

const materias    = materiasData    as Materia[];
const todosEst    = estudiantesData as EstudianteMateria[];

function conteosRiesgo(list: EstudianteMateria[]) {
  return {
    total:    list.length,
    leve:     list.filter((e) => e.nivelRiesgo === 'Leve').length,
    moderado: list.filter((e) => e.nivelRiesgo === 'Moderado').length,
    critico:  list.filter((e) => e.nivelRiesgo === 'Crítico').length,
    ac012:    list.filter((e) => e.nivelRiesgo === 'AC012').length,
  };
}

export const DirectorHomePage = () => {
  const [periodo, setPeriodo] = useState<PeriodoPrograma>(PERIODO_SISTEMA);

  const enPeriodo = useMemo(
    () => estudiantesDelProgramaEnPeriodo(todosEst, materias, periodo),
    [periodo]
  );

  const counts = useMemo(() => conteosRiesgo(enPeriodo), [enPeriodo]);

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold" style={{ color: '#C0392B' }}>
            Inicio — Plan de estudios
          </h1>
          <p className="text-sm text-gray-500 mt-1 flex items-center gap-2 flex-wrap">
            <GraduationCap size={16} className="text-gray-400 shrink-0" />
            <span className="font-medium text-gray-700">{NOMBRE_PROGRAMA_DIRECTOR}</span>
            <span className="text-gray-300">·</span>
            <span>Semáforo de riesgo del programa (solo este plan)</span>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/director/materias"
            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:border-red-200 hover:bg-red-50/50 transition-colors"
          >
            <BookOpen size={16} className="text-red-500" />
            Ver materias
            <ArrowRight size={14} className="text-gray-400" />
          </Link>
          <Link
            to="/director/postulaciones"
            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:border-red-200 hover:bg-red-50/50 transition-colors"
          >
            <ClipboardList size={16} className="text-red-500" />
            Postulaciones
          </Link>
          <Link
            to="/director/reportes"
            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:border-red-200 hover:bg-red-50/50 transition-colors"
          >
            <FileBarChart size={16} className="text-red-500" />
            Reportes
          </Link>
        </div>
      </div>

      {/* Períodos académicos del programa */}
      <div>
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Período académico</p>
        <div className="flex flex-wrap gap-2">
          {PERIODOS_PROGRAMA.map((p) => {
            const active = periodo === p;
            return (
              <button
                key={p}
                type="button"
                onClick={() => setPeriodo(p)}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all border-2 ${
                  active
                    ? 'text-white border-transparent shadow-sm'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-red-200'
                }`}
                style={active ? { backgroundColor: '#C0392B' } : {}}
              >
                {p}
                {p === PERIODO_SISTEMA && (
                  <span className={`ml-1.5 text-[10px] font-bold uppercase ${active ? 'text-white/90' : 'text-gray-400'}`}>
                    (actual)
                  </span>
                )}
              </button>
            );
          })}
        </div>
        <p className="text-xs text-gray-400 mt-2">
          La vista inicia en el período de funcionamiento del sistema ({PERIODO_SISTEMA}). Cambie de período para ver el histórico simulado.
        </p>
      </div>

      <div>
        <h2 className="text-sm font-semibold text-gray-700 mb-3">Resumen de riesgo en el programa · {periodo}</h2>
        <RiskSummaryCards counts={counts} />
      </div>

      <div>
        <h2 className="text-sm font-semibold text-gray-700 mb-3">Estudiantes del programa en {periodo}</h2>
        <DirectorProgramaEstudiantesTable
          estudiantes={enPeriodo}
          materias={materias}
          periodoLabel={periodo}
        />
      </div>
    </div>
  );
};

export default DirectorHomePage;
