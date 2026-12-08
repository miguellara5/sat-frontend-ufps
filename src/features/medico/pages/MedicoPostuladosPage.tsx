import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Stethoscope, Clock, CheckCircle2, CalendarCheck, RefreshCw, AlertCircle, FileText, CalendarPlus,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { followupApi } from '../../../lib/axios';
import { RolePageHeader } from '../../../components/layout/RolePageHeader';
import { API_ENDPOINTS } from '../../../config/apiEndpoints';
import { useAuthStore } from '../../../store/authStore';
import {
  getAuthenticatedActor,
  type PostulacionBackend,
} from '../../materias/services/postulacionService';
import { Spinner } from '../../../components/ui/Spinner';

// ── Config de estados ─────────────────────────────────────────────────────────

const ESTADO_CFG: Record<string, { label: string; color: string; Icon: React.ElementType }> = {
  EN_REVISION: {
    label: 'Derivado por psicóloga',
    color: 'bg-amber-100 text-amber-700',
    Icon: Clock,
  },
  NOTIFICADO_PARA_CITA: {
    label: 'Cita agendada',
    color: 'bg-green-100 text-green-700',
    Icon: CalendarCheck,
  },
  ATENDIDO: {
    label: 'Atendido',
    color: 'bg-blue-100 text-blue-700',
    Icon: CheckCircle2,
  },
};

function formatDate(iso?: string): string {
  if (!iso) return '-';
  return new Date(iso).toLocaleDateString('es-CO', { dateStyle: 'medium' });
}

// ── Tarjeta de estadística ────────────────────────────────────────────────────

function StatCard({
  label,
  value,
  Icon,
  color,
}: {
  label: string;
  value: number;
  Icon: React.ElementType;
  color: string;
}) {
  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-5 flex items-center gap-4 shadow-sm">
      <div className={`p-3 rounded-xl ${color}`}>
        <Icon size={20} />
      </div>
      <div>
        <p className="text-2xl font-bold text-gray-800">{value}</p>
        <p className="text-xs text-gray-500">{label}</p>
      </div>
    </div>
  );
}

// ── Badge de estado ───────────────────────────────────────────────────────────

function EstadoBadge({ status }: { status: string }) {
  const cfg = ESTADO_CFG[status];
  if (!cfg) return <span className="text-xs text-gray-400">{status}</span>;
  const { label, color, Icon } = cfg;
  return (
    <span
      className={`inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full ${color}`}
    >
      <Icon size={12} /> {label}
    </span>
  );
}

// ── Página ────────────────────────────────────────────────────────────────────

