import { useEffect, useMemo, useState } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { ChevronLeft, AlertTriangle, Info } from 'lucide-react';
import { RiskSummaryCards } from '../components/RiskSummaryCards';
import { EstudiantesTableDocente } from '../components/EstudiantesTableDocente';
import { docenteService } from '../services/docenteService';
import type { EstudianteGrupoUI, NivelRiesgoDocente } from '../types';
import { calcularNivelRiesgoDocente } from '../types';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function labelMateria(codigo: string): string {
  return codigo ? `Materia ${codigo}` : 'Materia';
}

// ─── Componente ───────────────────────────────────────────────────────────────

export const DocenteMateriaDetallePage = () => {
  const { materiaKey } = useParams<{ materiaKey: string }>();

  const parts   = materiaKey?.split('_') ?? [];
  const carrera = parts[0] ?? '';
  const materia = parts[1] ?? '';
  const grupo   = parts[2] ?? '';

  const [estudiantes, setEstudiantes] = useState<EstudianteGrupoUI[]>([]);
  const [loading,     setLoading]     = useState(true);
  const [error,       setError]       = useState('');

  useEffect(() => {
    if (!carrera || !materia || !grupo) return;

    const fetchEstudiantes = async () => {
      try {
        setLoading(true);
        const res = await docenteService.getEstudiantesGrupo(carrera, materia, grupo);
        const ui: EstudianteGrupoUI[] = res.data.estudiantes.map((e) => {
          const esAc012 = e.ac012 === 'S';
          // GAP: sin campo `riesgo` numérico en EstudianteEnCursoAPI, usamos 0 como fallback
          const nivel: NivelRiesgoDocente = esAc012 ? 'AC012' : calcularNivelRiesgoDocente(0, false);
          return {
            codigo:      e.codigo,
            nombres:     e.nombre,
            apellidos:   e.apellido,
            correo:      e.correo,
            programa:    e.programa,
            estado:      e.estado,
            esAc012,
            asistencia:  e.asistencia_porcentaje,
            nivelRiesgo: nivel,
          };
        });
        setEstudiantes(ui);
      } catch {
        setError('No se pudieron cargar los estudiantes del grupo. Verifica la conexión con el SIA.');
      } finally {
        setLoading(false);
      }
    };

    fetchEstudiantes();
  }, [carrera, materia, grupo]);

  if (!carrera || !materia || !grupo) return <Navigate to="/docente/materias" replace />;

  const counts = useMemo(() => ({
    total:    estudiantes.length,
    leve:     estudiantes.filter((e) => e.nivelRiesgo === 'Leve').length,
    moderado: estudiantes.filter((e) => e.nivelRiesgo === 'Moderado').length,
    critico:  estudiantes.filter((e) => e.nivelRiesgo === 'Crítico').length,
    ac012:    estudiantes.filter((e) => e.nivelRiesgo === 'AC012').length,
  }), [estudiantes]);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Breadcrumb */}
      <Link
        to="/docente/materias"
        className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors"
      >
        <ChevronLeft size={16} />
        Mis Materias
      </Link>

      {/* Cabecera */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold leading-tight" style={{ color: '#C0392B' }}>
            {labelMateria(materia)}
          </h1>
          <div className="flex items-center gap-3 mt-2 text-sm text-gray-500">
            <span className="font-medium text-gray-700">Grupo {grupo}</span>
            <span className="text-gray-300">|</span>
            <span className="font-mono text-gray-400">{materia}</span>
            <span className="text-gray-300">|</span>
            <span className="text-gray-400">Programa {carrera}</span>
          </div>
        </div>
      </div>

      {/* Aviso GAP */}
      <div className="flex items-start gap-2.5 px-4 py-3 bg-blue-50 border border-blue-200 rounded-xl text-blue-700 text-xs">
        <Info size={14} className="shrink-0 mt-0.5" />
        <span>
          <strong>GAP API:</strong> El semáforo de riesgo (Crítico / Moderado / Leve) requiere el campo
          <code className="mx-1 bg-blue-100 px-1 rounded">riesgo: number</code>
          que no está documentado en el contrato oficial del SIA. Por ahora solo se detecta <strong>AC012</strong>.
          Ver <em>GAPS.md</em>.
        </span>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 px-4 py-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-700 text-sm">
          <AlertTriangle size={16} className="shrink-0" />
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
          <EstudiantesTableDocente estudiantes={estudiantes} materiaKey={materiaKey!} />
        </>
      )}
    </div>
  );
};

export default DocenteMateriaDetallePage;
