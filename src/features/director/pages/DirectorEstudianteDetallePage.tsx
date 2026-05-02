import { useEffect, useState } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import {
  ChevronLeft, Mail, Phone, MapPin, IdCard,
  CheckCircle2, XCircle, Clock, ClipboardList, UserPlus, ShieldCheck,
} from 'lucide-react';
import { EstudianteCard } from '../../materias/components/EstudianteCard';
import { getEstudianteDetalle } from '../../materias/services/estudianteService';
import { usePostulacionesStore } from '../../../store/postulacionesStore';
import { postulacionService, type PostulacionBackend } from '../../materias/services/postulacionService';
import { Badge } from '../../../components/ui/Badge';
import type { PeriodoCursado } from '../../materias/types';

function periodoStyle(p: PeriodoCursado) {
  if (p.estado === 'Cancelado') return { bg: 'bg-gray-100', border: 'border-l-gray-400 border-gray-200', text: 'text-gray-500', chip: 'text-gray-400' };
  if (p.promedio === null)       return { bg: 'bg-gray-50',  border: 'border-l-gray-300 border-gray-100', text: 'text-gray-400', chip: 'text-gray-400' };
  if (p.promedio >= 4.0)         return { bg: 'bg-green-50',  border: 'border-l-green-500 border-green-100', text: 'text-green-700', chip: 'text-green-600' };
  if (p.promedio >= 3.0)         return { bg: 'bg-yellow-50', border: 'border-l-yellow-400 border-yellow-100', text: 'text-yellow-700', chip: 'text-yellow-600' };
  return { bg: 'bg-red-50', border: 'border-l-red-400 border-red-100', text: 'text-red-700', chip: 'text-red-500' };
}

