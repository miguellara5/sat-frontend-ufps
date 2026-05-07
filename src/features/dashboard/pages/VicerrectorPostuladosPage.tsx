import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ClipboardList, Clock, CheckCircle2, XCircle,
  ChevronRight, CalendarCheck, Ban,
} from 'lucide-react';
import {
  postulacionService,
  type PostulacionBackend,
} from '../../materias/services/postulacionService';

// ── Helpers ───────────────────────────────────────────────────────────────────

const ESTADO_CFG: Record<string, { label: string; color: string; Icon: React.ElementType }> = {
  SIN_ATENDER:            { label: 'Pendiente revisión',  color: 'bg-gray-100   text-gray-600',    Icon: Clock          },
  EN_REVISION:            { label: 'En revisión',          color: 'bg-amber-100  text-amber-700',   Icon: Clock          },
  NOTIFICADO_PARA_CITA:   { label: 'Cita programada',      color: 'bg-green-100  text-green-700',   Icon: CheckCircle2   },
  ATENDIDO:               { label: 'Atendido',          color: 'bg-blue-100   text-blue-700',    Icon: CheckCircle2   },
  RECHAZADO:              { label: 'Rechazado',         color: 'bg-red-100    text-red-700',     Icon: XCircle        },
};

function formatDate(iso?: string): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('es-CO', { dateStyle: 'medium' });
}

const ROL_LABEL: Record<string, string> = {
  DOCENTE:   'Docente',
  DIRECTOR:  'Jefe de Plan',
  SISTEMA:   'Sistema',
};

// ── Componente ────────────────────────────────────────────────────────────────

