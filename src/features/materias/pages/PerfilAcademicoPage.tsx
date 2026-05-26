import { useParams, Link, Navigate, useLocation } from 'react-router-dom';
import { ChevronLeft, BookOpen } from 'lucide-react';
import { EstudianteCard }  from '../components/EstudianteCard';
import { AccionesGestion } from '../components/AccionesGestion';
import { getEstudianteDetalle, getAsignaturas } from '../services/estudianteService';
import { getStudentRouteContext, studentDetailPath, studentListPath } from '../utils/studentRoutes';
import type { Asignatura, NivelRiesgo } from '../types';

// ─── Chip de nota por corte ────────────────────────────────────────────────────────────────────────────────
function chipStyle(nota: number | null): string {
  if (nota === null)  return 'bg-gray-100 text-gray-400 border-gray-200';
  if (nota < 3.0)     return 'bg-red-100 text-red-700 border-red-300';
  if (nota < 4.0)     return 'bg-yellow-100 text-yellow-700 border-yellow-300';
  return                     'bg-green-100 text-green-700 border-green-300';
}

const CORTES: Array<{ key: keyof Asignatura['notas']; label: string }> = [
  { key: 'parcial1',   label: '1P'  },
  { key: 'parcial2',   label: '2P'  },
  { key: 'parcial3',   label: '3P'  },
  { key: 'examen',     label: 'EX'  },
  { key: 'definitiva', label: 'DEF' },
];

// ─── Page ─────────────────────────────────────────────────────────────────────
export const PerfilAcademicoPage = () => {
  const { materiaId, estudianteId } = useParams<{ materiaId?: string; estudianteId: string }>();
  const location = useLocation();
  const navState = location.state as { nombres?: string; apellidos?: string; codigo?: string; nivelRiesgo?: NivelRiesgo; codPrograma?: string; from?: string } | null;
  const routeCtx = getStudentRouteContext(location.pathname);
  const detailPath = studentDetailPath(estudianteId ?? '', { ...routeCtx, materiaId });

  if (!estudianteId) return <Navigate to={studentListPath(routeCtx, navState?.from)} replace />;

  const estudiante = getEstudianteDetalle(estudianteId, navState ?? undefined);
  if (!estudiante) return <Navigate to={studentListPath(routeCtx, navState?.from)} replace />;

  const asignaturas = getAsignaturas(estudianteId, navState?.nivelRiesgo, navState?.codPrograma);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Back */}
      <Link
        to={detailPath}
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

            {/* Leyenda */}
            <div className="flex flex-wrap items-center gap-5 text-xs text-gray-600 pt-4 mt-4 border-t border-gray-100">
              <LegendChip cls="bg-red-100 text-red-700 border-red-300"          label="≤ 2.9" />
              <LegendChip cls="bg-yellow-100 text-yellow-700 border-yellow-300" label="3.0 – 3.9" />
              <LegendChip cls="bg-green-100 text-green-700 border-green-300"    label="≥ 4.0" />
              <LegendChip cls="bg-gray-100 text-gray-400 border-gray-200"       label="Sin nota" />
            </div>
          </div>
        </div>

        <AccionesGestion mode="asignaturas" materiaId={materiaId} estudianteId={estudianteId} baseUrl={materiaId ? undefined : `/dashboard/estudiante/${estudianteId}`} />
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
          <span className="text-gray-300">·</span>
          <span className="text-xs text-gray-500">Semestre {a.semestre}</span>
        </div>
        <p className="text-sm font-semibold text-gray-800">{a.nombre}</p>
        <p className="text-xs text-gray-500 mt-0.5">{a.docente} · {a.horario}</p>
      </div>

      <div className="flex gap-2 shrink-0 flex-wrap">
        {CORTES.map(({ key, label }) => {
          const nota = a.notas[key];
          return (
            <span
              key={key}
              className={`text-[10px] font-semibold px-2 py-1 rounded-lg border min-w-[2rem] text-center ${chipStyle(nota)}`}
              title={nota !== null ? nota.toFixed(1) : 'Sin nota'}
            >
              {label}
            </span>
          );
        })}
      </div>
    </div>
  </div>
);

const LegendChip = ({ cls, label }: { cls: string; label: string }) => (
  <span className="flex items-center gap-1.5">
    <span className={`inline-block w-4 h-4 rounded border ${cls}`} />
    {label}
  </span>
);

export default PerfilAcademicoPage;
