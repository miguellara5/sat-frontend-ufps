import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link, Navigate } from 'react-router-dom';
import {
  ChevronLeft, Clock, CheckCircle2, XCircle,
  User, BookOpen, GraduationCap, Tag, FileText,
  ThumbsUp, ThumbsDown,
} from 'lucide-react';
import { usePostulacionesStore } from '../../../store/postulacionesStore';
import { postulacionService } from '../../materias/services/postulacionService';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { Alert } from '../../../components/ui/Alert';
import type { EstadoPostulacion, Postulacion } from '../../materias/types';
import type { BadgeColor } from '../../../components/ui/Badge';

const ESTADO_CFG: Record<EstadoPostulacion, { color: BadgeColor; label: string; Icon: React.ElementType }> = {
  PENDIENTE: { color: 'amber', label: 'Pendiente de aprobación', Icon: Clock },
  APROBADA:  { color: 'green', label: 'Aprobada',                Icon: CheckCircle2 },
  RECHAZADA: { color: 'red',   label: 'Rechazada',               Icon: XCircle },
};

function dateStr(ts: number) {
  return new Date(ts).toLocaleString('es-CO', {
    day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

export const PostulacionDetallePage = () => {
  const { id }       = useParams<{ id: string }>();
  const navigate     = useNavigate();
  const aprobarLocal = usePostulacionesStore((s) => s.aprobar);
  const rechazarLocal = usePostulacionesStore((s) => s.rechazar);
  const localPost    = usePostulacionesStore((s) => s.postulaciones.find((p) => p.id === id));

  const [postulacion, setPostulacion] = useState<Postulacion | undefined>(localPost);
  const [loading,      setLoading]      = useState(!localPost); // esperar API si no está en store
  const [modo,         setModo]         = useState<'idle' | 'rechazando'>('idle');
  const [observacion,  setObservacion]  = useState('');
  const [submitting,   setSubmitting]   = useState(false);
  const [resultado,    setResultado]    = useState<'aprobada' | 'rechazada' | null>(null);

  // Cargar desde API cuando no está en el store local (postulaciones de docentes)
  useEffect(() => {
    if (!id || localPost) return;
    postulacionService.listar().then((lista) => {
      const found = lista.find((p) => p.id === id);
      if (found) setPostulacion(found);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [id, localPost]);

  if (!id) return <Navigate to="/director/postulaciones" replace />;
  if (loading) return (
    <div className="flex items-center justify-center py-24 text-gray-400 text-sm">
      Cargando postulación...
    </div>
  );
  if (!postulacion) return <Navigate to="/director/postulaciones" replace />;

  const cfg = ESTADO_CFG[postulacion.estado];

  const handleAprobar = async () => {
    setSubmitting(true);
    // Director mueve a EN_REVISION: indica que revisó y eleva al vicerrector
    await postulacionService.actualizarEstado(postulacion.id, 'EN_REVISION', observacion.trim() || undefined);
    // Store local para notificaciones inmediatas
    aprobarLocal(postulacion.id);
    setResultado('aprobada');
    setSubmitting(false);
  };

  const handleRechazar = async () => {
    setSubmitting(true);
    await postulacionService.actualizarEstado(postulacion.id, 'RECHAZADO', observacion.trim() || undefined);
    rechazarLocal(postulacion.id, observacion.trim() || undefined);
    setResultado('rechazada');
    setSubmitting(false);
    setModo('idle');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Link to="/director/postulaciones" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors">
        <ChevronLeft size={16} /> Volver a postulaciones
      </Link>

      {/* Resultado */}
      {resultado === 'aprobada' && (
        <Alert variant="success" title="Enviada a vicerrectoría" message="La postulación fue elevada para revisión por vicerrectoría." className="mb-2" />
      )}
      {resultado === 'rechazada' && (
        <Alert variant="error" title="Postulación rechazada" message="La notificación fue enviada al docente." className="mb-2" />
      )}

      {/* Estado header */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
            postulacion.estado === 'PENDIENTE' ? 'bg-amber-50' : postulacion.estado === 'APROBADA' ? 'bg-green-50' : 'bg-red-50'
          }`}>
            <cfg.Icon size={22} className={
              postulacion.estado === 'PENDIENTE' ? 'text-amber-500' : postulacion.estado === 'APROBADA' ? 'text-green-600' : 'text-red-500'
            } />
          </div>
          <div>
            <Badge color={cfg.color}>{cfg.label}</Badge>
            <p className="text-xs text-gray-400 mt-0.5">
              Postulado el {dateStr(postulacion.fechaPostulacion)}
            </p>
          </div>
        </div>

        {/* Datos */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <InfoRow icon={<User size={15} />}        label="Estudiante"
            value={`${postulacion.estudianteApellidos}, ${postulacion.estudianteNombres}`} />
          <InfoRow icon={<User size={15} />}        label="Código"       value={postulacion.estudianteCodigo} />
          <InfoRow icon={<BookOpen size={15} />}    label="Materia"      value={`${postulacion.materiaNombre} · Grupo ${postulacion.materiaGrupo}`} />
          <InfoRow icon={<GraduationCap size={15} />} label="Docente"    value={postulacion.docenteNombre} />
          <InfoRow icon={<Tag size={15} />}         label="Categoría"    value={postulacion.categoria} />
          <InfoRow icon={<GraduationCap size={15} />} label="Carrera"    value={postulacion.carrera} />
        </div>

        {/* Justificación */}
        <div className="mt-5">
          <div className="flex items-center gap-2 mb-2">
            <FileText size={15} className="text-gray-400" />
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Justificación del docente</p>
          </div>
          <p className="text-sm text-gray-700 bg-gray-50 rounded-xl p-4 leading-relaxed">
            {postulacion.justificacion}
          </p>
        </div>

        {/* Observación previa */}
        {postulacion.observacion && (
          <div className="mt-4">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Observación</p>
            <p className="text-sm italic text-gray-600">{postulacion.observacion}</p>
          </div>
        )}

        {/* Resolución */}
        {postulacion.fechaResolucion && (
          <p className="text-xs text-gray-400 mt-4">
            Resuelto el {dateStr(postulacion.fechaResolucion)}
          </p>
        )}
      </div>

      {/* Acciones (solo si PENDIENTE y sin resultado aún) */}
      {postulacion.estado === 'PENDIENTE' && !resultado && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
          <h2 className="text-base font-semibold text-gray-800">Tomar decisión</h2>

          {modo === 'idle' && (
            <div className="flex gap-3">
              <Button variant="danger" leftIcon={<ThumbsUp size={16} />} isLoading={submitting} onClick={handleAprobar}>
                Enviar a vicerrectoría
              </Button>
              <Button variant="outline" leftIcon={<ThumbsDown size={16} />} onClick={() => setModo('rechazando')}>
                Rechazar
              </Button>
            </div>
          )}

          {modo === 'rechazando' && (
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Motivo del rechazo <span className="text-gray-400 font-normal">(opcional)</span>
                </label>
                <textarea
                  rows={4}
                  value={observacion}
                  onChange={(e) => setObservacion(e.target.value)}
                  placeholder="Explique brevemente el motivo del rechazo..."
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-700 placeholder-gray-400 resize-none focus:outline-none focus:border-red-400 transition-colors"
                />
              </div>
              <div className="flex gap-3">
                <Button variant="outline" leftIcon={<XCircle size={16} />} isLoading={submitting} onClick={handleRechazar}
                  className="border-red-300 text-red-600 hover:bg-red-50">
                  Confirmar rechazo
                </Button>
                <Button variant="ghost" onClick={() => { setModo('idle'); setObservacion(''); }}>
                  Cancelar
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Botón volver cuando ya hubo acción */}
      {resultado && (
        <Button variant="outline" onClick={() => navigate('/director/postulaciones')}>
          Volver a postulaciones
        </Button>
      )}
    </div>
  );
};

const InfoRow = ({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) => (
  <div>
    <div className="flex items-center gap-1.5 mb-0.5">
      <span className="text-gray-400">{icon}</span>
      <p className="text-xs text-gray-400">{label}</p>
    </div>
    <p className="text-sm font-medium text-gray-800 pl-5">{value}</p>
  </div>
);

export default PostulacionDetallePage;
