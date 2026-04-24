import { useMemo } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { RiskSummaryCards } from '../components/RiskSummaryCards';
import { EstudiantesTable } from '../components/EstudiantesTable';
import type { Materia, EstudianteMateria } from '../types';
import materiasData    from '../mocks/materias.json';
import estudiantesData from '../mocks/estudiantes.json';

const materias    = materiasData    as Materia[];
const estudiantes = estudiantesData as EstudianteMateria[];

export const MateriaDetallePage = () => {
  const { id } = useParams<{ id: string }>();

  const materia = materias.find((m) => m.id === id);
  if (!materia) return <Navigate to="/materias" replace />;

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

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Back */}
      <Link
        to="/materias"
        className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors"
      >
        <ChevronLeft size={16} />
        Volver a materias
      </Link>

      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold leading-tight" style={{ color: '#C0392B' }}>
          {materia.nombre}
        </h1>
        <div className="flex items-center gap-3 mt-2 text-sm text-gray-500">
          <span className="font-medium text-gray-700">Grupo {materia.grupo}</span>
          <span className="text-gray-300">|</span>
          <span>Semestre {materia.semestre}</span>
        </div>
      </div>

      {/* Risk summary cards */}
      <RiskSummaryCards counts={counts} />

      {/* Students table */}
      <EstudiantesTable
        estudiantes={estudiantesMateria}
        materiaId={materia.id}
      />
    </div>
  );
};

export default MateriaDetallePage;
