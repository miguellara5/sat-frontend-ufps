import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ClipboardList, Clock, CheckCircle2, XCircle,
  ChevronRight, Stethoscope, BookOpen, X,
} from 'lucide-react';
import {
  postulacionService,
  type PostulacionBackend,
} from '../../materias/services/postulacionService';
import { followupApi } from '../../../lib/axios';

// ── Helpers ───────────────────────────────────────────────────────────────────

const ESTADO_CFG: Record<string, { label: string; color: string; Icon: React.ElementType }> = {
  SIN_ATENDER:          { label: 'Pendiente revisión',  color: 'bg-gray-100   text-gray-600',  Icon: Clock        },
  EN_REVISION:          { label: 'En revisión',          color: 'bg-amber-100  text-amber-700', Icon: Clock        },
  NOTIFICADO_PARA_CITA: { label: 'Cita programada',      color: 'bg-green-100  text-green-700', Icon: CheckCircle2 },
  ATENDIDO:             { label: 'Atendido',              color: 'bg-blue-100   text-blue-700',  Icon: CheckCircle2 },
  RECHAZADO:            { label: 'No procede',            color: 'bg-red-100    text-red-700',   Icon: XCircle      },
};

function formatDate(iso?: string) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('es-CO', { dateStyle: 'medium' });
}

// ── Modal: marcar como atendido ───────────────────────────────────────────────

interface AtenderModalProps {
  postulacion: PostulacionBackend;
  onConfirm: (obs: string) => void;
  onClose: () => void;
  loading: boolean;
  error: string;
}

