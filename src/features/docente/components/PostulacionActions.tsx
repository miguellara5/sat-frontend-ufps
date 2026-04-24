import { useNavigate } from 'react-router-dom';
import { UserPlus, ChevronRight, Clock, CheckCircle2, XCircle } from 'lucide-react';
import { usePostulacionEstudiante } from '../../../store/postulacionesStore';
import type { EstadoPostulacion } from '../types';

const ESTADO_CONFIG: Record<EstadoPostulacion, { label: string; color: string; Icon: React.ElementType }> = {
  PENDIENTE: { label: 'Pendiente de aprobación', color: 'text-amber-600 bg-amber-50 border-amber-200', Icon: Clock },
  APROBADA:  { label: 'Postulación aprobada',    color: 'text-green-700 bg-green-50 border-green-200', Icon: CheckCircle2 },
  RECHAZADA: { label: 'Postulación rechazada',   color: 'text-red-700  bg-red-50  border-red-200',    Icon: XCircle },
};

interface PostulacionActionsProps {
  materiaKey: string;
  estudianteId: string;
  mode: 'detalle' | 'postular';
}

export const PostulacionActions = ({ materiaKey, estudianteId, mode }: PostulacionActionsProps) => {
  const navigate    = useNavigate();
  const baseUrl     = `/docente/materias/${materiaKey}/estudiante/${estudianteId}`;
  const postulacion = usePostulacionEstudiante(estudianteId, materiaKey);
  const estadoCfg   = postulacion ? ESTADO_CONFIG[postulacion.estado] : null;
  const yaPostulado = !!postulacion;

  return (
    <aside className="w-72 shrink-0">
      <div className="bg-red-50 rounded-2xl border border-red-100 p-5 sticky top-6 space-y-4">
        <h3 className="text-sm font-semibold text-gray-800">Acciones de Gestión</h3>

        {/* Estado actual de postulación */}
        {estadoCfg && postulacion && (
          <div className={`rounded-xl border px-3 py-3 flex items-start gap-2 ${estadoCfg.color}`}>
            <estadoCfg.Icon size={15} className="mt-0.5 shrink-0" />
            <div>
              <p className="text-xs font-semibold leading-tight">{estadoCfg.label}</p>
              <p className="text-xs mt-0.5 opacity-80">{postulacion.categoria}</p>
              {postulacion.observacion && (
                <p className="text-xs mt-1 italic opacity-70">"{postulacion.observacion}"</p>
              )}
            </div>
          </div>
        )}

        {mode === 'detalle' ? (
          <>
            <button
              type="button"
              disabled={yaPostulado}
              onClick={() => !yaPostulado && navigate(`${baseUrl}/postular`)}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-white text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ backgroundColor: '#C0392B' }}
            >
              <UserPlus size={16} />
              {yaPostulado ? 'Ya postulado' : 'Postular al SAT'}
            </button>
            <SideLink label="Volver al listado" onClick={() => navigate(`/docente/materias/${materiaKey}`)} />
          </>
        ) : (
          <>
            <SideLink label="Datos del Estudiante" onClick={() => navigate(baseUrl)} />
            <SideLink label="Volver al listado"    onClick={() => navigate(`/docente/materias/${materiaKey}`)} />
          </>
        )}
      </div>
    </aside>
  );
};

const SideLink = ({ label, onClick }: { label: string; onClick: () => void }) => (
  <button
    type="button"
    onClick={onClick}
    className="w-full flex items-center justify-between py-2.5 px-1 border-b border-red-100 last:border-0 text-sm text-gray-700 hover:text-red-600 transition-colors group"
  >
    <span>{label}</span>
    <ChevronRight size={15} className="text-gray-400 group-hover:text-red-500 transition-colors" />
  </button>
);
