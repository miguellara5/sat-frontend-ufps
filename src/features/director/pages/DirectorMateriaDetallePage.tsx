import { useMemo } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { ChevronLeft, GraduationCap } from 'lucide-react';
import { RiskSummaryCards } from '../../materias/components/RiskSummaryCards';
import type { Materia, EstudianteMateria } from '../../materias/types';
import materiasData    from '../../materias/mocks/materias.json';
import estudiantesData from '../../materias/mocks/estudiantes.json';
import { DirectorEstudiantesTable } from '../components/DirectorEstudiantesTable';

const materias    = materiasData    as Materia[];
const estudiantes = estudiantesData as EstudianteMateria[];

export const DirectorMateriaDetallePage = () => {
  const { id } = useParams<{ id: string }>();

  const estudiantesMateria = useMemo(
    () => estudiantes.filter((e) => e.materiaId === id),
    [id]
  );

  const counts = useMemo(() => ({
    total:    estudiantesMateria.length,
    leve:     estudiantesMateria.filter((e) => e.nivelRiesgo === 'Leve').length,
    moderado: estudiantesMateria.filter((e) => e.nivelRiesgo === 'Moderado').length,
    critico:  estudiantesMateria.filter((e) => e.nivelRiesgo === 'Crítico').length,
    ac012:    estudiantesMateria.filter((e) => e.nivelRiesgo === 'AC012').length,
  }), [estudiantesMateria]);

  const materia = materias.find((m) => m.id === id);
  if (!materia) return <Navigate to="/director/materias" replace />;

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <Link to="/director/materias" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors">
        <ChevronLeft size={16} /> Volver a materias
      </Link>

      <div>
        <h1 className="text-3xl font-bold leading-tight" style={{ color: '#C0392B' }}>{materia.nombre}</h1>
        <div className="flex flex-wrap items-center gap-3 mt-2 text-sm text-gray-500">
          <span className="font-medium text-gray-700">Grupo {materia.grupo}</span>
          <span className="text-gray-300">|</span>
          <span>Semestre {materia.semestre}</span>
          <span className="text-gray-300">|</span>
          <span className="flex items-center gap-1">
            <GraduationCap size={14} className="text-gray-400" />
            {materia.docenteNombre ?? materia.docenteId}
          </span>
        </div>
      </div>

      <RiskSummaryCards counts={counts} />

      <DirectorEstudiantesTable estudiantes={estudiantesMateria} materiaId={materia.id} />
    </div>
  );
};

export default DirectorMateriaDetallePage;
