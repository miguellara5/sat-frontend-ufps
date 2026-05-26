import { useEffect, useMemo, useState } from 'react';
import { useParams, useLocation, Link, Navigate } from 'react-router-dom';
import { ChevronLeft, GraduationCap } from 'lucide-react';
import { RiskSummaryCards }      from '../../materias/components/RiskSummaryCards';
import type { Materia, EstudianteMateria } from '../../materias/types';
import { siaDocenteService }     from '../../materias/services/siaDocenteService';
import { JefePlanEstudiantesTable } from '../components/JefePlanEstudiantesTable';
import { LoadingState }          from '../../../components/feedback/LoadingState';
import { usePostulacionesStore } from '../../../store/postulacionesStore';

/** Parsea "codCarMat-codMatMat-grupo" */
function parseId(id: string): [string, string, string] | null {
  const parts = id.split('-');
  if (parts.length < 3) return null;
  const grupo = parts[parts.length - 1];
  const codCarMat = parts[0];
  const codMatMat = parts.slice(1, parts.length - 1).join('-');
  return [codCarMat, codMatMat, grupo];
}

export const JefePlanMateriaDetallePage = () => {
  const { id }       = useParams<{ id: string }>();
  const location     = useLocation();
  const materiaState = (location.state as { materia?: Materia } | null)?.materia;

  const [estudiantes, setEstudiantes] = useState<EstudianteMateria[]>([]);
  const [loading,     setLoading]     = useState(true);

  const cargarPostulaciones = usePostulacionesStore((s) => s.cargar);

  const parsed = id ? parseId(id) : null;

  useEffect(() => {
    if (!parsed) return;
    const [codCarMat, codMatMat, grupo] = parsed;
    setLoading(true);
    siaDocenteService
      .getEstudiantesEnCurso(codCarMat, codMatMat, grupo)
      .then(setEstudiantes)
      .catch(console.error)
      .finally(() => setLoading(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // Hydrate postulaciones from the API whenever this page mounts
  useEffect(() => {
    if (parsed) {
      const programCode = parsed[0]; // codCarMat is the program code
      cargarPostulaciones(programCode);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const counts = useMemo(() => ({
    total:    estudiantes.length,
    leve:     estudiantes.filter((e) => e.nivelRiesgo === 'Leve').length,
    moderado: estudiantes.filter((e) => e.nivelRiesgo === 'Moderado').length,
    critico:  estudiantes.filter((e) => e.nivelRiesgo === 'Crítico').length,
    ac012:    estudiantes.filter((e) => e.nivelRiesgo === 'AC012').length,
  }), [estudiantes]);

  if (!id || !parsed) return <Navigate to="/director/materias" replace />;

  const materia = materiaState;

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <Link to="/director/materias" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors">
        <ChevronLeft size={16} /> Volver a materias
      </Link>

      <div>
        <h1 className="text-3xl font-bold leading-tight" style={{ color: '#C0392B' }}>
          {materia?.nombre ?? parsed[1]}
        </h1>
        <div className="flex flex-wrap items-center gap-3 mt-2 text-sm text-gray-500">
          <span className="font-medium text-gray-700">Grupo {materia?.grupo ?? parsed[2]}</span>
          <span className="text-gray-300">|</span>
          <span>Semestre {materia?.semestre ?? '2026-I'}</span>
          {materia?.docenteNombre && (
            <>
              <span className="text-gray-300">|</span>
              <span className="flex items-center gap-1">
                <GraduationCap size={14} className="text-gray-400" />
                {materia.docenteNombre}
              </span>
            </>
          )}
        </div>
      </div>

      {loading ? (
        <LoadingState message="Cargando estudiantes..." />
      ) : (
        <>
          <RiskSummaryCards counts={counts} />
          <JefePlanEstudiantesTable estudiantes={estudiantes} materiaId={id} />
        </>
      )}
    </div>
  );
};

export default JefePlanMateriaDetallePage;