export default function MedicoPostuladosPage() {
  const navigate = useNavigate();
  const user     = useAuthStore((state) => state.user);
  const [postulaciones, setPostulaciones] = useState<PostulacionBackend[]>([]);
  const [loading,       setLoading]       = useState(true);
  const [error,         setError]         = useState('');
  const [filtroEstado,  setFiltroEstado]  = useState('');
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => { void cargar(); }, []);

  async function cargar() {
    setLoading(true);
    setError('');
    try {
      const r = await followupApi.get<PostulacionBackend[]>(
        API_ENDPOINTS.followup.applicationsGet,
        { params: { servicio: 'MEDICINA' } },
      );
      const medicas = r.data.filter(
        (p) =>
          p.status === 'EN_REVISION' || p.status === 'NOTIFICADO_PARA_CITA' || p.status === 'ATENDIDO',
      );
      setPostulaciones(medicas);
    } catch {
      setError('No se pudieron cargar los casos. Verifica la conexión con el servidor.');
    } finally {
      setLoading(false);
    }
  }

  async function agendarCita(id: string) {
    setActionLoading(id);
    try {
      const profesionalEmail = user?.email || (user?.username?.includes('@') ? user.username : undefined);
      const actor = getAuthenticatedActor();
      await followupApi.put(
        API_ENDPOINTS.followup.postulacionEstado(id),
        {
          estado: 'NOTIFICADO_PARA_CITA',
          observacion: null,
          profesionalEmail: profesionalEmail ?? null,
          actorRole: actor.actorRole ?? 'MEDICO',
          actorCode: actor.actorCode ?? profesionalEmail ?? null,
        },
      );
      toast.success('Cita agendada — el estudiante será notificado');
      void cargar();
    } catch {
      toast.error('No se pudo agendar la cita. Intenta de nuevo.');
    } finally {
      setActionLoading(null);
    }
  }

  async function marcarAtendido(id: string) {
    setActionLoading(id);
    try {
      const actor = getAuthenticatedActor();
      await followupApi.put(
        API_ENDPOINTS.followup.postulacionEstado(id),
        {
          estado: 'ATENDIDO',
          observacion: 'Atención médica realizada.',
          actorRole: actor.actorRole ?? 'MEDICO',
          actorCode: actor.actorCode ?? null,
        },
      );
      toast.success('Caso marcado como atendido');
      void cargar();
    } catch {
      toast.error('No se pudo actualizar el estado. Intenta de nuevo.');
    } finally {
      setActionLoading(null);
    }
  }

  const derivados  = postulaciones.filter((p) => p.status === 'EN_REVISION').length;
  const pendientes = postulaciones.filter((p) => p.status === 'NOTIFICADO_PARA_CITA').length;
  const atendidos  = postulaciones.filter((p) => p.status === 'ATENDIDO').length;

  const lista = filtroEstado
    ? postulaciones.filter((p) => p.status === filtroEstado)
    : postulaciones;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <RolePageHeader
        title="Casos derivados"
        subtitle="Estudiantes referidos para atención médica de bienestar"
      />

      {/* Tarjetas resumen */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard
          label="Derivados por psicóloga"
          value={derivados}
          Icon={Clock}
          color="bg-amber-50 text-amber-600"
        />
        <StatCard
          label="Con cita agendada"
          value={pendientes}
          Icon={CalendarCheck}
          color="bg-green-50 text-green-600"
        />
        <StatCard
          label="Atendidos"
          value={atendidos}
          Icon={CheckCircle2}
          color="bg-blue-50 text-blue-600"
        />
        <StatCard
          label="Total casos"
          value={postulaciones.length}
          Icon={Stethoscope}
          color="bg-gray-50 text-gray-500"
        />
      </div>

      {/* Filtros */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex gap-2 flex-wrap">
          {[
            { value: '',                     label: 'Todos' },
            { value: 'EN_REVISION',          label: 'Derivados' },
            { value: 'NOTIFICADO_PARA_CITA', label: 'Con cita' },
            { value: 'ATENDIDO',             label: 'Atendidos' },
          ].map((f) => (
            <button
              key={f.value}
              onClick={() => setFiltroEstado(f.value)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                filtroEstado === f.value
                  ? 'bg-blue-600 text-white'
                  : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <button
          onClick={() => void cargar()}
          className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700"
        >
          <RefreshCw size={14} /> Actualizar
        </button>
      </div>

      {/* Estado de carga / error */}
      {loading && (
        <div className="flex justify-center py-16">
          <Spinner size={32} colorClass="border-t-blue-600" />
        </div>
      )}
      {error && !loading && (
        <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 border border-red-100 rounded-xl p-4">
          <AlertCircle size={16} /> {error}
        </div>
      )}

      {/* Sin resultados */}
      {!loading && !error && lista.length === 0 && (
        <div className="bg-white border border-dashed border-gray-200 rounded-2xl p-10 text-center">
          <Stethoscope size={36} className="mx-auto text-gray-300 mb-3" />
          <p className="text-gray-500 text-sm">
            {filtroEstado
              ? 'No hay casos con ese filtro.'
              : 'No hay casos médicos registrados.'}
          </p>
        </div>
      )}

      {/* Lista de postulaciones */}
      {!loading && !error && lista.length > 0 && (
        <div className="space-y-3">
          {lista.map((p) => (
            <div
              key={p.id}
              className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div className="space-y-1">
                  <p className="font-semibold text-gray-800">
                    {p.studentName ?? p.studentCode}
                  </p>
                  <p className="text-xs text-gray-500">
                    Código: <span className="font-medium text-gray-700">{p.studentCode}</span>
                    {p.programCode && (
                      <> &middot; Programa: <span className="font-medium text-gray-700">{p.programCode}</span></>
                    )}
                  </p>
                  <p className="text-xs text-gray-400">
                    Postulado: {formatDate(p.createdAt)}
                  </p>
                  {p.reason && (
                    <p className="text-xs text-gray-600 mt-1 italic">
                      &ldquo;{p.reason}&rdquo;
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-3 flex-shrink-0 flex-wrap">
                  <EstadoBadge status={p.status} />
                  {/* Agendar cita (derivado por psicóloga → EN_REVISION) */}
                  {p.status === 'EN_REVISION' && (
                    <button
                      onClick={() => agendarCita(p.id)}
                      disabled={actionLoading === p.id}
                      className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors"
                    >
                      {actionLoading === p.id ? (
                        <Clock size={12} className="animate-spin" />
                      ) : (
                        <CalendarPlus size={12} />
                      )}
                      Agendar cita
                    </button>
                  )}
                  <button
                    onClick={() => navigate(`/medico/historia-clinica/${p.studentCode}`)}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-blue-200 text-blue-700 rounded-lg hover:bg-blue-50 transition-colors"
                  >
                    <FileText size={12} /> Historia clínica
                  </button>
                  {p.status === 'NOTIFICADO_PARA_CITA' && (
                    <button
                      onClick={() => marcarAtendido(p.id)}
                      disabled={actionLoading === p.id}
                      className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
                    >
                      {actionLoading === p.id ? (
                        <Clock size={12} className="animate-spin" />
                      ) : (
                        <CheckCircle2 size={12} />
                      )}
                      Marcar atendido
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
