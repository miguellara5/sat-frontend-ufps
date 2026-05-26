import { useParams, Link, Navigate, useLocation } from 'react-router-dom';
import { ChevronLeft, Mail, Phone, MapPin, IdCard, CheckCircle2, XCircle } from 'lucide-react';
import { EstudianteCard } from '../components/EstudianteCard';
import { AccionesGestion } from '../components/AccionesGestion';
import { getEstudianteDetalle } from '../services/estudianteService';
import { getStudentRouteContext, studentListPath } from '../utils/studentRoutes';
import type { PeriodoCursado, NivelRiesgo } from '../types';

// ---------- Helpers de color para períodos ----------
function periodoStyle(p: PeriodoCursado): { bg: string; border: string; text: string; chip: string } {
  if (p.estado === 'Cancelado') {
    return { bg: 'bg-gray-100', border: 'border-l-gray-400 border-gray-200', text: 'text-gray-500', chip: 'text-gray-400' };
  }
  if (p.promedio === null) {
    return { bg: 'bg-gray-50', border: 'border-l-gray-300 border-gray-100', text: 'text-gray-400', chip: 'text-gray-400' };
  }
  if (p.promedio >= 4.0) {
    return { bg: 'bg-green-50', border: 'border-l-green-500 border-green-100', text: 'text-green-700', chip: 'text-green-600' };
  }
  if (p.promedio >= 3.0) {
    return { bg: 'bg-yellow-50', border: 'border-l-yellow-400 border-yellow-100', text: 'text-yellow-700', chip: 'text-yellow-600' };
  }
  return { bg: 'bg-red-50', border: 'border-l-red-400 border-red-100', text: 'text-red-700', chip: 'text-red-500' };
}

// ---------- Page ----------
export const EstudianteDetallePage = () => {
  const { materiaId, estudianteId } = useParams<{ materiaId?: string; estudianteId: string }>();
  const location = useLocation();
  const navState = location.state as { nombres?: string; apellidos?: string; codigo?: string; nivelRiesgo?: NivelRiesgo; codPrograma?: string; from?: string } | null;
  const routeCtx = getStudentRouteContext(location.pathname);

  if (!estudianteId) {
    return <Navigate to={studentListPath(routeCtx, navState?.from)} replace />;
  }

  const estudiante = getEstudianteDetalle(estudianteId, navState ?? undefined);
  if (!estudiante) {
    return <Navigate to={studentListPath(routeCtx, navState?.from)} replace />;
  }


  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Back */}
      <Link
        to={studentListPath(routeCtx, navState?.from)}
        className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors"
      >
        <ChevronLeft size={16} />
        Volver a listado de estudiantes
      </Link>

      {/* Body */}
      <div className="flex gap-6 items-start">
        {/* Main content */}
        <div className="flex-1 min-w-0 space-y-5">
          {/* Student header card */}
          <EstudianteCard estudiante={estudiante} />

          {/* Información del Estudiante */}
          <Section title="Información del Estudiante" icon={<IdCard size={18} className="text-red-500" />}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
              <InfoField label="Email" value={estudiante.email} icon={<Mail size={14} className="text-gray-400" />} />
              <InfoField label="Documento" value={estudiante.documento} />
              <InfoField label="Teléfono" value={estudiante.telefono} icon={<Phone size={14} className="text-gray-400" />} />
              <InfoField label="Dirección" value={estudiante.direccion} icon={<MapPin size={14} className="text-gray-400" />} />
            </div>
          </Section>

          {/* Permanencia Académica */}
          <Section title="Permanencia Académica" icon={<CheckCircle2 size={18} className="text-red-500" />}>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <InfoField label="Fecha de Ingreso" value={estudiante.fechaIngreso} />
              <InfoField label="Estado" value={estudiante.estadoMatricula} />
              <InfoField label="Semestres Cursados" value={`${estudiante.semestresCursados} Semestres`} />
            </div>
          </Section>

          {/* Períodos Cursados */}
          <Section title="Períodos Cursados" icon={<CheckCircle2 size={18} className="text-red-500" />}>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3 mb-5">
              {estudiante.periodosCursados.map((p) => {
                const s = periodoStyle(p);
                return (
                  <div
                    key={p.periodo}
                    className={`rounded-xl border border-l-4 ${s.bg} ${s.border} px-3 py-3 flex flex-col items-center gap-1.5`}
                  >
                    <span className={`text-sm font-semibold ${s.text}`}>{p.periodo}</span>
                    {p.estado === 'Cancelado'
                      ? <XCircle size={18} className={s.chip} />
                      : <CheckCircle2 size={18} className={s.chip} />
                    }
                  </div>
                );
              })}
            </div>

            {/* Legend */}
            <div className="flex flex-wrap gap-6 text-xs text-gray-600 pt-4 border-t border-gray-100">
              <div>
                <p className="font-semibold mb-1.5">Matrícula</p>
                <div className="flex gap-4">
                  <span className="flex items-center gap-1"><CheckCircle2 size={13} className="text-gray-500" /> Matriculado</span>
                  <span className="flex items-center gap-1"><XCircle size={13} className="text-gray-500" /> Cancelado</span>
                </div>
              </div>
              <div>
                <p className="font-semibold mb-1.5">Promedio</p>
                <div className="flex flex-wrap gap-3">
                  <LegendDot color="bg-red-200    border-red-400" label="Menor o igual a 2.9" />
                  <LegendDot color="bg-yellow-200 border-yellow-400" label="Entre 3.0 y 3.9" />
                  <LegendDot color="bg-green-200  border-green-400" label="Mayor o igual a 4.0" />
                  <LegendDot color="bg-gray-200   border-gray-300" label="Sin promedio" />
                </div>
              </div>
            </div>
          </Section>
        </div>

        {/* Sidebar */}
        <AccionesGestion mode="datos" materiaId={materiaId} estudianteId={estudianteId} baseUrl={materiaId ? undefined : `/dashboard/estudiante/${estudianteId}`} />
      </div>
    </div>
  );
};

// ---------- Helpers de UI ----------
const Section = ({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) => (
  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
    <h3 className="flex items-center gap-2 text-base font-semibold text-gray-800 mb-5">
      {icon}{title}
    </h3>
    {children}
  </div>
);

const InfoField = ({ label, value, icon }: { label: string; value: string; icon?: React.ReactNode }) => (
  <div>
    <p className="text-xs text-gray-400 mb-0.5">{label}</p>
    <p className="text-sm font-medium text-gray-800 flex items-center gap-1.5">
      {icon}{value}
    </p>
  </div>
);

const LegendDot = ({ color, label }: { color: string; label: string }) => (
  <span className="flex items-center gap-1.5">
    <span className={`w-4 h-4 rounded border ${color} inline-block`} />
    {label}
  </span>
);

export default EstudianteDetallePage;
