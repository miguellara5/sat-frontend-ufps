import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ClipboardList, Clock, CheckCircle2, XCircle,
  CalendarCheck, Ban, RefreshCw, AlertCircle, UserCircle,
  MapPin, User,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { followupApi } from '../../../lib/axios';
import { RolePageHeader } from '../../../components/layout/RolePageHeader';
import { API_ENDPOINTS } from '../../../config/apiEndpoints';
import { PostulacionesStatCard } from '../../postulaciones/components/PostulacionesStatCard';
import type { PostulacionBackend } from '../../materias/services/postulacionService';

// ── Config estados ────────────────────────────────────────────────────────────

const ESTADO_CFG: Record<string, { label: string; color: string; Icon: React.ElementType }> = {
  SIN_ATENDER:          { label: 'Pendiente revisión', color: 'bg-gray-100 text-gray-600',   Icon: Clock         },
  EN_REVISION:          { label: 'En revisión',        color: 'bg-amber-100 text-amber-700', Icon: Clock         },
  NOTIFICADO_PARA_CITA: { label: 'Cita agendada',      color: 'bg-green-100 text-green-700', Icon: CalendarCheck },
  ATENDIDO:             { label: 'Atendido',           color: 'bg-blue-100 text-blue-700',   Icon: CheckCircle2  },
  RECHAZADO:            { label: 'Rechazado',          color: 'bg-red-100 text-red-700',     Icon: XCircle       },
};

const ROL_LABEL: Record<string, string> = {
  DOCENTE:  'Docente',
  JEFE_DE_PLAN: 'Jefe de Plan',
  SISTEMA:  'Sistema',
};

type ModalType = 'agendar' | 'rechazar' | 'atendido';

function formatDate(iso?: string): string {
  if (!iso) return '-';
  return new Date(iso).toLocaleDateString('es-CO', { dateStyle: 'medium' });
}


