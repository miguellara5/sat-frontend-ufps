import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ClipboardList, Clock, CheckCircle2, XCircle,
  BookOpen, X, CalendarPlus, CalendarCheck,
  MapPin, Video, AlarmClock, Stethoscope, UserCircle,
} from 'lucide-react';
import {
  getAuthenticatedActor,
  postulacionService,
  type PostulacionBackend,
} from '../../materias/services/postulacionService';
import { followupApi } from '../../../lib/axios';
import { API_ENDPOINTS } from '../../../config/apiEndpoints';
import { RolePageHeader } from '../../../components/layout/RolePageHeader';
import { useAuthStore } from '../../../store/authStore';
import { toast } from 'react-hot-toast';
import { Spinner } from '../../../components/ui/Spinner';
import { SortIcon } from '../../../components/ui/SortIcon';
import { Pagination } from '../../../components/ui/Pagination';

const PAGE_SIZE = 8;

export interface CasosBienestarConfig {
  title: string;
  subtitle: string;
  bitacoraPath: (codigoEstudiante: string) => string;
  profilePath?: (codigoEstudiante: string) => string;
  binnacleRole: string;
  agendarBitacoraLabel: string;
  atenderBitacoraLabel: string;
  canDeriveToMedico?: boolean;
}


const ESTADO_CFG: Record<string, { label: string; color: string; Icon: React.ElementType }> = {
  SIN_ATENDER:          { label: 'Pendiente revisión',  color: 'bg-gray-100   text-gray-600',  Icon: Clock        },
  EN_REVISION:          { label: 'En revisión',          color: 'bg-amber-100  text-amber-700', Icon: Clock        },
  NOTIFICADO_PARA_CITA: { label: 'Cita programada',      color: 'bg-green-100  text-green-700', Icon: CalendarCheck },
  ATENDIDO:             { label: 'Atendido',              color: 'bg-blue-100   text-blue-700',  Icon: CheckCircle2 },
  RECHAZADO:            { label: 'No procede',            color: 'bg-red-100    text-red-700',   Icon: XCircle      },
};

const TAG_REUNION = '[Reunión agendada]';

function formatDate(iso?: string) {
  if (!iso) return '-';
  return new Date(iso).toLocaleDateString('es-CO', { dateStyle: 'medium' });
}

function parseCita(obs?: string): string | null {
  if (!obs) return null;
  const idx = obs.indexOf(TAG_REUNION);
  if (idx === -1) return null;
  return obs.slice(idx + TAG_REUNION.length).trim();
}

function formatCita(fecha: string, hora: string, modalidad: 'Presencial' | 'Virtual', lugar: string): string {
  const fechaFormateada = new Date(`${fecha}T${hora}`).toLocaleDateString('es-CO', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });
  return `${TAG_REUNION} ${fechaFormateada} a las ${hora} · ${modalidad}${lugar ? ` · ${lugar}` : ''}`;
}


interface AgendarModalProps {
  postulacion: PostulacionBackend;
  onConfirm: (fecha: string, hora: string, modalidad: 'Presencial' | 'Virtual', lugar: string, notas: string) => void;
  onClose: () => void;
  loading: boolean;
  error: string;
}