export const DirectorEstudianteDetallePage = () => {
  const { materiaId, estudianteId } = useParams<{ materiaId: string; estudianteId: string }>();

  const postulacionLocal = usePostulacionesStore((s) =>
    s.postulaciones.find((p) => p.estudianteId === estudianteId && p.materiaId === materiaId)
  );

  const [postulacionApi, setPostulacionApi] = useState<PostulacionBackend | null>(null);

  useEffect(() => {
    if (!estudianteId) return;
    postulacionService.porEstudiante(estudianteId).then((list) => {
      if (list.length > 0) setPostulacionApi(list[0]);
    }).catch(() => {});
  }, [estudianteId]);

  if (!materiaId || !estudianteId) return <Navigate to="/director/materias" replace />;

  const estudiante = getEstudianteDetalle(estudianteId);
  if (!estudiante) return <Navigate to={`/director/materias/${materiaId}`} replace />;

  // Mostrar postulación de API si existe, si no la local
  const postulacion = postulacionLocal;

  const ESTADO_ICON = { PENDIENTE: Clock, APROBADA: CheckCircle2, RECHAZADA: XCircle };
  const ESTADO_COLOR = { PENDIENTE: 'amber', APROBADA: 'green', RECHAZADA: 'red' } as const;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <Link to={`/director/materias/${materiaId}`} className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors">
        <ChevronLeft size={16} /> Volver al listado
      </Link>

      <div className="flex gap-6 items-start">
        <div className="flex-1 min-w-0 space-y-5">
          <EstudianteCard estudiante={estudiante} />


          {/* Postulación si existe (local o API) */}
          {(postulacion || postulacionApi) && (
            <Section title="Postulación SAT" icon={<ClipboardList size={18} className="text-red-500" />}>
              {postulacion ? (
                <div className="flex flex-wrap gap-4 items-start">
                  <div className="space-y-1">
                    <p className="text-xs text-gray-400">Estado</p>
                    <div className="flex items-center gap-2">
                      {(() => { const Icon = ESTADO_ICON[postulacion.estado]; return <Icon size={14} />; })()}
                      <Badge color={ESTADO_COLOR[postulacion.estado]}>{postulacion.estado}</Badge>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-gray-400">Categoría</p>
                    <p className="text-sm font-medium text-gray-800">{postulacion.categoria}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-gray-400">Docente</p>
                    <p className="text-sm font-medium text-gray-800">{postulacion.docenteNombre}</p>
                  </div>
                </div>
              ) : postulacionApi ? (
                <div className="flex flex-wrap gap-4 items-start">
                  <div className="space-y-1">
                    <p className="text-xs text-gray-400">Estado</p>
                    <Badge color="amber">{postulacionApi.estado}</Badge>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-gray-400">Remitente</p>
                    <p className="text-sm font-medium text-gray-800">{postulacionApi.codigoRemitente}</p>
                  </div>
                </div>
              ) : null}
              {postulacion && (
                <>
                  <div className="mt-4 space-y-1">
                    <p className="text-xs text-gray-400">Justificación</p>
                    <p className="text-sm text-gray-700 bg-gray-50 rounded-xl p-3 leading-relaxed">{postulacion.justificacion}</p>
                  </div>
                  {postulacion.observacion && (
                    <div className="mt-3 space-y-1">
                      <p className="text-xs text-gray-400">Observación del director</p>
                      <p className="text-sm text-gray-700 italic">{postulacion.observacion}</p>
                    </div>
                  )}
                </>
              )}
              {postulacionApi && !postulacion && (
                <div className="mt-4 space-y-1">
                  <p className="text-xs text-gray-400">Motivo (backend)</p>
                  <p className="text-sm text-gray-700 bg-gray-50 rounded-xl p-3 leading-relaxed">{postulacionApi.motivo}</p>
                </div>
              )}
            </Section>
          )}

          {/* Info */}
          <Section title="Información del Estudiante" icon={<IdCard size={18} className="text-red-500" />}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
              <InfoField label="Email"     value={estudiante.email}    icon={<Mail   size={14} className="text-gray-400" />} />
              <InfoField label="Documento" value={estudiante.documento} />
              <InfoField label="Teléfono"  value={estudiante.telefono}  icon={<Phone  size={14} className="text-gray-400" />} />
              <InfoField label="Dirección" value={estudiante.direccion} icon={<MapPin size={14} className="text-gray-400" />} />
            </div>
          </Section>

          {/* Permanencia */}
          <Section title="Permanencia Académica" icon={<CheckCircle2 size={18} className="text-red-500" />}>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <InfoField label="Fecha de Ingreso"   value={estudiante.fechaIngreso} />
              <InfoField label="Estado"             value={estudiante.estadoMatricula} />
              <InfoField label="Semestres Cursados" value={`${estudiante.semestresCursados} Semestres`} />
            </div>
          </Section>

          {/* Períodos */}
          <Section title="Períodos Cursados" icon={<CheckCircle2 size={18} className="text-red-500" />}>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
              {estudiante.periodosCursados.map((p) => {
                const s = periodoStyle(p);
                return (
                  <div key={p.periodo} className={`rounded-xl border border-l-4 ${s.bg} ${s.border} px-3 py-3 flex flex-col items-center gap-1.5`}>
                    <span className={`text-sm font-semibold ${s.text}`}>{p.periodo}</span>
                    {p.estado === 'Cancelado'
                      ? <XCircle      size={18} className={s.chip} />
                      : <CheckCircle2 size={18} className={s.chip} />
                    }
                    {p.promedio !== null && (
                      <span className={`text-xs font-medium ${s.text}`}>{p.promedio.toFixed(1)}</span>
                    )}
                  </div>
                );
              })}
            </div>
          </Section>
        </div>

        {/* Sidebar de acciones del Director */}
        <div className="w-64 shrink-0 space-y-4">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-3">
            <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
              <ShieldCheck size={16} className="text-red-500" /> Acciones
            </h3>

            {postulacion ? (
              <div className="space-y-2">
                <p className="text-xs text-gray-500">Estado de postulación</p>
                <div className="flex items-center gap-2">
                  {(() => {
                    const Icon = ESTADO_ICON[postulacion.estado];
                    return <Icon size={14} />;
                  })()}
                  <Badge color={ESTADO_COLOR[postulacion.estado]}>{postulacion.estado}</Badge>
                </div>
                <p className="text-xs text-gray-400 mt-1">{postulacion.categoria}</p>
              </div>
            ) : (
              <Link
                to={`/director/materias/${materiaId}/estudiante/${estudianteId}/postular`}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-white text-sm font-semibold transition-colors"
                style={{ backgroundColor: '#C0392B' }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLAnchorElement).style.backgroundColor = '#a93226'; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLAnchorElement).style.backgroundColor = '#C0392B'; }}
              >
                <UserPlus size={15} />
                Postular Estudiante
              </Link>
            )}
          </div>

          <Link to={`/director/materias/${materiaId}`}
            className="block w-full text-center px-4 py-2.5 rounded-xl text-sm font-medium text-gray-600 bg-white border border-gray-200 hover:bg-gray-50 transition-colors">
            Ver la materia
          </Link>
        </div>
      </div>
    </div>
  );
};

const Section = ({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) => (
  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
    <h3 className="flex items-center gap-2 text-base font-semibold text-gray-800 mb-5">{icon}{title}</h3>
    {children}
  </div>
);

const InfoField = ({ label, value, icon }: { label: string; value: string; icon?: React.ReactNode }) => (
  <div>
    <p className="text-xs text-gray-400 mb-0.5">{label}</p>
    <p className="text-sm font-medium text-gray-800 flex items-center gap-1.5">{icon}{value}</p>
  </div>
);

export default DirectorEstudianteDetallePage;