export default function VicerrectorPostuladosPage() {
  const [postulaciones, setPostulaciones] = useState<PostulacionBackend[]>([]);
  const [loading,       setLoading]       = useState(true);
  const [error,         setError]         = useState('');
  const [filtroEstado,  setFiltroEstado]  = useState('');

  const [selected,              setSelected]              = useState<PostulacionBackend | null>(null);
  const [modalType,             setModalType]             = useState<ModalType | null>(null);
  const [observacion,           setObservacion]           = useState('');
  // Campos de cita
  const [citaProfNombre,        setCitaProfNombre]        = useState('');
  const [citaProfEmail,         setCitaProfEmail]         = useState('');
  const [citaFecha,             setCitaFecha]             = useState('');
  const [citaHora,              setCitaHora]              = useState('');
  const [citaLugar,             setCitaLugar]             = useState('');
  const [obsError,              setObsError]              = useState('');
  const [actionLoading,         setActionLoading]         = useState(false);

  useEffect(() => { loadPostulaciones(); }, []);

  async function loadPostulaciones() {
    setLoading(true);
    setError('');
    try {
      const r = await followupApi.get<PostulacionBackend[]>(API_ENDPOINTS.followup.applicationsGet);
      setPostulaciones(r.data);
    } catch {
      setError('No se pudieron cargar las postulaciones. Verifica la conexión con el servidor.');
    } finally {
      setLoading(false);
    }
  }

  const pendientes   = postulaciones.filter((p) => p.status === 'EN_REVISION').length;
  const citaAgendada = postulaciones.filter((p) => p.status === 'NOTIFICADO_PARA_CITA').length;
  const atendidos    = postulaciones.filter((p) => p.status === 'ATENDIDO').length;

  const lista = filtroEstado
    ? postulaciones.filter((p) => p.status === filtroEstado)
    : postulaciones;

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
    setCitaProfNombre('');
    setCitaProfEmail('');
    setCitaFecha('');
    setCitaHora('');
    setCitaLugar('');
    setObsError('');
  }

  async function handleAction() {
    if (!selected || !modalType) return;

    if (modalType === 'rechazar' && !observacion.trim()) {
      setObsError('El motivo del rechazo es obligatorio.');
      return;
    }
    if (modalType === 'agendar' && !citaFecha) {
      setObsError('La fecha de la cita es obligatoria.');
      return;
    }

    const estadoDestino: Record<ModalType, string> = {
      agendar:  'NOTIFICADO_PARA_CITA',
      rechazar: 'RECHAZADO',
      atendido: 'ATENDIDO',
    };

    // Componer detalles de la cita en el campo notes para notificaciones y bitácora
    let notesPayload: string | null = observacion.trim() || null;
    if (modalType === 'agendar') {
      const partes = [
        citaFecha  && `Fecha: ${citaFecha}`,
        citaHora   && `Hora: ${citaHora}`,
        citaLugar.trim()           && `Lugar: ${citaLugar.trim()}`,
        citaProfNombre.trim()      && `Profesional: ${citaProfNombre.trim()}`,
        observacion.trim()         && `Notas: ${observacion.trim()}`,
      ].filter(Boolean);
      notesPayload = partes.join(' · ') || null;
    }

    setActionLoading(true);
    try {
      await followupApi.put(
        API_ENDPOINTS.followup.postulacionEstado(selected.id),
        {
          estado: estadoDestino[modalType],
          observacion: notesPayload,
          profesionalEmail: citaProfEmail.trim() || null,
        },
      );
      setPostulaciones((prev) => prev.map((p) =>
        p.id === selected.id
          ? { ...p, status: estadoDestino[modalType], notes: notesPayload ?? p.notes }
          : p
      ));

      const mensajes: Record<ModalType, string> = {
        agendar:  'Cita agendada. El estudiante y el jefe de plan han sido notificados.',
        rechazar: 'Postulación rechazada.',
        atendido: 'Postulación marcada como atendida.',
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


  return (
    <div className="space-y-6">

      <RolePageHeader
        title="Postulados"
        subtitle="Estudiantes postulados a seguimiento institucional"
        actions={
          <button
            type="button"
            onClick={loadPostulaciones}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-50 transition-colors"
          >
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
            Actualizar
          </button>
        }
      />

      {/* Tarjetas de resumen */}
      <div className="grid grid-cols-3 gap-4">
        <PostulacionesStatCard label="Pendientes de revisión" value={pendientes}   color="text-amber-600" bg="bg-amber-50"  border="border-amber-200" />
        <PostulacionesStatCard label="Cita agendada"          value={citaAgendada} color="text-green-600" bg="bg-green-50"  border="border-green-200" />
        <PostulacionesStatCard label="Atendidos"              value={atendidos}    color="text-blue-600"  bg="bg-blue-50"   border="border-blue-200"  />
      </div>

      {}
      <div className="flex gap-2 flex-wrap">
        {[
          { key: '',                     label: 'Todos' },
          { key: 'EN_REVISION',          label: 'Pendiente revisión' },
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

      {/* Tabla */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">

        {loading && (
          <div className="flex justify-center py-16">
            <div className="w-10 h-10 rounded-full border-4 border-gray-200 border-t-red-600 animate-spin" />
          </div>
        )}

        {!loading && error && (
          <div className="flex flex-col items-center gap-3 py-16 text-red-500">
            <AlertCircle size={40} className="opacity-60" />
            <p className="text-sm font-medium text-center px-8">{error}</p>
            <button
              onClick={loadPostulaciones}
              className="mt-1 text-xs underline hover:text-red-700"
            >
              Reintentar
            </button>
          </div>
        )}

        {!loading && !error && lista.length === 0 && (
          <div className="flex flex-col items-center gap-3 py-16 text-gray-400">
            <ClipboardList size={40} className="opacity-20" />
            <p className="text-sm">
              {filtroEstado
                ? `No hay postulaciones con estado "${ESTADO_CFG[filtroEstado]?.label ?? filtroEstado}".`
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
                {lista.map((p) => {
                  const cfg = ESTADO_CFG[p.status] ?? ESTADO_CFG.SIN_ATENDER;
                  return (
                    <tr key={p.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <p className="font-semibold text-gray-800">{p.studentName}</p>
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
                            to={`/facultades/estudiante/${p.studentCode}`}
                            state={{ codigo: p.studentCode, nombres: p.studentName, from: '/postulados' }}
                            className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-gray-50 text-gray-700 border border-gray-200 hover:bg-gray-100 transition-colors"
                          >
                            <UserCircle size={13} />
                            Ver perfil
                          </Link>
                          {/* Acciones según estado */}
                          {p.status === 'EN_REVISION' && (
                            <>
                              <button
                                onClick={() => openModal(p, 'agendar')}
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
                          {p.status === 'NOTIFICADO_PARA_CITA' && (
                            <button
                              onClick={() => openModal(p, 'atendido')}
                              className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 transition-colors"
                            >
                              <CheckCircle2 size={13} />
                              Marcar atendido
                            </button>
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
      </div>

      {/* Modal de acción */}
      {selected && modalType && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-4">
            <h3 className="font-bold text-lg text-gray-800">
              {modalType === 'agendar'  && 'Agendar cita de seguimiento'}
              {modalType === 'rechazar' && 'Rechazar postulación'}
              {modalType === 'atendido' && 'Confirmar atención'}
            </h3>

            {/* Info del estudiante */}
            <div className="bg-gray-50 rounded-xl p-4 space-y-1">
              <p className="text-sm font-semibold text-gray-800">{selected.studentName}</p>
              <p className="text-xs text-gray-500">{selected.studentCode} · {selected.programCode}</p>
              <p className="text-xs text-gray-600 mt-2">{selected.reason}</p>
            </div>

            {modalType === 'agendar' && (
              <div className="space-y-3">
                <div className="bg-green-50 rounded-xl p-3 border border-green-100">
                  <p className="text-xs text-green-700">
                    Se notificará al estudiante, al jefe de plan y al profesional asignado.
                  </p>
                </div>

                {/* Fecha y hora */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-gray-700 block mb-1">
                      Fecha <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      value={citaFecha}
                      onChange={(e) => { setCitaFecha(e.target.value); setObsError(''); }}
                      min={new Date().toISOString().split('T')[0]}
                      className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-300"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-700 block mb-1">Hora</label>
                    <input
                      type="time"
                      value={citaHora}
                      onChange={(e) => setCitaHora(e.target.value)}
                      className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-300"
                    />
                  </div>
                </div>

                {/* Lugar */}
                <div>
                  <label className="text-xs font-medium text-gray-700 flex items-center gap-1 mb-1">
                    <MapPin size={11} className="text-gray-400" /> Lugar
                  </label>
                  <input
                    type="text"
                    value={citaLugar}
                    onChange={(e) => setCitaLugar(e.target.value)}
                    placeholder="Ej: Bienestar Universitario, oficina 201"
                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-300"
                  />
                </div>

                {/* Profesional */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-gray-700 flex items-center gap-1 mb-1">
                      <User size={11} className="text-gray-400" /> Profesional
                    </label>
                    <input
                      type="text"
                      value={citaProfNombre}
                      onChange={(e) => setCitaProfNombre(e.target.value)}
                      placeholder="Nombre del profesional"
                      className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-300"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-700 block mb-1">
                      Correo profesional
                    </label>
                    <input
                      type="email"
                      value={citaProfEmail}
                      onChange={(e) => setCitaProfEmail(e.target.value)}
                      placeholder="profesional@ufps.edu.co"
                      className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-300"
                    />
                  </div>
                </div>
              </div>
            )}

            {modalType === 'atendido' && (
              <div className="bg-blue-50 rounded-xl p-3 border border-blue-100">
                <p className="text-xs text-blue-700">
                  Confirma que la cita de seguimiento fue realizada.
                  La postulación pasará a <strong>Atendido</strong>.
                </p>
              </div>
            )}

            {/* Observación / Motivo */}
            <div>
              <label className="text-xs font-medium text-gray-600 block mb-1">
                {modalType === 'rechazar' ? 'Motivo del rechazo *' : 'Observaciones adicionales'}
              </label>
              <textarea
                value={observacion}
                onChange={(e) => { setObservacion(e.target.value); setObsError(''); }}
                rows={modalType === 'agendar' ? 2 : 3}
                placeholder={
                  modalType === 'rechazar'
                    ? 'Explica el motivo del rechazo...'
                    : 'Instrucciones, documentos requeridos, etc.'
                }
                className={`w-full rounded-xl border px-3 py-2 text-sm focus:outline-none focus:ring-2 resize-none transition-colors ${
                  obsError
                    ? 'border-red-400 focus:ring-red-300'
                    : 'border-gray-200 focus:ring-red-300'
                }`}
              />
              {obsError && <p className="text-xs text-red-600 mt-1">{obsError}</p>}
            </div>

            {/* Botones */}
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
                  modalType === 'rechazar'
                    ? 'bg-red-600 hover:bg-red-700'
                    : modalType === 'atendido'
                    ? 'bg-blue-600 hover:bg-blue-700'
                    : 'bg-green-600 hover:bg-green-700'
                }`}
              >
                {actionLoading
                  ? 'Guardando...'
                  : modalType === 'agendar'  ? 'Agendar cita'
                  : modalType === 'rechazar' ? 'Rechazar'
                  : 'Confirmar atención'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