export default function VicerrectorPostuladosPage() {
  const navigate = useNavigate();
  const [postulaciones, setPostulaciones] = useState<PostulacionBackend[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('');

  // Modal de acción
  const [selected, setSelected] = useState<PostulacionBackend | null>(null);
  const [modalType, setModalType] = useState<'aprobar' | 'rechazar' | null>(null);
  const [observacion, setObservacion] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    loadPostulaciones();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function loadPostulaciones() {
    setLoading(true);
    setError('');
    followupApiRaw()
      .then((data) => setPostulaciones(data))
      .catch(() => setError('No se pudieron cargar las postulaciones.'))
      .finally(() => setLoading(false));
  }

  async function followupApiRaw(): Promise<PostulacionBackend[]> {
    const { followupApi } = await import('../../../lib/axios');
    const r = await followupApi.get<PostulacionBackend[]>('/postulaciones');
    return r.data;
  }

  const lista = filtroEstado
    ? postulaciones.filter((p) => p.estado === filtroEstado)
    : postulaciones;

  function openModal(p: PostulacionBackend, type: 'aprobar' | 'rechazar') {
    setSelected(p);
    setModalType(type);
    setObservacion('');
    setActionError('');
  }

  function closeModal() {
    setSelected(null);
    setModalType(null);
    setObservacion('');
    setActionError('');
  }

  async function handleAction() {
    if (!selected || !modalType) return;
    setActionLoading(true);
    setActionError('');

    const nuevoEstado = modalType === 'aprobar' ? 'NOTIFICADO_PARA_CITA' : 'RECHAZADO';
    const result = await postulacionService.actualizarEstado(
      selected.id,
      nuevoEstado,
      observacion.trim() || undefined,
    );

    if (result) {
      setPostulaciones((prev) =>
        prev.map((p) => (p.id === selected.id ? { ...p, estado: nuevoEstado, observacion } : p)),
      );
      closeModal();
    } else {
      setActionError('No se pudo actualizar el estado. Intenta de nuevo.');
    }
    setActionLoading(false);
  }

  return (
    <div className="space-y-6">
      {/* Encabezado */}
      <div>
        <h1 className="font-bold text-3xl text-gray-800">Postulados</h1>
        <p className="text-gray-500 mt-1">
          Estudiantes postulados a seguimiento institucional
        </p>
      </div>

      {/* Filtro de estado */}
      <div className="flex gap-2 flex-wrap">
        {['', 'SIN_ATENDER', 'EN_REVISION', 'NOTIFICADO_PARA_CITA', 'ATENDIDO', 'RECHAZADO'].map(
          (est) => (
            <button
              key={est}
              onClick={() => setFiltroEstado(est)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                filtroEstado === est
                  ? 'bg-red-600 text-white border-red-600'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-red-300'
              }`}
            >
              {est === '' ? 'Todos' : (ESTADO_CFG[est]?.label ?? est)}
            </button>
          ),
        )}
        <button
          onClick={loadPostulaciones}
          className="ml-auto px-3 py-1.5 rounded-xl text-xs font-semibold border border-gray-200 text-gray-600 hover:bg-gray-50"
        >
          Actualizar
        </button>
      </div>

      {/* Tabla */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {loading && (
          <div className="flex justify-center py-16">
            <div className="w-10 h-10 rounded-full border-4 border-gray-200 border-t-red-600 animate-spin" />
          </div>
        )}

        {error && <p className="px-6 py-8 text-red-600 text-sm">{error}</p>}

        {!loading && !error && lista.length === 0 && (
          <div className="flex flex-col items-center gap-3 py-16 text-gray-400">
            <ClipboardList size={40} className="opacity-20" />
            <p className="text-sm">No hay postulaciones{filtroEstado ? ' con este estado' : ''}.</p>
          </div>
        )}

        {!loading && !error && lista.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Estudiante</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Motivo</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Postulador</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Fecha</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Estado</th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wide">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {lista.map((p) => {
                  const cfg = ESTADO_CFG[p.estado] ?? ESTADO_CFG.SIN_ATENDER;
                  const puedeActuar = p.estado === 'EN_REVISION';
                  return (
                    <tr key={p.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <p className="font-semibold text-gray-800">{p.nombreEstudiante}</p>
                        <p className="text-xs text-gray-400">{p.codigoEstudiante} · {p.programa}</p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-gray-700 text-xs max-w-[200px] line-clamp-2">{p.motivo}</p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-gray-700">{p.codigoRemitente}</p>
                        <p className="text-xs text-gray-400">{ROL_LABEL[p.rolRemitente] ?? p.rolRemitente}</p>
                      </td>
                      <td className="px-6 py-4 text-gray-500 text-xs whitespace-nowrap">
                        {formatDate(p.fechaCreacion)}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${cfg.color}`}>
                          <cfg.Icon size={11} />
                          {cfg.label}
                        </span>
                        {p.observacion && (
                          <p className="text-xs text-gray-400 mt-1 italic max-w-[160px] truncate">
                            "{p.observacion}"
                          </p>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          {puedeActuar && (
                            <>
                              <button
                                onClick={() => openModal(p, 'aprobar')}
                                className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-green-50 text-green-700 border border-green-200 hover:bg-green-100 transition-colors"
                              >
                                <CalendarCheck size={13} />
                                Agendar cita
                              </button>
                              <button
                                onClick={() => openModal(p, 'rechazar')}
                                className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 transition-colors"
                              >
                                <Ban size={13} />
                                Rechazar
                              </button>
                            </>
                          )}
                          <button
                            onClick={() => navigate(`/dashboard`)}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
                            title="Ver permanencia"
                          >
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

      {/* Modal */}
      {selected && modalType && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-4">
            <h3 className="font-bold text-lg text-gray-800">
              {modalType === 'aprobar' ? 'Agendar cita de seguimiento' : 'Rechazar postulación'}
            </h3>

            <div className="bg-gray-50 rounded-xl p-4 space-y-1">
              <p className="text-sm font-semibold text-gray-800">{selected.nombreEstudiante}</p>
              <p className="text-xs text-gray-500">{selected.codigoEstudiante} · {selected.programa}</p>
              <p className="text-xs text-gray-600 mt-2">{selected.motivo}</p>
            </div>

            {modalType === 'aprobar' && (
              <div className="bg-green-50 rounded-xl p-3 border border-green-100">
                <p className="text-xs text-green-700 font-medium">
                  La postulación pasará a estado "Cita agendada". El estudiante, el jefe de plan
                  y el profesional serán notificados.
                </p>
                <p className="text-xs text-green-600 mt-1 opacity-70">
                  (Próximamente: selección de profesional, fecha, hora y lugar)
                </p>
              </div>
            )}

            <div>
              <label className="text-xs font-medium text-gray-600 block mb-1">
                {modalType === 'aprobar' ? 'Observación (opcional)' : 'Motivo del rechazo *'}
              </label>
              <textarea
                value={observacion}
                onChange={(e) => setObservacion(e.target.value)}
                rows={3}
                required={modalType === 'rechazar'}
                placeholder={
                  modalType === 'aprobar'
                    ? 'Añade notas sobre la cita...'
                    : 'Explica el motivo del rechazo...'
                }
                className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-300 resize-none"
              />
            </div>

            {actionError && <p className="text-xs text-red-600">{actionError}</p>}

            <div className="flex gap-2 justify-end pt-2">
              <button
                onClick={closeModal}
                className="px-4 py-2 rounded-xl text-sm border border-gray-200 text-gray-600 hover:bg-gray-50"
              >
                Cancelar
              </button>
              <button
                onClick={handleAction}
                disabled={actionLoading || (modalType === 'rechazar' && !observacion.trim())}
                className={`px-5 py-2 rounded-xl text-sm text-white font-semibold disabled:opacity-50 transition-colors ${
                  modalType === 'aprobar'
                    ? 'bg-green-600 hover:bg-green-700'
                    : 'bg-red-600 hover:bg-red-700'
                }`}
              >
                {actionLoading
                  ? 'Procesando...'
                  : modalType === 'aprobar'
                  ? 'Confirmar cita'
                  : 'Rechazar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
