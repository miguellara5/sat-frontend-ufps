import { useState, useEffect } from 'react';
import { useParams, Link, Navigate, useLocation } from 'react-router-dom';
import { ChevronLeft, BookOpen, Plus, Clock } from 'lucide-react';
import { EstudianteCard, type EstudianteCardData } from '../../materias/components/EstudianteCard';
import { AccionesGestion } from '../../materias/components/AccionesGestion';
import { getStudentRouteContext, studentDetailPath } from '../../materias/utils/studentRoutes';
import type { NivelRiesgo } from '../../materias/types';
import type { StudentBaseProfile } from '../../estudiante/types/estudianteTypes';
import { followupApi, studentApi } from '../../../lib/axios';
import { API_ENDPOINTS } from '../../../config/apiEndpoints';
import { useAuthStore } from '../../../store/authStore';
import { Spinner } from '../../../components/ui/Spinner';

// ── Tipos ────────────────────────────────────────────────────────────────────

interface BinnacleEntry {
  id?: string;
  student: string;
  text: string;
  role: string;
  fechaRegistro?: string;
}

type EntryRole = 'docente' | 'psicologo' | 'jefe_de_plan' | 'vicerrector' | 'medico' | 'estudiante';

const SEED_ROLE_TO_ENTRY: Record<string, EntryRole> = {
  DOCENTE:      'docente',
  PSICOLOGO:    'psicologo',
  JEFE_DE_PLAN: 'jefe_de_plan',
  MEDICO:       'medico',
  ESTUDIANTE:   'estudiante',
  VICERRECTOR:  'vicerrector',
};

/** Normaliza la respuesta del backend (que puede tener 'texto', 'rol', 'fecha')
 *  al formato esperado por la UI ('text', 'role', 'fechaRegistro'). */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normalizeEntry(raw: any): BinnacleEntry {
  const role: string = raw.role ?? raw.rol ?? '';
  return {
    id:            raw.id,
    student:       raw.student ?? raw.codigoEstudiante ?? '',
    text:          raw.text   ?? raw.texto ?? '',
    role:          SEED_ROLE_TO_ENTRY[role] ?? role,
    fechaRegistro: raw.fechaRegistro ?? raw.fecha ?? raw.date,
  };
}

// ── Mapeos ───────────────────────────────────────────────────────────────────

/** Rol del usuario autenticado → rol a enviar en la bitácora */
const ROLE_MAP: Record<string, EntryRole> = {
  DOCENTE:      'docente',
  JEFE_DE_PLAN: 'jefe_de_plan',
  PSICOLOGO:    'psicologo',
  MEDICO:       'medico',
  ESTUDIANTE:   'estudiante',
};

const ROLE_LABEL: Record<string, string> = {
  docente:      'Docente',
  psicologo:    'Psicólogo',
  jefe_de_plan: 'Jefe de Plan',
  vicerrector:  'Vicerrector',
  medico:       'Médico',
  estudiante:   'Estudiante',
};

const ROLE_BADGE: Record<string, string> = {
  docente:      'bg-amber-100 text-amber-700',
  psicologo:    'bg-purple-100 text-purple-700',
  jefe_de_plan: 'bg-blue-100 text-blue-700',
  vicerrector:  'bg-indigo-100 text-indigo-700',
  medico:       'bg-teal-100 text-teal-700',
  estudiante:   'bg-slate-100 text-slate-700',
};

function formatDate(iso?: string): string {
  if (!iso) return '';
  return new Date(iso).toLocaleString('es-CO', { dateStyle: 'medium', timeStyle: 'short' });
}

// ── Página ───────────────────────────────────────────────────────────────────