function AtenderModal({ postulacion, onConfirm, onClose, loading, error }: AtenderModalProps) {
  const [obs, setObs] = useState('');

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-lg text-gray-800">Registrar atención</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={18} /></button>
        </div>

        <div className="bg-teal-50 rounded-xl p-4 space-y-1 border border-teal-100">
          <p className="text-sm font-semibold text-gray-800">{postulacion.nombreEstudiante}</p>
          <p className="text-xs text-gray-500">{postulacion.codigoEstudiante} · {postulacion.programa}</p>
          <p className="text-xs text-gray-600 mt-2 italic">"{postulacion.motivo}"</p>
        </div>

        <div className="bg-teal-50 rounded-xl p-3 border border-teal-100">
          <p className="text-xs text-teal-700 font-medium">
            Al confirmar, la postulación pasará a estado <strong>Atendido</strong>.
            Se registrará una entrada en la bitácora del estudiante.
          </p>
        </div>

        <div>
          <label className="text-xs font-semibold text-gray-600 block mb-1.5 uppercase tracking-wide">
            Resumen de la atención <span className="text-red-500">*</span>
          </label>
          <textarea
            value={obs}
            onChange={(e) => setObs(e.target.value)}
            rows={4}
            required
            placeholder="Describe brevemente lo tratado en la cita, plan de seguimiento y observaciones relevantes..."
            className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-300 resize-none"
          />
        </div>

        {error && <p className="text-xs text-red-600">{error}</p>}

        <div className="flex gap-2 justify-end pt-1">
          <button onClick={onClose}
            className="px-4 py-2 rounded-xl text-sm border border-gray-200 text-gray-600 hover:bg-gray-50">
            Cancelar
          </button>
          <button
            onClick={() => onConfirm(obs)}
            disabled={loading || !obs.trim()}
            className="px-5 py-2 rounded-xl text-sm text-white font-semibold disabled:opacity-50 bg-teal-600 hover:bg-teal-700 transition-colors">
            {loading ? 'Guardando...' : 'Confirmar atención'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Página ────────────────────────────────────────────────────────────────────

export default function PsicologoCasosPage() {
  const navigate = useNavigate();
  const [postulaciones, setPostulaciones] = useState<PostulacionBackend[]>([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState('');
  const [filtro,   setFiltro]   = useState<'NOTIFICADO_PARA_CITA' | 'ATENDIDO' | ''>('NOTIFICADO_PARA_CITA');
  const [selected, setSelected] = useState<PostulacionBackend | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError,   setActionError]   = useState('');

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    (async () => {
      const { followupApi: api } = await import('../../../lib/axios');
      const r = await api.get<PostulacionBackend[]>('/postulaciones');
      // Psicólogo solo ve citas programadas y ya atendidas
      return r.data.filter(p =>
        p.estado === 'NOTIFICADO_PARA_CITA' || p.estado === 'ATENDIDO');
    })()
      .then(setPostulaciones)
      .catch(() => setError('No se pudieron cargar los casos.'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleAtender = async (obs: string) => {
    if (!selected) return;
    setActionLoading(true);
    setActionError('');
    try {
      // 1. Avanzar postulación a ATENDIDO
      await postulacionService.actualizarEstado(selected.id, 'ATENDIDO', obs);

      // 2. Registrar entrada en bitácora del estudiante
      await followupApi.post('/binnacle', {
        student: selected.codigoEstudiante,
        text: `[Atención psicológica] ${obs}`,
        role: 'psicologo',
      });

      setPostulaciones(prev => prev.map(p =>
        p.id === selected.id ? { ...p, estado: 'ATENDIDO', observacion: obs } : p));
      setSelected(null);
    } catch {
      setActionError('Error al guardar. Intenta de nuevo.');
    } finally {
      setActionLoading(false);
    }
  };

  const lista = filtro ? postulaciones.filter(p => p.estado === filtro) : postulaciones;

  const countCitas    = postulaciones.filter(p => p.estado === 'NOTIFICADO_PARA_CITA').length;
  const countAtendidos = postulaciones.filter(p => p.estado === 'ATENDIDO').length;

  return (
    <div className="space-y-6">
      {selected && (
        <AtenderModal
          postulacion={selected}
          onConfirm={handleAtender}
          onClose={() => { setSelected(null); setActionError(''); }}
          loading={actionLoading}
          error={actionError}
        />
      )}

      {/* Cabecera */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          <Stethoscope size={24} className="text-teal-600" />
          Mis casos de seguimiento
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Estudiantes derivados para atención psicológica
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Citas pendientes</p>
          <p className="text-3xl font-extrabold text-green-600">{countCitas}</p>
        </div>
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Ya atendidos</p>
          <p className="text-3xl font-extrabold text-blue-600">{countAtendidos}</p>
        </div>
      </div>

      {/* Filtros */}
      <div className="flex gap-2 flex-wrap">
        {[
          { val: 'NOTIFICADO_PARA_CITA' as const, label: 'Citas pendientes' },
          { val: 'ATENDIDO' as const,             label: 'Atendidos'        },
          { val: '' as const,                      label: 'Todos'            },
        ].map(({ val, label }) => (
          <button key={label} onClick={() => setFiltro(val)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors border ${
              filtro === val
                ? 'border-teal-600 bg-teal-600 text-white'
                : 'border-gray-200 text-gray-600 hover:border-teal-400 hover:text-teal-600'
            }`}>
            {label}
          </button>
        ))}
      </div>

      {/* Tabla */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {loading && (
          <div className="flex justify-center py-16">
            <div className="w-10 h-10 rounded-full border-4 border-gray-200 border-t-teal-600 animate-spin" />
          </div>
        )}

        {!loading && error && (
          <div className="px-6 py-10 text-center">
            <p className="text-red-600 text-sm">{error}</p>
            <button onClick={load} className="mt-2 text-xs text-gray-500 underline">Reintentar</button>
          </div>
        )}

        {!loading && !error && lista.length === 0 && (
          <div className="flex flex-col items-center gap-3 py-16 text-gray-400">
            <ClipboardList size={40} className="opacity-20" />
            <p className="text-sm">
              {filtro === 'NOTIFICADO_PARA_CITA'
                ? 'No hay citas pendientes.'
                : 'No hay casos para este filtro.'}
            </p>
          </div>
        )}

        {!loading && !error && lista.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Estudiante</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Programa</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Motivo</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Derivado por</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Estado</th>
                  <th className="text-right px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {lista.map((p, idx) => {
                  const cfg = ESTADO_CFG[p.estado] ?? ESTADO_CFG.SIN_ATENDER;
                  const pendiente = p.estado === 'NOTIFICADO_PARA_CITA';
                  return (
                    <tr key={p.id}
                      className={`${idx % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'} hover:bg-teal-50/30 transition-colors border-b border-gray-50 last:border-0`}>
                      <td className="px-5 py-3.5">
                        <p className="text-sm font-semibold text-gray-800">{p.nombreEstudiante}</p>
                        <p className="text-xs text-gray-400">{p.codigoEstudiante}</p>
                      </td>
                      <td className="px-5 py-3.5 text-sm text-gray-600">{p.programa}</td>
                      <td className="px-5 py-3.5 text-sm text-gray-600 max-w-xs">
                        <p className="truncate" title={p.motivo}>{p.motivo}</p>
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="text-xs text-gray-600">{p.codigoRemitente}</p>
                        <p className="text-xs text-gray-400">{p.rolRemitente === 'DOCENTE' ? 'Docente' : 'Director de plan'}</p>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full ${cfg.color}`}>
                          <cfg.Icon size={12} />
                          {cfg.label}
                        </span>
                        {p.observacion && (
                          <p className="text-xs text-gray-400 mt-1 truncate max-w-[180px]" title={p.observacion}>
                            {p.observacion}
                          </p>
                        )}
                        {p.fechaActualizacion && (
                          <p className="text-xs text-gray-300 mt-0.5">{formatDate(p.fechaActualizacion)}</p>
                        )}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1">
                          {pendiente && (
                            <button
                              onClick={() => { setSelected(p); setActionError(''); }}
                              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-teal-50 text-teal-700 border border-teal-200 hover:bg-teal-100 transition-colors">
                              <CheckCircle2 size={13} />
                              Registrar atención
                            </button>
                          )}
                          <button
                            onClick={() => navigate(`/psicologo/bitacora/${p.codigoEstudiante}`)}
                            title="Ver bitácora"
                            className="p-1.5 rounded-lg text-gray-400 hover:text-teal-600 hover:bg-teal-50 transition-colors">
                            <BookOpen size={16} />
                          </button>
                          <button
                            onClick={() => navigate(`/postulados/${p.id}`)}
                            title="Ver detalle"
                            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors">
                            <ChevronRight size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
