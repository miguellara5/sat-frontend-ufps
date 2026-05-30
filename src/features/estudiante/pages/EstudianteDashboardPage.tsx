import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, AlertTriangle, FileText, CheckCircle2, Clock, Stethoscope, Brain, Home } from 'lucide-react';
import { RolePageHeader } from '../../../components/layout/RolePageHeader';
import { alertsApi, followupApi } from '../../../lib/axios';
import { API_ENDPOINTS } from '../../../config/apiEndpoints';
import { useAuthStore } from '../../../store/authStore';
import type { EstudianteRiesgoSnapshot } from '../../alerts/services/riesgoService';
import type { PostulacionBackend } from '../../materias/services/postulacionService';

// ── Tipos locales ─────────────────────────────────────────────────────────────

interface BinnacleEntry {
  id?: string;
  student: string;
  text: string;
  role: string;
  fechaRegistro?: string;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

const RIESGO_CONFIG: Record<string, { label: string; bg: string; text: string; border: string }> = {
  VERDE:    { label: 'Sin riesgo',      bg: 'bg-green-50',  text: 'text-green-700',  border: 'border-green-200' },
  AMARILLO: { label: 'Riesgo leve',     bg: 'bg-yellow-50', text: 'text-yellow-700', border: 'border-yellow-200' },
  NARANJA:  { label: 'Riesgo moderado', bg: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-200' },
  ROJO:     { label: 'Riesgo crítico',  bg: 'bg-red-50',    text: 'text-red-700',    border: 'border-red-200' },
  // AC012: estado más grave — el estudiante ya activó la matrícula condicional
  AC012:    { label: 'AC012 – Matrícula Condicional', bg: 'bg-gray-900', text: 'text-white', border: 'border-gray-700' },
};

const STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  PENDING:                  { label: 'Pendiente',        color: 'text-yellow-600' },
  IN_REVIEW:                { label: 'En revisión',      color: 'text-blue-600'   },
  APPOINTMENT_SCHEDULED:    { label: 'Cita agendada',    color: 'text-indigo-600' },
  NOTIFICADO_PARA_CITA:     { label: 'Cita agendada',    color: 'text-indigo-600' },
  ATTENDED:                 { label: 'Atendido',         color: 'text-green-600'  },
  ATENDIDO:                 { label: 'Atendido',         color: 'text-green-600'  },
  REJECTED:                 { label: 'No continuó',      color: 'text-gray-500'   },
  RECHAZADO:                { label: 'No continuó',      color: 'text-gray-500'   },
};

function formatFecha(fechaStr?: string): string {
  if (!fechaStr) return '';
  const d = new Date(fechaStr);
  if (isNaN(d.getTime())) return fechaStr;
  return d.toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' });
}

// ── Componente ────────────────────────────────────────────────────────────────

export const EstudianteDashboardPage = () => {
  const user = useAuthStore((s) => s.user);
  const codigo = user?.username ?? '';
  const navigate = useNavigate();

  const [snapshot,      setSnapshot]      = useState<EstudianteRiesgoSnapshot | null>(null);
  const [binnacle,      setBinnacle]      = useState<BinnacleEntry[]>([]);
  const [postulaciones, setPostulaciones] = useState<PostulacionBackend[]>([]);
  const [loading,       setLoading]       = useState(true);

  useEffect(() => {
    if (!codigo) return;

    Promise.allSettled([
      // Riesgo: traer todos y filtrar por codigo
      alertsApi
        .get<{ estudiantes: EstudianteRiesgoSnapshot[] } | EstudianteRiesgoSnapshot[]>(
          API_ENDPOINTS.alerts.todos
        )
        .then((r) => {
          const lista = Array.isArray(r.data) ? r.data : (r.data as { estudiantes: EstudianteRiesgoSnapshot[] }).estudiantes ?? [];
          const mine = lista.find((e) => e.codigoEstudiante === codigo || e.documento === codigo);
          if (mine) setSnapshot(mine);
        }),

      // Bitácora
      followupApi
        .get<BinnacleEntry[]>(API_ENDPOINTS.followup.binnacleByStudent(codigo))
        .then((r) => {
          const entries = Array.isArray(r.data) ? r.data : [];
          setBinnacle(entries.slice(0, 5));
        }),

      // Postulaciones
      followupApi
        .get<PostulacionBackend[]>(API_ENDPOINTS.followup.postulacionesEstudiante(codigo))
        .then((r) => {
          setPostulaciones(Array.isArray(r.data) ? r.data : []);
        }),
    ]).finally(() => setLoading(false));
  }, [codigo]);

  const riesgoConf = RIESGO_CONFIG[snapshot?.nivelRiesgo ?? 'VERDE'];

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <RolePageHeader
        title={`Bienvenido/a, ${user?.nombre ?? 'Estudiante'}`}
        subtitle={`Código: ${codigo} · Panel de seguimiento académico`}
      />

      {/* Semáforo de riesgo */}
      <section>
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
          Estado académico actual
        </h2>
        <div className={`rounded-2xl border p-6 flex items-center gap-5 ${riesgoConf.bg} ${riesgoConf.border}`}>
          <div className={`p-3 rounded-xl bg-white/70 ${riesgoConf.text}`}>
            <AlertTriangle size={28} />
          </div>
          <div>
            {loading ? (
              <p className="text-sm text-gray-400">Cargando...</p>
            ) : snapshot ? (
              <>
                <p className={`text-2xl font-extrabold ${riesgoConf.text}`}>{riesgoConf.label}</p>
                {snapshot.nivelRiesgo !== 'AC012' && (
                  <p className="text-sm text-gray-600 mt-0.5">
                    Promedio: <span className="font-semibold">{snapshot.promedio.toFixed(2)}</span>
                    {' · '}Periodo: <span className="font-semibold">{snapshot.periodo}</span>
                  </p>
                )}
                <p className="text-xs text-gray-500 mt-0.5">{snapshot.nombrePrograma}</p>
              </>
            ) : (
              <p className="text-sm text-gray-500">Sin información de riesgo disponible aún.</p>
            )}
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {/* Postulaciones */}
        <section>
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3 flex items-center gap-2">
            <CheckCircle2 size={14} />
            Seguimiento de apoyo
          </h2>
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-3 min-h-[120px]">
            {loading ? (
              <p className="text-sm text-gray-400">Cargando...</p>
            ) : postulaciones.length === 0 ? (
              <p className="text-sm text-gray-400">No tienes procesos de apoyo activos.</p>
            ) : (
              postulaciones.map((p) => {
                const conf = STATUS_CONFIG[p.status] ?? { label: p.status, color: 'text-gray-500' };
                return (
                  <div key={p.id} className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-medium text-gray-700 capitalize">
                        {(p.applicantRole ?? '').toLowerCase().replace('_', ' ')}
                      </p>
                      <p className="text-xs text-gray-400">{formatFecha(p.createdAt)}</p>
                    </div>
                    <span className={`text-xs font-semibold ${conf.color}`}>{conf.label}</span>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* Bitácora reciente */}
        <section>
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3 flex items-center gap-2">
            <FileText size={14} />
            Bitácora reciente
          </h2>
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-3 min-h-[120px]">
            {loading ? (
              <p className="text-sm text-gray-400">Cargando...</p>
            ) : binnacle.length === 0 ? (
              <p className="text-sm text-gray-400">Sin registros en la bitácora.</p>
            ) : (
              binnacle.map((b, i) => (
                <div key={b.id ?? i} className="border-l-2 border-gray-200 pl-3">
                  <p className="text-sm text-gray-700 line-clamp-2">{b.text}</p>
                  <p className="text-xs text-gray-400 mt-0.5 flex items-center gap-1">
                    <Clock size={10} />
                    {b.role} · {formatFecha(b.fechaRegistro)}
                  </p>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Acceso a historias */}
      <section>
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
          Mis historias clínicas
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { icon: Stethoscope, label: 'Historia Médica',      desc: 'Antecedentes clínicos',      path: '/estudiante/historia-clinica',     color: 'text-blue-600',   bg: 'bg-blue-50',   hover: 'hover:border-blue-200'   },
            { icon: Brain,       label: 'Historia Psicológica', desc: 'Seguimiento psicológico',    path: '/estudiante/historia-psicologica', color: 'text-purple-600', bg: 'bg-purple-50', hover: 'hover:border-purple-200' },
            { icon: Home,        label: 'Historia Familiar',    desc: 'Contexto familiar',          path: '/estudiante/historia-familiar',    color: 'text-orange-500', bg: 'bg-orange-50', hover: 'hover:border-orange-200' },
          ].map(({ icon: Icon, label, desc, path, color, bg, hover }) => (
            <button key={path} onClick={() => navigate(path)}
              className={`bg-white rounded-2xl border border-gray-100 shadow-sm p-5 text-left ${hover} hover:shadow-md transition-all group`}
            >
              <div className={`p-2.5 rounded-xl ${bg} ${color} w-fit mb-3 group-hover:scale-110 transition-transform`}>
                <Icon size={20} />
              </div>
              <p className="text-sm font-semibold text-gray-800">{label}</p>
              <p className="text-xs text-gray-400 mt-0.5">{desc}</p>
            </button>
          ))}
        </div>
      </section>

      {/* Info de referencia */}
      <section className="bg-blue-50 border border-blue-100 rounded-2xl p-5">
        <div className="flex gap-3 items-start">
          <BookOpen size={20} className="text-blue-500 mt-0.5 shrink-0" />
          <div>
            <p className="text-sm font-semibold text-blue-700">¿Qué es el SAT?</p>
            <p className="text-sm text-blue-600 mt-1">
              El Sistema de Alertas Tempranas hace seguimiento a tu estado académico para ofrecerte
              apoyo oportuno. Si apareces en riesgo, un docente, psicólogo o médico de bienestar
              puede contactarte para orientarte.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default EstudianteDashboardPage;