function AgendarModal({ postulacion, onConfirm, onClose, loading, error }: AgendarModalProps) {
  const hoy = new Date().toISOString().split('T')[0];
  const [fecha,     setFecha]     = useState('');
  const [hora,      setHora]      = useState('');
  const [modalidad, setModalidad] = useState<'Presencial' | 'Virtual'>('Presencial');
  const [lugar,     setLugar]     = useState('');
  const [notas,     setNotas]     = useState('');
  const [valError,  setValError]  = useState('');

  function handleSubmit() {
    if (!fecha) { setValError('Selecciona una fecha para la reunión.'); return; }
    if (!hora)  { setValError('Selecciona la hora de la reunión.'); return; }
    setValError('');
    onConfirm(fecha, hora, modalidad, lugar, notas);
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6 space-y-5">

        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CalendarPlus size={20} className="text-red-600" />
            <h3 className="font-bold text-lg text-gray-800">Agendar reunión</h3>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X size={18} />
          </button>
        </div>

        {/* Info estudiante */}
        <div className="bg-red-50 rounded-xl p-4 border border-red-100 space-y-1">
          <p className="text-sm font-semibold text-gray-800">{postulacion.studentName}</p>
          <p className="text-xs text-gray-500">{postulacion.studentCode} · {postulacion.programCode}</p>
          <p className="text-xs text-red-700 mt-2 italic">"{postulacion.reason}"</p>
        </div>

        {/* Campos de la reunión */}
        <div className="grid grid-cols-2 gap-4">
          {/* Fecha */}
          <div>
            <label className="text-xs font-semibold text-gray-600 block mb-1.5 uppercase tracking-wide">
              Fecha <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              min={hoy}
              value={fecha}
              onChange={(e) => { setFecha(e.target.value); setValError(''); }}
              className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-300"
            />
          </div>

          {/* Hora */}
          <div>
            <label className="text-xs font-semibold text-gray-600 block mb-1.5 uppercase tracking-wide">
              Hora <span className="text-red-500">*</span>
            </label>
            <input
              type="time"
              value={hora}
              onChange={(e) => { setHora(e.target.value); setValError(''); }}
              className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-300"
            />
          </div>
        </div>

        {/* Modalidad */}
        <div>
          <label className="text-xs font-semibold text-gray-600 block mb-2 uppercase tracking-wide">
            Modalidad
          </label>
          <div className="flex gap-3">
            {(['Presencial', 'Virtual'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setModalidad(m)}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl border text-sm font-medium transition-colors ${
                  modalidad === m
                    ? 'bg-red-600 text-white border-red-600'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-red-300'
                }`}
              >
                {m === 'Presencial' ? <MapPin size={14} /> : <Video size={14} />}
                {m}
              </button>
            ))}
          </div>
        </div>

        {/* Lugar / Link */}
        <div>
          <label className="text-xs font-semibold text-gray-600 block mb-1.5 uppercase tracking-wide">
            {modalidad === 'Presencial' ? 'Lugar / Sala' : 'Enlace de reunión'}
          </label>
          <input
            type={modalidad === 'Virtual' ? 'url' : 'text'}
            value={lugar}
            onChange={(e) => setLugar(e.target.value)}
            placeholder={
              modalidad === 'Presencial'
                ? 'Ej: Oficina de Bienestar, Bloque C'
                : 'Ej: https://meet.google.com/abc-xyz'
            }
            className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-300"
          />
        </div>

        {/* Notas adicionales */}
        <div>
          <label className="text-xs font-semibold text-gray-600 block mb-1.5 uppercase tracking-wide">
            Notas para el estudiante
          </label>
          <textarea
            value={notas}
            onChange={(e) => setNotas(e.target.value)}
            rows={3}
            placeholder="Indicaciones previas, documentos a traer, aspectos a tratar..."
            className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-300 resize-none"
          />
        </div>

        {(valError || error) && (
          <p className="text-xs text-red-600">{valError || error}</p>
        )}

        {/* Acciones */}
        <div className="flex gap-2 justify-end pt-1">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-sm border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="flex items-center gap-1.5 px-5 py-2 rounded-xl text-sm text-white font-semibold disabled:opacity-50 bg-red-600 hover:bg-red-700 transition-colors"
          >
            <CalendarPlus size={14} />
            {loading ? 'Agendando...' : 'Confirmar reunión'}
          </button>
        </div>
      </div>
    </div>
  );
}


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

        <div className="bg-red-50 rounded-xl p-4 space-y-1 border border-red-100">
          <p className="text-sm font-semibold text-gray-800">{postulacion.studentName}</p>
          <p className="text-xs text-gray-500">{postulacion.studentCode} · {postulacion.programCode}</p>
          <p className="text-xs text-gray-600 mt-2 italic">"{postulacion.reason}"</p>
        </div>

        <div className="bg-red-50 rounded-xl p-3 border border-red-100">
          <p className="text-xs text-red-700 font-medium">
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
            className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-300 resize-none"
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
            className="px-5 py-2 rounded-xl text-sm text-white font-semibold disabled:opacity-50 bg-red-600 hover:bg-red-700 transition-colors">
            {loading ? 'Guardando...' : 'Confirmar atención'}
          </button>
        </div>
      </div>
    </div>
  );
}


type ModalMode = 'agendar' | 'atender' | null;

interface CasosBienestarPageProps {
  config: CasosBienestarConfig;
}

export function CasosBienestarPage({ config }: CasosBienestarPageProps) {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const [postulaciones, setPostulaciones] = useState<PostulacionBackend[]>([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState('');
  const [filtro,   setFiltro]   = useState<'SIN_ATENDER' | 'EN_REVISION' | 'NOTIFICADO_PARA_CITA' | 'ATENDIDO' | ''>('');
  const [selected, setSelected] = useState<PostulacionBackend | null>(null);
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError,   setActionError]   = useState('');
  const [derivandoId,   setDerivandoId]   = useState<string | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    (async () => {
      const r = await followupApi.get<PostulacionBackend[]>(API_ENDPOINTS.followup.postulaciones);
      return r.data.filter(p => p.status !== 'RECHAZADO');
    })()
      .then(setPostulaciones)
      .catch((err) => {
        console.error('[CasosBienestarPage] Error al cargar casos:', err);
        setError('No se pudieron cargar los casos.');
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  // ── Agendar reunión ──────────────────────────────────────────────────────────

  const handleAgendar = async (
    fecha: string,
    hora: string,
    modalidad: 'Presencial' | 'Virtual',
    lugar: string,
    notas: string,
  ) => {
    if (!selected) return;
    setActionLoading(true);
    setActionError('');
    try {
      const detalleCita = formatCita(fecha, hora, modalidad, lugar);
      const obsCompleta = notas.trim()
        ? `${detalleCita} · Notas: ${notas.trim()}`
        : detalleCita;

      // 1. Actualizar observacion de la postulación (mantener estado NOTIFICADO_PARA_CITA)
      const profesionalEmail = user?.email || (user?.username?.includes('@') ? user.username : undefined);
      await postulacionService.actualizarEstado(
        selected.id,
        'NOTIFICADO_PARA_CITA',
        obsCompleta,
        profesionalEmail,
      );

      // 2. Registrar en bitácora del estudiante
      await followupApi.post(API_ENDPOINTS.followup.binnacle, {
        student: selected.studentCode,
        text: `${config.agendarBitacoraLabel} ${
          new Date(`${fecha}T${hora}`).toLocaleDateString('es-CO', { dateStyle: 'long' })
        } a las ${hora} · ${modalidad}${lugar ? ` · ${lugar}` : ''}${notas ? ` - ${notas}` : ''}`,
        role: config.binnacleRole,
      });

      // 3. Actualizar estado local
      setPostulaciones(prev => prev.map(p =>
        p.id === selected.id ? { ...p, notes: obsCompleta } : p
      ));
      setSelected(null);
      setModalMode(null);
    } catch {
      setActionError('No se pudo agendar la reunión. Intenta de nuevo.');
    } finally {
      setActionLoading(false);
    }
  };


  const handleAtender = async (obs: string) => {
    if (!selected) return;
    setActionLoading(true);
    setActionError('');
    try {
      await postulacionService.actualizarEstado(selected.id, 'ATENDIDO', obs);
      await followupApi.post(API_ENDPOINTS.followup.binnacle, {
        student: selected.studentCode,
        text: `${config.atenderBitacoraLabel} ${obs}`,
        role: config.binnacleRole,
      });
      setPostulaciones(prev => prev.map(p =>
        p.id === selected.id ? { ...p, status: 'ATENDIDO', notes: obs } : p));
      setSelected(null);
      setModalMode(null);
    } catch {
      setActionError('Error al guardar. Intenta de nuevo.');
    } finally {
      setActionLoading(false);
    }
  };


  const handleTomarCaso = async (p: PostulacionBackend) => {
    try {
      await postulacionService.actualizarEstado(p.id, 'EN_REVISION', p.notes ?? undefined);
      setPostulaciones(prev => prev.map(x =>
        x.id === p.id ? { ...x, status: 'EN_REVISION' } : x));
    } catch (err) {
      console.error('[CasosBienestarPage] Error al tomar caso:', err);
    }
  };

  // ── Derivar al médico (crea postulación MEDICINA y la pone EN_REVISION) ──────

  const handleDerivarMedico = async (p: PostulacionBackend) => {
    if (derivandoId) return;
    setDerivandoId(p.id);
    try {
      // 1. Crear nueva postulación de servicio MEDICINA
      const { data: creada } = await followupApi.post<PostulacionBackend>(
        API_ENDPOINTS.followup.applications,
        {
          studentCode:   p.studentCode,
          studentName:   p.studentName,
          programCode:   p.programCode,
          applicantCode: user?.username ?? '',
          applicantRole: 'PSICOLOGO',
          reason:        `Derivado por psicóloga para valoración médica. Caso original: ${p.reason ?? ''}`,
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
          actorCode: actor.actorCode ?? null,
        },
      );
      toast.success('Caso derivado al médico correctamente.');
    } catch {
      toast.error('No se pudo derivar al médico. Intenta de nuevo.');
    } finally {
      setDerivandoId(null);
    }
  };

  const openModal = (p: PostulacionBackend, mode: ModalMode) => {
    setSelected(p);
    setModalMode(mode);
    setActionError('');
  };

  const closeModal = () => {
    setSelected(null);
    setModalMode(null);
    setActionError('');
  };

  const [sortKey, setSortKey] = useState<'studentName' | 'createdAt' | 'status'>('createdAt');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);

  const toggleSort = (key: 'studentName' | 'createdAt' | 'status') => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('asc'); }
  };
  const lista = (filtro ? postulaciones.filter(p => p.status === filtro) : postulaciones)
    .sort((a, b) => {
      const dir = sortDir === 'asc' ? 1 : -1;
      if (sortKey === 'studentName') return (a.studentName ?? '').localeCompare(b.studentName ?? '') * dir;
      if (sortKey === 'status') return a.status.localeCompare(b.status) * dir;
      return ((a.createdAt ?? '') < (b.createdAt ?? '') ? -1 : 1) * dir;
    });

  useEffect(() => { setPage(1); }, [filtro]);

  const totalPages = Math.max(1, Math.ceil(lista.length / PAGE_SIZE));
  const paginaSegura = Math.min(page, totalPages);
  const paginado = lista.slice((paginaSegura - 1) * PAGE_SIZE, paginaSegura * PAGE_SIZE);

  const countNuevos    = postulaciones.filter(p => p.status === 'SIN_ATENDER').length;
  const countRevision  = postulaciones.filter(p => p.status === 'EN_REVISION').length;
  const countAtendidos = postulaciones.filter(p => p.status === 'ATENDIDO').length;
  const countConCita   = postulaciones.filter(p =>
    p.status === 'NOTIFICADO_PARA_CITA' && parseCita(p.notes) !== null
  ).length;

  // ── Render ───────────────────────────────────────────────────────────────────

  return (
    <div className="space-y-6">

      {/* Modales */}
      {selected && modalMode === 'agendar' && (
        <AgendarModal
          postulacion={selected}
          onConfirm={handleAgendar}
          onClose={closeModal}
          loading={actionLoading}
          error={actionError}
        />
      )}
      {selected && modalMode === 'atender' && (
        <AtenderModal
          postulacion={selected}
          onConfirm={handleAtender}
          onClose={closeModal}
          loading={actionLoading}
          error={actionError}
        />
      )}

      <RolePageHeader title={config.title} subtitle={config.subtitle} />

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Casos nuevos</p>
          <p className="text-3xl font-extrabold text-amber-600">{countNuevos}</p>
        </div>
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">En revisión</p>
          <p className="text-3xl font-extrabold text-orange-600">{countRevision}</p>
        </div>
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Reuniones agendadas</p>
          <p className="text-3xl font-extrabold text-green-600">{countConCita}</p>
        </div>
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Ya atendidos</p>
          <p className="text-3xl font-extrabold text-blue-600">{countAtendidos}</p>
        </div>
      </div>

      {/* Filtros */}
      <div className="flex gap-2 flex-wrap">
        {[
          { val: 'SIN_ATENDER' as const,          label: 'Nuevos'          },
          { val: 'EN_REVISION' as const,          label: 'En revisión'     },
          { val: 'NOTIFICADO_PARA_CITA' as const, label: 'Con cita'        },
          { val: 'ATENDIDO' as const,             label: 'Atendidos'       },
          { val: '' as const,                     label: 'Todos'           },
        ].map(({ val, label }) => (
          <button key={label} onClick={() => setFiltro(val)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors border ${
              filtro === val
                ? 'border-red-600 bg-red-600 text-white'
                : 'border-gray-200 text-gray-600 hover:border-red-400 hover:text-red-600'
            }`}>
            {label}
          </button>
        ))}
      </div>

      {/* Tabla */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {loading && (
          <div className="flex justify-center py-16">
            <Spinner size={40} />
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
              {filtro === 'SIN_ATENDER'           ? 'No hay casos nuevos.'
               : filtro === 'EN_REVISION'         ? 'No hay casos en revisión.'
               : filtro === 'NOTIFICADO_PARA_CITA'? 'No hay citas pendientes.'
               : filtro === 'ATENDIDO'            ? 'No hay casos atendidos.'
               : 'No hay casos asignados.'}
            </p>
          </div>
        )}

        {!loading && !error && lista.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th
                    className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide cursor-pointer select-none hover:text-gray-700"
                    onClick={() => toggleSort('studentName')}
                  >
                    Estudiante<SortIcon active={sortKey === 'studentName'} dir={sortDir} />
                  </th>
                  <th
                    className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide cursor-pointer select-none hover:text-gray-700"
                    onClick={() => toggleSort('createdAt')}
                  >
                    Motivo<SortIcon active={sortKey === 'createdAt'} dir={sortDir} />
                  </th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Reunión</th>
                  <th
                    className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide cursor-pointer select-none hover:text-gray-700"
                    onClick={() => toggleSort('status')}
                  >
                    Estado<SortIcon active={sortKey === 'status'} dir={sortDir} />
                  </th>
                  <th className="text-right px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {paginado.map((p, idx) => {
                  const cfg            = ESTADO_CFG[p.status] ?? ESTADO_CFG['SIN_ATENDER'];
                  const pendiente      = p.status === 'NOTIFICADO_PARA_CITA';
                  const enRevision     = p.status === 'EN_REVISION';
                  const sinAtender     = p.status === 'SIN_ATENDER';
                  const citaInfo       = parseCita(p.notes);
                  const reunionAgendada = citaInfo !== null;

                  return (
                    <tr key={p.id}
                      className={`${idx % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'} hover:bg-red-50/30 transition-colors border-b border-gray-50 last:border-0`}>

                      {/* Estudiante */}
                      <td className="px-5 py-3.5">
                        <p className="text-sm font-semibold text-gray-800">{p.studentName}</p>
                        <p className="text-xs text-gray-400">{p.studentCode} · {p.programCode}</p>
                      </td>

                      {/* Motivo */}
                      <td className="px-5 py-3.5 text-sm text-gray-600 max-w-[180px]">
                        <p className="truncate text-xs" title={p.reason}>{p.reason}</p>
                        <p className="text-xs text-gray-300 mt-0.5">{formatDate(p.createdAt)}</p>
                      </td>

                      {/* Reunión */}
                      <td className="px-5 py-3.5 min-w-[220px]">
                        {pendiente && reunionAgendada ? (
                          <div className="flex items-start gap-1.5">
                            <AlarmClock size={13} className="text-red-500 mt-0.5 shrink-0" />
                            <p className="text-xs text-red-700 leading-snug">{citaInfo}</p>
                          </div>
                        ) : pendiente ? (
                          <span className="text-xs text-gray-400 italic">Sin agendar</span>
                        ) : (
                          p.notes && !p.notes.startsWith(TAG_REUNION) ? (
                            <p className="text-xs text-gray-500 truncate max-w-[200px]" title={p.notes}>
                              {p.notes}
                            </p>
                          ) : (
                            <span className="text-xs text-gray-300">-</span>
                          )
                        )}
                      </td>

                      {/* Estado */}
                      <td className="px-5 py-3.5">
                        <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full ${cfg.color}`}>
                          <cfg.Icon size={12} />
                          {cfg.label}
                        </span>
                      </td>

                      {/* Acciones */}
                      <td className="px-5 py-3.5 align-middle">
                        <div className="flex flex-col gap-1.5 w-[150px] ml-auto">

                          {sinAtender && (
                            <button
                              onClick={() => handleTomarCaso(p)}
                              className="flex items-center justify-center gap-1.5 w-full px-2 py-1.5 rounded-lg text-xs font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 transition-colors"
                            >
                              <Clock size={13} />
                              Tomar caso
                            </button>
                          )}

                          {(enRevision || (pendiente && !reunionAgendada)) && (
                            <button
                              onClick={() => openModal(p, 'agendar')}
                              className="flex items-center justify-center gap-1.5 w-full px-2 py-1.5 rounded-lg text-xs font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 transition-colors"
                            >
                              <CalendarPlus size={13} />
                              Agendar reunión
                            </button>
                          )}

                          {pendiente && reunionAgendada && (
                            <button
                              onClick={() => openModal(p, 'agendar')}
                              className="flex items-center justify-center gap-1.5 w-full px-2 py-1.5 rounded-lg text-xs font-semibold bg-gray-50 text-gray-600 border border-gray-200 hover:bg-gray-100 transition-colors"
                            >
                              <CalendarPlus size={13} />
                              Reagendar
                            </button>
                          )}

                          {pendiente && (
                            <button
                              onClick={() => openModal(p, 'atender')}
                              className="flex items-center justify-center gap-1.5 w-full px-2 py-1.5 rounded-lg text-xs font-semibold bg-red-600 text-white hover:bg-red-700 transition-colors"
                            >
                              <CheckCircle2 size={13} />
                              Registrar atención
                            </button>
                          )}

                          {/* Acciones secundarias: mismo formato de botón con texto que las principales,
                              solo que en estilo neutro/outline para marcarlas como secundarias */}
                          {config.canDeriveToMedico && (enRevision || pendiente) && (
                            <button
                              onClick={() => handleDerivarMedico(p)}
                              disabled={derivandoId === p.id}
                              className="flex items-center justify-center gap-1.5 w-full px-2 py-1.5 rounded-lg text-xs font-semibold bg-gray-50 text-gray-600 border border-gray-200 hover:bg-gray-100 disabled:opacity-50 transition-colors"
                            >
                              {derivandoId === p.id
                                ? <Clock size={13} className="animate-spin" />
                                : <Stethoscope size={13} />}
                              Derivar al médico
                            </button>
                          )}
                          {config.profilePath && (
                            <button
                              onClick={() =>
                                navigate(config.profilePath!(p.studentCode), {
                                  state: {
                                    codigo: p.studentCode,
                                    codPrograma: p.programCode,
                                    from: '/psicologo/casos',
                                  },
                                })
                              }
                              className="flex items-center justify-center gap-1.5 w-full px-2 py-1.5 rounded-lg text-xs font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 transition-colors"
                            >
                              <UserCircle size={13} />
                              Ver perfil
                            </button>
                          )}
                          <button
                            onClick={() => navigate(config.bitacoraPath(p.studentCode))}
                            className="flex items-center justify-center gap-1.5 w-full px-2 py-1.5 rounded-lg text-xs font-semibold bg-gray-50 text-gray-600 border border-gray-200 hover:bg-gray-100 transition-colors"
                          >
                            <BookOpen size={13} />
                            Ver bitácora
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

        {!loading && !error && lista.length > 0 && (
          <Pagination
            page={paginaSegura}
            totalItems={lista.length}
            pageSize={PAGE_SIZE}
            onPageChange={setPage}
          />
        )}
      </div>
    </div>
  );
}
