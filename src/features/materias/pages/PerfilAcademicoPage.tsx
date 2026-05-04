import { useParams, Link, Navigate, useLocation } from 'react-router-dom';
import { ChevronLeft, BookOpen } from 'lucide-react';
import { EstudianteCard }  from '../components/EstudianteCard';
import { AccionesGestion } from '../components/AccionesGestion';
import { getEstudianteDetalle, getAsignaturas } from '../services/estudianteService';
import type { Asignatura, NivelRiesgo } from '../types';


// ─── Page ─────────────────────────────────────────────────────────────────────
export const PerfilAcademicoPage = () => {
  const { materiaId, estudianteId } = useParams<{ materiaId: string; estudianteId: string }>();
  const location = useLocation();
  const navState = location.state as { nombres?: string; apellidos?: string; codigo?: string; nivelRiesgo?: NivelRiesgo } | null;

  if (!materiaId || !estudianteId) return <Navigate to="/materias" replace />;

  const estudiante  = getEstudianteDetalle(estudianteId, navState ?? undefined);
  if (!estudiante) return <Navigate to={`/materias/${materiaId}`} replace />;

  const asignaturas = getAsignaturas(estudianteId);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Back */}
      <Link
        to={`/materias/${materiaId}/estudiante/${estudianteId}`}
        state={navState}
        className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors"
      >
        <ChevronLeft size={16} />
        Volver a datos del estudiante
      </Link>

      {/* Body */}
      <div className="flex gap-6 items-start">
        <div className="flex-1 min-w-0 space-y-5">
          <EstudianteCard estudiante={estudiante} />

          {/* Asignaturas */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <h3 className="flex items-center gap-2 text-base font-semibold text-gray-800 mb-5">
              <BookOpen size={18} className="text-red-500" />
              Asignaturas en Curso
            </h3>

            <div className="space-y-3">
              {asignaturas.map((a) => (
                <AsignaturaCard key={a.id} asignatura={a} />
              ))}
            </div>
          </div>
        </div>

        <AccionesGestion mode="asignaturas" materiaId={materiaId} estudianteId={estudianteId} />
      </div>
    </div>
  );
};

// ─── Tarjeta de asignatura ────────────────────────────────────────────────────
const AsignaturaCard = ({ asignatura: a }: { asignatura: Asignatura }) => (
  <div className="rounded-xl border border-gray-100 bg-gray-50 px-5 py-4">
    <div className="flex items-start justify-between gap-4 flex-wrap">
      <div className="min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xs font-mono text-gray-400">{a.codigo}</span>
          <span className="text-gray-300">·</span>
          <span className="text-xs text-gray-500">{a.creditos} créditos</span>
        </div>
        <p className="text-sm font-semibold text-gray-800">{a.nombre}</p>
        <p className="text-xs text-gray-500 mt-0.5">{a.docente} · {a.horario}</p>
      </div>
    </div>
  </div>
);

export default PerfilAcademicoPage;
