import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Calendar, Clock, CheckCircle2, XCircle, Plus,
  Brain, Home, CalendarCheck, BookOpen, X, AlertCircle, Stethoscope, UserCircle,
} from 'lucide-react';
import { followupApi } from '../../../lib/axios';
import { API_ENDPOINTS } from '../../../config/apiEndpoints';
import { RolePageHeader } from '../../../components/layout/RolePageHeader';
import { useAuthStore } from '../../../store/authStore';
import {
  getAuthenticatedActor,
  type PostulacionBackend,
} from '../../materias/services/postulacionService';
import { Spinner } from '../../../components/ui/Spinner';

// ── Helpers ───────────────────────────────────────────────────────────────────

const ESTADO_CFG: Record<string, { label: string; color: string; Icon: React.ElementType }> = {
  NOTIFICADO_PARA_CITA: { label: 'Cita programada', color: 'bg-green-100 text-green-700',  Icon: CalendarCheck },
  ATENDIDO:             { label: 'Atendido',         color: 'bg-blue-100  text-blue-700',   Icon: CheckCircle2  },
  RECHAZADO:            { label: 'Cancelada',        color: 'bg-red-100   text-red-700',    Icon: XCircle       },
};

function formatDate(iso?: string) {
  if (!iso) return '-';
  return new Date(iso).toLocaleDateString('es-CO', { dateStyle: 'medium' });
}

// ── Modal nueva cita ──────────────────────────────────────────────────────────

interface NuevaCitaModalProps {
  psicologoCode: string;
  psicologoName: string;
  psicologoEmail?: string;
  onClose: () => void;
  onCreada: () => void;
}

