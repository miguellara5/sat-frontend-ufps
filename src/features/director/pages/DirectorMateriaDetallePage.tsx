import { useEffect, useState } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { ChevronLeft, GraduationCap, AlertTriangle } from 'lucide-react';
import { RiskSummaryCards } from '../../materias/components/RiskSummaryCards';
import type { EstudianteMateria } from '../../materias/types';
import { docenteService } from '../../materias/services/docenteService';
import type { EstudianteGrupo } from '../../materias/services/docenteService';
import { DirectorEstudiantesTable } from '../components/DirectorEstudiantesTable';

function apiToTableEstudiante(e: EstudianteGrupo, materiaKey: string): EstudianteMateria {
  return {
    id: e.codigo,
    codigo: e.codigo,
    nombres: e.nombre,
    apellidos: e.apellido,
    nivelRiesgo: e.ac012 ? 'AC012' : null,
    materiaId: materiaKey,
  };
}

export const DirectorMateriaDetallePage = () => {
  const { materiaKey } = useParams<{ materiaKey: string }>();

  const parts = materiaKey?.split('_') ?? [];
  const carrera = parts[0] ?? '';
  const materia = parts[1] ?? '';
  const grupo   = parts[2] ?? '';

  const [estudiantes, setEstudiantes] = useState<EstudianteMateria[]>([]);
  const [loading, setLoading]         = useState(true);
  const [apiError, setApiError]       = useState(false);

  useEffect(() => {
    if (!carrera || !materia || !grupo) return;
    docenteService
      .getEstudiantesGrupo(carrera, materia, grupo)
      .then((r) => {
        const raw = r.data as EstudianteGrupo[] | { estudiantes?: EstudianteGrupo[] };
        const data = Array.isArray(raw) ? raw : (raw.estudiantes ?? []);
        setEstudiantes(data.map((e) => apiToTableEstudiante(e, materiaKey!)));
      })
      .catch(() => setApiError(true))
      .finally(() => setLoading(false));
  }, [carrera, materia, grupo, materiaKey]);

  if (!materiaKey) return <Navigate to="/director/materias" replace />;
  if (parts.length < 3) return <Navigate to="/director/materias" replace />;

  const counts = {
    total:    estudiantes.length,
    leve:     0,
    moderado: 0,
    critico:  0,
    ac012:    estudiantes.filter((e) => e.nivelRiesgo === 'AC012').length,
  };

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <div className="w-10 h-10 rounded-full border-4 border-gray-200 border-t-red-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <Link
        to="/director/materias"
        className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors"
      >
        <ChevronLeft size={16} /> Volver a materias
      </Link>

      <div>
        <h1 className="text-3xl font-bold leading-tight" style={{ color: '#C0392B' }}>
          Materia {materia}
        </h1>
        <div className="flex flex-wrap items-center gap-3 mt-2 text-sm text-gray-500">
          <span className="font-medium text-gray-700">Grupo {grupo}</span>
          <span className="text-gray-300">|</span>
          <span className="flex items-center gap-1">
            <GraduationCap size={14} className="text-gray-400" />
            Carrera {carrera}
          </span>
        </div>
      </div>

      {apiError && (
        <div className="flex items-center gap-2 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
          <AlertTriangle size={14} />
          No se pudo cargar la lista de estudiantes del SIA.
        </div>
      )}

      <RiskSummaryCards counts={counts} />

      <DirectorEstudiantesTable estudiantes={estudiantes} materiaId={materiaKey} />
    </div>
  );
};

export default DirectorMateriaDetallePage;
