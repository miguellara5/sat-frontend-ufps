import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ClipboardList, Clock, CheckCircle2, XCircle,
  CalendarCheck, Ban, RefreshCw, AlertCircle, UserCircle,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { followupApi } from '../../../lib/axios';
import { API_ENDPOINTS } from '../../../config/apiEndpoints';
import { useAuthStore } from '../../../store/authStore';
import { estudiantePerfilPath, postulacionesListPath } from '../../shared/utils/rolePaths';
import { Pagination } from '../../../components/ui/Pagination';
import {
  getAuthenticatedActor,
  type PostulacionBackend,
} from '../../materias/services/postulacionService';
import { Spinner } from '../../../components/ui/Spinner';

const PAGE_SIZE = 10;

// ── Config estados ────────────────────────────────────────────────────────────

const ESTADO_CFG: Record<string, { label: string; color: string; Icon: React.ElementType }> = {
  SIN_ATENDER:          { label: 'Pendiente revisión',     color: 'bg-amber-100 text-amber-700', Icon: Clock         },
  EN_REVISION:          { label: 'En revisión institucional', color: 'bg-blue-100 text-blue-700',   Icon: CalendarCheck },
  NOTIFICADO_PARA_CITA: { label: 'Cita agendada',          color: 'bg-green-100 text-green-700', Icon: CalendarCheck },
  ATENDIDO:             { label: 'Atendido',               color: 'bg-teal-100 text-teal-700',   Icon: CheckCircle2  },
  RECHAZADO:            { label: 'Rechazado',              color: 'bg-red-100 text-red-700',     Icon: XCircle       },
};

const ROL_LABEL: Record<string, string> = {
  DOCENTE:      'Docente',
  JEFE_DE_PLAN: 'Jefe de Plan',
  SISTEMA:      'Sistema',
};

type ModalType = 'aprobar' | 'rechazar';

function formatDate(iso?: string): string {
  if (!iso) return '-';
  return new Date(iso).toLocaleDateString('es-CO', { dateStyle: 'medium' });
}

// ── StatCard ──────────────────────────────────────────────────────────────────

function StatCard({ label, value, color, bg, border }: {
  label: string; value: number; color: string; bg: string; border: string;
}) {
  return (
    <div className={`${bg} border ${border} rounded-2xl p-5`}>
      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide leading-tight">{label}</p>
      <p className={`text-3xl font-extrabold mt-1 ${color}`}>{value}</p>
    </div>
  );
}