function NuevaCitaModal({ psicologoCode, psicologoName, psicologoEmail, onClose, onCreada }: NuevaCitaModalProps) {
  const [studentCode, setStudentCode] = useState('');
  const [studentName, setStudentName] = useState('');
  const [studentEmail, setStudentEmail] = useState('');
  const [programCode, setProgramCode] = useState('');
  const [reason, setReason]           = useState('');
  const [fecha, setFecha]             = useState('');
  const [hora, setHora]               = useState('');
  const [lugar, setLugar]             = useState('');
  const [saving, setSaving]           = useState(false);
  const [error, setError]             = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentCode.trim() || !reason.trim()) { setError('Código y motivo son requeridos.'); return; }
    setSaving(true);
    setError('');
    try {
      // 1. Crear aplicación como PSICOLOGO
      const create = await followupApi.post<PostulacionBackend>(
        API_ENDPOINTS.followup.applications,
        {
          studentCode: studentCode.trim(),
          studentName: studentName.trim() || studentCode.trim(),
          programCode: programCode.trim() || 'N/A',
          applicantCode: psicologoCode,
          applicantRole: 'PSICOLOGO',
          reason: reason.trim(),
          studentEmail: studentEmail.trim() || undefined,
          servicio: 'PSICOLOGIA',
        },
      );
      const id = create.data.id;
      const actor = getAuthenticatedActor();
      const actorPayload = {
        actorRole: actor.actorRole ?? 'PSICOLOGO',
        actorCode: actor.actorCode ?? psicologoEmail ?? psicologoCode,
      };
      // 2. Pasar por EN_REVISION antes de notificar cita (SIN_ATENDER -> EN_REVISION -> NOTIFICADO_PARA_CITA)
      await followupApi.put(
        API_ENDPOINTS.followup.postulacionEstado(id),
        { estado: 'EN_REVISION', observacion: null, ...actorPayload },
      );
      // 3. Marcar como NOTIFICADO_PARA_CITA
      const notes = fecha ? `Cita: ${fecha}${hora ? ` a las ${hora}` : ''}${lugar ? ` · ${lugar}` : ''}` : undefined;
      await followupApi.put(
        API_ENDPOINTS.followup.postulacionEstado(id),
        {
          estado: 'NOTIFICADO_PARA_CITA',
          observacion: notes ?? null,
          profesionalEmail: psicologoEmail ?? null,
          ...actorPayload,
        },
      );
      onCreada();
    } catch {
      setError('No se pudo crear la cita. Verifica los datos e intenta de nuevo.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-lg text-gray-800">Nueva cita de seguimiento</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-gray-600 block mb-1">Código estudiante *</label>
              <input
                value={studentCode} onChange={(e) => setStudentCode(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 focus:outline-none"
                placeholder="Ej: 1152465" required
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 block mb-1">Nombre estudiante</label>
              <input
                value={studentName} onChange={(e) => setStudentName(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 focus:outline-none"
                placeholder="Nombre completo"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-gray-600 block mb-1">Correo estudiante</label>
            <input
              type="email"
              value={studentEmail} onChange={(e) => setStudentEmail(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 focus:outline-none"
              placeholder="correo@ufps.edu.co (opcional)"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-gray-600 block mb-1">Programa</label>
              <input
                value={programCode} onChange={(e) => setProgramCode(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 focus:outline-none"
                placeholder="Código programa"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 block mb-1">Psicólogo/a</label>
              <input value={psicologoName} readOnly
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-gray-50 text-gray-500 cursor-default"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-gray-600 block mb-1">Motivo / razón *</label>
            <textarea
              value={reason} onChange={(e) => setReason(e.target.value)}
              rows={3}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 focus:outline-none"
              placeholder="Describe el motivo de la cita..." required
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-medium text-gray-600 block mb-1">Fecha</label>
              <input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 block mb-1">Hora</label>
              <input type="time" value={hora} onChange={(e) => setHora(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 block mb-1">Lugar</label>
              <input value={lugar} onChange={(e) => setLugar(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 focus:outline-none"
                placeholder="Oficina / Virtual"
              />
            </div>
          </div>

          {error && <p className="text-xs text-red-600">{error}</p>}

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose}
              className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg"
            >Cancelar</button>
            <button type="submit" disabled={saving}
              className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
            >{saving ? 'Creando...' : 'Crear cita'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Modal derivar al médico ───────────────────────────────────────────────────

interface DerivarMedicoModalProps {
  cita: PostulacionBackend;
  psicologoCode: string;
  onClose: () => void;
  onDerivada: () => void;
}

function DerivarMedicoModal({ cita, psicologoCode, onClose, onDerivada }: DerivarMedicoModalProps) {
  const [notas, setNotas]   = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError]   = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true); setError('');
    try {
      // 1. Crear nueva postulación hacia MEDICINA
      const { data: creada } = await followupApi.post<PostulacionBackend>(
        API_ENDPOINTS.followup.applications,
        {
          studentCode:   cita.studentCode,
          studentName:   cita.studentName,
          programCode:   cita.programCode,
          applicantCode: psicologoCode,
          applicantRole: 'PSICOLOGO',
          reason:        notas.trim() || `Derivado desde psicología. Caso original: ${cita.reason}`,
          servicio:      'MEDICINA',
        },
      );
      // 2. Mover a EN_REVISION (SIN_ATENDER → EN_REVISION es válido)
      const actor = getAuthenticatedActor();
      await followupApi.put(
        API_ENDPOINTS.followup.postulacionEstado(creada.id),
        {
          estado: 'EN_REVISION',
          observacion: null,
          actorRole: actor.actorRole ?? 'PSICOLOGO',
          actorCode: actor.actorCode ?? psicologoCode,
        },
      );
      onDerivada();
    } catch {
      setError('No se pudo derivar el caso. Intenta de nuevo.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-lg text-gray-800 flex items-center gap-2">
            <Stethoscope size={18} className="text-blue-600" />
            Derivar al médico
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
        </div>

        <div className="bg-gray-50 rounded-xl p-4 space-y-1">
          <p className="font-semibold text-gray-800 text-sm">{cita.studentName}</p>
          <p className="text-xs text-gray-500">{cita.studentCode} · {cita.programCode}</p>
          <p className="text-xs text-gray-600 mt-1">{cita.reason}</p>
        </div>

        <div className="bg-blue-50 rounded-xl p-3 border border-blue-100">
          <p className="text-xs text-blue-700">
            Se creará una nueva postulación al servicio de <strong>Medicina</strong>.
            El médico de bienestar recibirá el caso para su seguimiento.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="text-xs font-medium text-gray-600 block mb-1">
              Motivo / notas de derivación
            </label>
            <textarea
              value={notas} onChange={(e) => setNotas(e.target.value)}
              rows={3}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
              placeholder="Describe el motivo por el que se deriva al médico..."
            />
          </div>
          {error && <p className="text-xs text-red-600">{error}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" onClick={onClose}
              className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">Cancelar</button>
            <button type="submit" disabled={saving}
              className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2">
              <Stethoscope size={14} />
              {saving ? 'Derivando...' : 'Derivar al médico'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Modal marcar atendida ─────────────────────────────────────────────────────

interface AtenderModalProps {
  cita: PostulacionBackend;
  onClose: () => void;
  onAtendida: () => void;
}

function AtenderModal({ cita, onClose, onAtendida }: AtenderModalProps) {
  const [notas, setNotas]   = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError]   = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const actor = getAuthenticatedActor();
      await followupApi.put(
        API_ENDPOINTS.followup.postulacionEstado(cita.id),
        {
          estado: 'ATENDIDO',
          observacion: notas.trim() || undefined,
          actorRole: actor.actorRole ?? 'PSICOLOGO',
          actorCode: actor.actorCode ?? null,
        },
      );
      onAtendida();
    } catch {
      setError('No se pudo actualizar. Intenta de nuevo.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-lg text-gray-800">Confirmar atención</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
        </div>

        <div className="bg-gray-50 rounded-xl p-4 space-y-1">
          <p className="font-semibold text-gray-800 text-sm">{cita.studentName}</p>
          <p className="text-xs text-gray-500">{cita.studentCode} · {cita.programCode}</p>
          <p className="text-xs text-gray-600 mt-1">{cita.reason}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="text-xs font-medium text-gray-600 block mb-1">Observaciones de la atención (opcional)</label>
            <textarea
              value={notas} onChange={(e) => setNotas(e.target.value)}
              rows={3}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
              placeholder="Notas sobre la sesión..."
            />
          </div>
          {error && <p className="text-xs text-red-600">{error}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" onClick={onClose}
              className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg"
            >Cancelar</button>
            <button type="submit" disabled={saving}
              className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >{saving ? 'Guardando...' : 'Marcar atendida'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Componente principal ──────────────────────────────────────────────────────

type Tab = 'proximas' | 'historial';

export default function PsicologoCitasPage() {
  const navigate  = useNavigate();
  const user      = useAuthStore((state) => state.user);
  const [tab, setTab]               = useState<Tab>('proximas');
  const [citas, setCitas]           = useState<PostulacionBackend[]>([]);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState('');
  const [showNueva,  setShowNueva]  = useState(false);
  const [atendiendo, setAtendiendo] = useState<PostulacionBackend | null>(null);
  const [derivando,  setDerivando]  = useState<PostulacionBackend | null>(null);

  const cargar = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await followupApi.get<PostulacionBackend[]>(API_ENDPOINTS.followup.postulaciones, {
        params: { servicio: 'PSICOLOGIA' },
      });
      setCitas(data.filter((p) => p.status === 'NOTIFICADO_PARA_CITA' || p.status === 'ATENDIDO'));
    } catch {
      setError('No se pudieron cargar las citas.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void cargar();
  }, [cargar]);

  const proximas  = citas.filter((p) => p.status === 'NOTIFICADO_PARA_CITA');
  const historial = citas.filter((p) => p.status === 'ATENDIDO');
  const lista     = tab === 'proximas' ? proximas : historial;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <RolePageHeader
        title="Citas de seguimiento"
        subtitle="Gestiona las citas psicológicas asignadas"
      />

      {/* Acciones */}
      <div className="flex items-center justify-between">
        {/* Tabs */}
        <div className="flex gap-1 bg-gray-100 p-1 rounded-xl">
          {([['proximas', 'Próximas', proximas.length], ['historial', 'Historial', historial.length]] as const).map(([v, l, c]) => (
            <button
              key={v}
              onClick={() => setTab(v)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                tab === v ? 'bg-white shadow-sm text-gray-800' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {l}
              <span className={`text-xs px-1.5 py-0.5 rounded-full font-semibold ${
                tab === v ? 'bg-red-100 text-red-700' : 'bg-gray-200 text-gray-500'
              }`}>{String(c)}</span>
            </button>
          ))}
        </div>

        <button
          onClick={() => setShowNueva(true)}
          className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          <Plus size={16} />
          Nueva cita
        </button>
      </div>

      {/* Estado carga */}
      {loading && (
        <div className="flex justify-center py-16">
          <Spinner size={32} />
        </div>
      )}

      {!loading && error && (
        <div className="flex items-center gap-2 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
          <AlertCircle size={16} />{error}
        </div>
      )}

      {!loading && !error && lista.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 text-gray-400 gap-3">
          <Calendar size={40} className="opacity-30" />
          <p className="text-sm">{tab === 'proximas' ? 'No hay citas programadas.' : 'No hay citas atendidas aún.'}</p>
        </div>
      )}

      {/* Lista de citas */}
      {!loading && !error && lista.length > 0 && (
        <div className="space-y-3">
          {lista.map((p) => {
            const cfg = ESTADO_CFG[p.status] ?? ESTADO_CFG.APPOINTMENT_SCHEDULED;
            return (
              <div key={p.id} className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between gap-4">
                  {/* Info estudiante */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-semibold text-gray-800">{p.studentName}</p>
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${cfg.color}`}>
                        <cfg.Icon size={11} />{cfg.label}
                      </span>
                    </div>
                    <p className="text-xs text-gray-400">{p.studentCode} · {p.programCode}</p>
                    <p className="text-sm text-gray-600 mt-2 line-clamp-2">{p.reason}</p>
                    {p.notes && (
                      <div className="mt-2 flex items-center gap-1.5 text-xs text-gray-500">
                        <Clock size={12} /><span className="italic">{p.notes}</span>
                      </div>
                    )}
                    <p className="text-xs text-gray-400 mt-1">Creada: {formatDate(p.createdAt)}</p>
                  </div>

                  {/* Acciones */}
                  <div className="flex flex-col gap-2 shrink-0">
                    <button
                      onClick={() =>
                        navigate(`/dashboard/estudiante/${p.studentCode}`, {
                          state: {
                            codigo: p.studentCode,
                            codPrograma: p.programCode,
                            from: '/psicologo/citas',
                          },
                        })
                      }
                      className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-red-50 text-red-700 border border-red-200 rounded-lg hover:bg-red-100 transition-colors"
                    >
                      <UserCircle size={13} />
                      Ver perfil
                    </button>
                    {/* Ver historias */}
                    <button
                      onClick={() => navigate(`/psicologo/historia-psicologica/${p.studentCode}`)}
                      className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-purple-50 text-purple-700 border border-purple-200 rounded-lg hover:bg-purple-100 transition-colors"
                    >
                      <Brain size={13} />
                      Hist. Psicológica
                    </button>
                    <button
                      onClick={() => navigate(`/psicologo/historia-familiar/${p.studentCode}`)}
                      className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-orange-50 text-orange-700 border border-orange-200 rounded-lg hover:bg-orange-100 transition-colors"
                    >
                      <Home size={13} />
                      Hist. Familiar
                    </button>
                    <button
                      onClick={() => navigate(`/psicologo/bitacora/${p.studentCode}`)}
                      className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-gray-50 text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-100 transition-colors"
                    >
                      <BookOpen size={13} />
                      Bitácora
                    </button>
                    {(p.status === 'NOTIFICADO_PARA_CITA' || p.status === 'APPOINTMENT_SCHEDULED') && (
                      <button
                        onClick={() => setAtendiendo(p)}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors"
                      >
                        <CheckCircle2 size={13} />
                        Marcar atendida
                      </button>
                    )}
                    <button
                      onClick={() => setDerivando(p)}
                      className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-teal-50 text-teal-700 border border-teal-200 rounded-lg hover:bg-teal-100 transition-colors"
                    >
                      <Stethoscope size={13} />
                      Derivar al médico
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modales */}
      {showNueva && (
        <NuevaCitaModal
          psicologoCode={user?.username ?? ''}
          psicologoName={user?.nombre ?? user?.username ?? ''}
          psicologoEmail={user?.email || (user?.username?.includes('@') ? user.username : undefined)}
          onClose={() => setShowNueva(false)}
          onCreada={() => { setShowNueva(false); void cargar(); }}
        />
      )}
      {atendiendo && (
        <AtenderModal
          cita={atendiendo}
          onClose={() => setAtendiendo(null)}
          onAtendida={() => { setAtendiendo(null); void cargar(); }}
        />
      )}
      {derivando && (
        <DerivarMedicoModal
          cita={derivando}
          psicologoCode={user?.username ?? ''}
          onClose={() => setDerivando(null)}
          onDerivada={() => { setDerivando(null); void cargar(); }}
        />
      )}
    </div>
  );
}
