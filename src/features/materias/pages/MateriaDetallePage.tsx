import { useEffect, useMemo, useState } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { ChevronLeft, AlertTriangle } from 'lucide-react';
import { RiskSummaryCards } from '../components/RiskSummaryCards';
import { EstudiantesTable } from '../components/EstudiantesTable';
import { docenteService } from '../services/docenteService';
import type { EstudianteGrupo } from '../services/docenteService';
import type { EstudianteMateria } from '../types';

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

export const MateriaDetallePage = () => {
  const { materiaKey } = useParams<{ materiaKey: string }>();
  const [estudiantes, setEstudiantes] = useState<EstudianteMateria[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [nombreCurso, setNombreCurso] = useState('');

  const parts = materiaKey?.split('_') ?? [];
  const carrera = parts[0];
  const materia = parts[1];
  const grupo   = parts[2];

  if (!carrera || !materia || !grupo) return <Navigate to="/materias" replace />;

  useEffect(() => {
    const fetchEstudiantes = async () => {
      try {
        setLoading(true);
        const res = await docenteService.getEstudiantesGrupo(carrera, materia, grupo);
        const mapped = res.data.estudiantes.map((e) =>
          apiToTableEstudiante(e, materiaKey!),
        );
        setEstudiantes(mapped);
      } catch {
        setError('No se pudieron cargar los estudiantes. Verifica la conexión.');
      } finally {
        setLoading(false);
      }
    };
    fetchEstudiantes();
  }, [carrera, materia, grupo, materiaKey]);

  const counts = useMemo(() => ({
    total:    estudiantes.length,
    leve:     estudiantes.filter((e) => e.nivelRiesgo === 'Leve').length,
    moderado: estudiantes.filter((e) => e.nivelRiesgo === 'Moderado').length,
    critico:  estudiantes.filter((e) => e.nivelRiesgo === 'Crítico').length,
    ac012:    estudiantes.filter((e) => e.nivelRiesgo === 'AC012').length,
  }), [estudiantes]);

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <Link
        to="/materias"
        className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors"
      >
        <ChevronLeft size={16} />
        Volver a materias
      </Link>

      <div>
        <h1 className="text-3xl font-bold leading-tight" style={{ color: '#C0392B' }}>
          {nombreCurso || `Materia ${materia}`}
        </h1>
        <div className="flex items-center gap-3 mt-2 text-sm text-gray-500">
          <span className="font-medium text-gray-700">Grupo {grupo}</span>
          <span className="text-gray-300">|</span>
          <span className="font-mono text-gray-400">{materia}</span>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 px-4 py-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-700 text-sm">
          <AlertTriangle size={16} />
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="w-10 h-10 rounded-full border-4 border-gray-200 border-t-red-600 animate-spin" />
        </div>
      ) : (
        <>
          <RiskSummaryCards counts={counts} />
          <EstudiantesTable estudiantes={estudiantes} materiaId={materiaKey!} />
        </>
      )}
    </div>
  );
};

export default MateriaDetallePage;