export const PostulacionesListPage = () => {
  const rol = useAuthStore((s) => s.user?.rol ?? 'JEFE_DE_PLAN');
  const [postulaciones, setPostulaciones] = useState<PostulacionBackend[]>([]);
  const [loading,       setLoading]       = useState(true);
  const [error,         setError]         = useState('');
  const [filtroEstado,  setFiltroEstado]  = useState('');
  const [filtroOrigen,  setFiltroOrigen]  = useState<'' | 'SISTEMA_AC012' | 'MANUAL'>('');

  // Modal
  const [selected,      setSelected]      = useState<PostulacionBackend | null>(null);
  const [modalType,     setModalType]     = useState<ModalType | null>(null);
  const [observacion,   setObservacion]   = useState('');
  const [obsError,      setObsError]      = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [prevFiltroKey, setPrevFiltroKey] = useState('');

  useEffect(() => { loadPostulaciones(); }, []);

  async function loadPostulaciones() {
    setLoading(true);
    setError('');
    try {
      const r = await followupApi.get<PostulacionBackend[]>(API_ENDPOINTS.followup.postulaciones);
      setPostulaciones(r.data);
    } catch {
      setError('No se pudieron cargar las postulaciones. Verifica la conexión con el servidor.');
    } finally {
      setLoading(false);
    }
  }

  // Conteos
  const pendientes = postulaciones.filter((p) => p.status === 'SIN_ATENDER').length;
  const enRevision = postulaciones.filter((p) => p.status === 'EN_REVISION').length;
  const rechazados = postulaciones.filter((p) => p.status === 'RECHAZADO').length;

  const esAutomaticaAc012 = (p: PostulacionBackend) =>
    p.origin === 'SISTEMA_AC012' || (p.applicantRole === 'SISTEMA' && p.applicantCode === 'SISTEMA_AC012');

  const lista = useMemo(() => (
    postulaciones.filter((p) => {
      if (filtroEstado && p.status !== filtroEstado) return false;
      if (filtroOrigen === 'SISTEMA_AC012' && !esAutomaticaAc012(p)) return false;
      if (filtroOrigen === 'MANUAL' && esAutomaticaAc012(p)) return false;
      return true;
    })
  ), [postulaciones, filtroEstado, filtroOrigen]);

  const filtroKey = `${filtroEstado}|${filtroOrigen}`;
  if (filtroKey !== prevFiltroKey) {
    setPrevFiltroKey(filtroKey);
    if (page !== 1) setPage(1);
  }

  const totalPages = Math.max(1, Math.ceil(lista.length / PAGE_SIZE));
  const paginaSegura = Math.min(page, totalPages);
  const paginado = lista.slice((paginaSegura - 1) * PAGE_SIZE, paginaSegura * PAGE_SIZE);

  function openModal(p: PostulacionBackend, type: ModalType) {
    setSelected(p);
    setModalType(type);
    setObservacion('');
    setObsError('');
  }

  function closeModal() {
    setSelected(null);
    setModalType(null);
    setObservacion('');
    setObsError('');
  }

  async function handleAction() {
    if (!selected || !modalType) return;

    if (modalType === 'rechazar' && !observacion.trim()) {
      setObsError('El motivo del rechazo es obligatorio.');
      return;
    }

    const estadoDestino: Record<ModalType, string> = {
      aprobar:  'EN_REVISION',
      rechazar: 'RECHAZADO',
    };

    setActionLoading(true);
    try {
      const actor = getAuthenticatedActor();
      await followupApi.put(
        API_ENDPOINTS.followup.postulacionEstado(selected.id),
        {
          estado: estadoDestino[modalType],
          observacion: observacion.trim() || null,
          actorRole: actor.actorRole ?? 'JEFE_DE_PLAN',
          actorCode: actor.actorCode ?? null,
        },
      );
      // Backend retorna 204 sin cuerpo - actualizamos la fila localmente
      setPostulaciones((prev) => prev.map((p) =>
        p.id === selected.id
          ? { ...p, status: estadoDestino[modalType], notes: observacion.trim() || p.notes }
          : p
      ));
      // Registrar automáticamente en bitácora
      const textoBitacora: Record<ModalType, string> = {
        aprobar:  `Postulación aprobada y enviada a revisión por el Jefe de Plan${observacion.trim() ? '. Observación: ' + observacion.trim() : ''}.`,
        rechazar: `Postulación rechazada. Motivo: ${observacion.trim()}`,
      };
      await followupApi.post(API_ENDPOINTS.followup.binnacle, {
        student: selected.studentCode,
        text: textoBitacora[modalType],
        role: 'COORDINADOR',
      }).catch(() => { /* silencioso */ });
      const mensajes: Record<ModalType, string> = {
        aprobar:  'Postulación aprobada. Se ha notificado a Vicerrectoría.',
        rechazar: 'Postulación rechazada. Se notificó al docente y al estudiante.',
      };
      toast.success(mensajes[modalType]);
      closeModal();
    } catch (err: unknown) {
      const apiMsg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(apiMsg ?? 'No se pudo actualizar el estado. Intenta de nuevo.');
    } finally {
      setActionLoading(false);
    }
  }

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="space-y-6">

      {/* Encabezado */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-bold text-3xl text-gray-800">Postulados</h1>
          <p className="text-gray-500 mt-1">Estudiantes postulados a seguimiento institucional</p>
        </div>
        <button
          onClick={loadPostulaciones}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-50 transition-colors"
        >
          <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
          Actualizar
        </button>
      </div>

      {/* Tarjetas de resumen */}
      <div className="grid grid-cols-3 gap-4">
        <StatCard label="Pendientes de revisión"   value={pendientes} color="text-amber-600" bg="bg-amber-50" border="border-amber-200" />
        <StatCard label="Enviados a Vicerrectoría" value={enRevision} color="text-blue-600"  bg="bg-blue-50"  border="border-blue-200"  />
        <StatCard label="Rechazados"               value={rechazados} color="text-red-600"   bg="bg-red-50"   border="border-red-200"   />
      </div>

      {/* Filtros */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex gap-2 flex-wrap">
          {[
            { key: '',                     label: 'Todos' },
            { key: 'SIN_ATENDER',          label: 'Pendiente revisión' },
            { key: 'EN_REVISION',          label: 'En Vicerrectoría' },
            { key: 'NOTIFICADO_PARA_CITA', label: 'Cita agendada' },
            { key: 'ATENDIDO',             label: 'Atendido' },
            { key: 'RECHAZADO',            label: 'Rechazado' },
          ].map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setFiltroEstado(key)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                filtroEstado === key
                  ? 'bg-red-600 text-white border-red-600'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-red-300'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <label className="flex items-center gap-2 text-xs font-semibold text-gray-500">
          <span>Origen</span>
          <select
            aria-label="Filtrar por origen"
            value={filtroOrigen}
            onChange={(e) => setFiltroOrigen(e.target.value as '' | 'SISTEMA_AC012' | 'MANUAL')}
            className="px-3 py-1.5 rounded-xl text-xs font-semibold border border-gray-200 bg-white text-gray-700 focus:outline-none focus:border-red-300"
          >
            <option value="">Todos los orígenes</option>
            <option value="SISTEMA_AC012">Automática · AC012</option>
            <option value="MANUAL">Manual</option>
          </select>
        </label>
      </div>

      {/* Tabla */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">

        {loading && (
          <div className="flex justify-center py-16">
            <Spinner size={40} />
          </div>
        )}

        {!loading && error && (
          <div className="flex flex-col items-center gap-3 py-16 text-red-500">
            <AlertCircle size={40} className="opacity-60" />
            <p className="text-sm font-medium text-center px-8">{error}</p>
            <button onClick={loadPostulaciones} className="mt-1 text-xs underline hover:text-red-700">
              Reintentar
            </button>
          </div>
        )}

        {!loading && !error && lista.length === 0 && (
          <div className="flex flex-col items-center gap-3 py-16 text-gray-400">
            <ClipboardList size={40} className="opacity-20" />
            <p className="text-sm">
              {filtroEstado
                ? `No hay postulaciones con estado "${ESTADO_CFG[filtroEstado]?.label ?? 'seleccionado'}".`
                : 'No hay postulaciones registradas.'}
            </p>
          </div>
        )}

        {!loading && !error && lista.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/50">
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Estudiante</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Motivo</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Remitente</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Fecha</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Estado</th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wide">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {paginado.map((p) => {
                  const cfg = ESTADO_CFG[p.status] ?? ESTADO_CFG.SIN_ATENDER;
                  return (
                    <tr key={p.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <p className="font-semibold text-gray-800">{p.studentName}</p>
                          {esAutomaticaAc012(p) && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-gray-900 text-white">
                              Automática · AC012
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-400">{p.studentCode} · {p.programCode}</p>
                      </td>
                      <td className="px-6 py-4 max-w-[200px]">
                        <p className="text-gray-700 text-xs line-clamp-2">{p.reason}</p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-gray-700 text-sm">{p.applicantCode}</p>
                        <p className="text-xs text-gray-400">{ROL_LABEL[p.applicantRole] ?? p.applicantRole}</p>
                      </td>
                      <td className="px-6 py-4 text-gray-500 text-xs whitespace-nowrap">
                        {formatDate(p.createdAt)}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${cfg.color}`}>
                          <cfg.Icon size={11} />
                          {cfg.label}
                        </span>
                        {p.notes && (
                          <p className="text-xs text-gray-400 mt-1 italic max-w-[160px] truncate">
                            "{p.notes}"
                          </p>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          {/* Ver Perfil - siempre visible */}
                          <Link
                            to={estudiantePerfilPath(rol, p.studentCode)}
                            state={{ codigo: p.studentCode, nombres: p.studentName, from: postulacionesListPath(rol), codPrograma: p.programCode }}
                            className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-gray-50 text-gray-700 border border-gray-200 hover:bg-gray-100 transition-colors"
                          >
                            <UserCircle size={13} />
                            Ver perfil
                          </Link>
                          {p.status === 'SIN_ATENDER' && (
                            <>
                              <button
                                onClick={() => openModal(p, 'aprobar')}
                                className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 transition-colors"
                              >
                                <CheckCircle2 size={13} />
                                Aprobar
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
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {!loading && !error && lista.length > 0 && (
          <Pagination
            page={paginaSegura}
            totalItems={lista.length}
            pageSize={PAGE_SIZE}
            onPageChange={setPage}
          />
        )}
      </div>

      {/* Modal de acción */}
      {selected && modalType && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-4">
            <h3 className="font-bold text-lg text-gray-800">
              {modalType === 'aprobar'  && 'Aprobar y elevar a Vicerrectoría'}
              {modalType === 'rechazar' && 'Rechazar postulación'}
            </h3>

            <div className="bg-gray-50 rounded-xl p-4 space-y-1">
              <p className="text-sm font-semibold text-gray-800">{selected.studentName}</p>
              <p className="text-xs text-gray-500">{selected.studentCode} · {selected.programCode}</p>
              <p className="text-xs text-gray-600 mt-2">{selected.reason}</p>
            </div>

            {modalType === 'aprobar' && (
              <div className="bg-blue-50 rounded-xl p-3 border border-blue-100">
                <p className="text-xs text-blue-700">
                  La postulación pasará a <strong>En revisión</strong> y será enviada al
                  Vicerrector Académico para su aprobación final.
                </p>
              </div>
            )}

            <div>
              <label className="text-xs font-medium text-gray-600 block mb-1">
                {modalType === 'rechazar' ? 'Motivo del rechazo *' : 'Observación (opcional)'}
              </label>
              <textarea
                value={observacion}
                onChange={(e) => { setObservacion(e.target.value); setObsError(''); }}
                rows={3}
                placeholder={
                  modalType === 'rechazar'
                    ? 'Explica el motivo del rechazo...'
                    : 'Añade observaciones adicionales...'
                }
                className={`w-full rounded-xl border px-3 py-2 text-sm focus:outline-none focus:ring-2 resize-none transition-colors ${
                  obsError ? 'border-red-400 focus:ring-red-300' : 'border-gray-200 focus:ring-red-300'
                }`}
              />
              {obsError && <p className="text-xs text-red-600 mt-1">{obsError}</p>}
            </div>

            <div className="flex gap-2 justify-end pt-2">
              <button
                onClick={closeModal}
                disabled={actionLoading}
                className="px-4 py-2 rounded-xl text-sm border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-50 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleAction}
                disabled={actionLoading}
                className={`px-5 py-2 rounded-xl text-sm font-semibold text-white disabled:opacity-50 transition-colors ${
                  modalType === 'rechazar' ? 'bg-red-600 hover:bg-red-700' : 'bg-blue-600 hover:bg-blue-700'
                }`}
              >
                {actionLoading
                  ? 'Guardando…'
                  : modalType === 'aprobar' ? 'Aprobar y enviar' : 'Rechazar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PostulacionesListPage;