export const BitacoraPage = () => {
  const { materiaId, estudianteId } = useParams<{ materiaId?: string; estudianteId: string }>();
  const location = useLocation();
  const user = useAuthStore((s) => s.user);

  const [entries, setEntries] = useState<BinnacleEntry[]>([]);
  const [profile, setProfile] = useState<StudentBaseProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [texto, setTexto] = useState('');
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState('');
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    if (!estudianteId) return;
    let cancelled = false;
    followupApi
      .get<unknown[]>(API_ENDPOINTS.followup.binnacleByStudent(estudianteId))
      .then((r) => { if (!cancelled) setEntries(r.data.map(normalizeEntry)); })
      .catch(() => { if (!cancelled) setEntries([]); })
      .finally(() => { if (!cancelled) setLoading(false); });
    studentApi
      .get<StudentBaseProfile>(API_ENDPOINTS.students.byCode(estudianteId))
      .then((r) => { if (!cancelled) setProfile(r.data); })
      .catch(() => { if (!cancelled) setProfile(null); });
    return () => { cancelled = true; };
  }, [estudianteId]);

  if (!estudianteId) return <Navigate to="/" replace />;

  const navState = location.state as { nombres?: string; apellidos?: string; codigo?: string; nivelRiesgo?: NivelRiesgo } | null;
  const estudianteCard: EstudianteCardData = profile
    ? {
        codigo: profile.codigo,
        nombres: [profile.primerNombre, profile.segundoNombre].filter(Boolean).join(' '),
        apellidos: [profile.primerApellido, profile.segundoApellido].filter(Boolean).join(' '),
        carrera: profile.programa || null,
        correo: profile.correo || null,
        semestre: profile.semestre || null,
        nivelRiesgo: navState?.nivelRiesgo ?? null,
      }
    : {
        codigo: estudianteId,
        nombres: navState?.nombres || 'Estudiante',
        apellidos: navState?.apellidos || estudianteId,
        nivelRiesgo: navState?.nivelRiesgo ?? null,
      };

  const routeCtx = getStudentRouteContext(location.pathname);
  const baseUrl = studentDetailPath(estudianteId, { ...routeCtx, materiaId });
  const backUrl = baseUrl;

  const roleBackend: EntryRole = ROLE_MAP[user?.rol ?? ''] ?? 'jefe_de_plan';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!texto.trim()) return;
    setSending(true);
    setSendError('');
    const newEntry: BinnacleEntry = {
      student: estudianteId,
      text: texto.trim(),
      role: roleBackend,
      fechaRegistro: new Date().toISOString(),
    };
    followupApi
      .post(API_ENDPOINTS.followup.binnacle, {
        student: estudianteId,
        text: texto.trim(),
        role: roleBackend,
      })
      .then(() => {
        setEntries((prev) => [newEntry, ...prev]);
        setTexto('');
        setShowForm(false);
      })
      .catch(() => setSendError('No se pudo guardar el registro. Intenta de nuevo.'))
      .finally(() => setSending(false));
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Volver */}
      <Link
        to={backUrl}
        state={navState}
        className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors"
      >
        <ChevronLeft size={16} />
        Volver a datos del estudiante
      </Link>

      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* Contenido principal */}
        <div className="flex-1 min-w-0 w-full space-y-5">
          <EstudianteCard estudiante={estudianteCard} />

          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            {/* Cabecera */}
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BookOpen size={18} className="text-red-500" />
                <h2 className="font-bold text-lg text-gray-800">Bitácora de Seguimiento</h2>
                <span className="text-xs text-gray-400 ml-1">
                  ({entries.length} {entries.length === 1 ? 'registro' : 'registros'})
                </span>
              </div>
              <button
                onClick={() => setShowForm((v) => !v)}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-white text-sm font-semibold transition-opacity hover:opacity-90"
                style={{ backgroundColor: '#C0392B' }}
              >
                <Plus size={15} />
                Nuevo registro
              </button>
            </div>

            {/* Formulario */}
            {showForm && (
              <form
                onSubmit={handleSubmit}
                className="px-6 py-4 border-b border-gray-100 bg-red-50/40 space-y-3"
              >
                <textarea
                  value={texto}
                  onChange={(e) => setTexto(e.target.value)}
                  placeholder="Escribe la observación, sugerencia o nota de seguimiento..."
                  rows={4}
                  maxLength={2000}
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-red-300 resize-none"
                  required
                />
                {sendError && <p className="text-xs text-red-600">{sendError}</p>}
                <div className="flex justify-between items-center flex-wrap gap-2">
                  <span className="text-xs text-gray-400">
                    {texto.length}/2000 caracteres · Registro como:{' '}
                    <span className="font-medium">{ROLE_LABEL[roleBackend]}</span>
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => { setShowForm(false); setSendError(''); }}
                      className="px-4 py-2 rounded-xl text-sm text-gray-600 border border-gray-200 hover:bg-gray-50"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      disabled={sending || !texto.trim()}
                      className="px-4 py-2 rounded-xl text-sm text-white font-semibold disabled:opacity-50 transition-opacity hover:opacity-90"
                      style={{ backgroundColor: '#C0392B' }}
                    >
                      {sending ? 'Guardando...' : 'Guardar'}
                    </button>
                  </div>
                </div>
              </form>
            )}

            {/* Cargando */}
            {loading && (
              <div className="py-12 flex justify-center">
                <Spinner size={32} />
              </div>
            )}

            {/* Sin registros */}
            {!loading && entries.length === 0 && (
              <div className="flex flex-col items-center gap-3 py-14 text-gray-400">
                <BookOpen size={40} className="opacity-20" />
                <p className="text-sm">Sin registros en la bitácora aún.</p>
                <p className="text-xs text-gray-300">Usa "Nuevo registro" para añadir la primera entrada.</p>
              </div>
            )}

            {/* Lista de entradas */}
            {!loading &&
              entries.map((entry, i) => (
                <div
                  key={entry.id ?? i}
                  className="px-6 py-4 border-b border-gray-50 last:border-0 hover:bg-gray-50/50 transition-colors"
                >
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <span
                      className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                        ROLE_BADGE[entry.role] ?? 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      {ROLE_LABEL[entry.role] ?? entry.role}
                    </span>
                    {entry.fechaRegistro && (
                      <span className="text-xs text-gray-400 flex items-center gap-1 shrink-0">
                        <Clock size={11} />
                        {formatDate(entry.fechaRegistro)}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                    {entry.text}
                  </p>
                </div>
              ))}
          </div>
        </div>

        {/* Sidebar */}
        <AccionesGestion mode="bitacora" materiaId={materiaId} estudianteId={estudianteId} baseUrl={baseUrl} />
      </div>
    </div>
  );
};

export default BitacoraPage;
