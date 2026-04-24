import { useEffect, useState } from 'react';
import { useParams, Link, Navigate, useNavigate } from 'react-router-dom';
import {
  ChevronLeft, Mail, IdCard, CheckCircle2, XCircle,
  ClipboardList, UserPlus, ShieldCheck, Clock,
  BookOpen, AlertTriangle, Info, TrendingDown, Gift,
} from 'lucide-react';
import { usePostulacionesStore } from '../../../store/postulacionesStore';
import { Badge } from '../../../components/ui/Badge';
import { siaApi, followupApi } from '../../../lib/axios';
import { calcularNivelRiesgo, NIVEL_RIESGO_CONFIG } from '../types';
import type { TabPerfilEstudiante } from '../types';
import type { EstudianteSIAPerfil, EntradaBitacoraAPI, CursoEstudiante } from '../../estudiante/services/estudiantePropioService';

// Subcomponentes

const Section = ({
  title, icon, children,
}: { title: string; icon: React.ReactNode; children: React.ReactNode }) => (
  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
    <div className="flex items-center gap-2 mb-4">{icon}<h2 className="text-base font-semibold text-gray-800">{title}</h2></div>
    {children}
  </div>
);

const InfoField = ({ label, value, icon }: { label: string; value: string; icon?: React.ReactNode }) => (
  <div>
    <p className="text-xs text-gray-400 mb-0.5">{label}</p>
    <div className="flex items-center gap-1.5">
      {icon && <span className="text-gray-400">{icon}</span>}
      <p className="text-sm font-medium text-gray-800">{value || '\u2014'}</p>
    </div>
  </div>
);

const TABS: { id: TabPerfilEstudiante; label: string; icon: React.ReactNode }[] = [
  { id: 'informacion', label: 'Informaci\u00f3n',      icon: <IdCard size={15} />       },
  { id: 'academico',   label: 'Perfil Acad\u00e9mico', icon: <BookOpen size={15} />     },
  { id: 'riesgos',     label: 'Riesgos',               icon: <TrendingDown size={15} /> },
  { id: 'beneficios',  label: 'Beneficios',             icon: <Gift size={15} />         },
];

// Pagina principal

export const DirectorEstudianteDetallePage = () => {
  const navigate = useNavigate();
  const { materiaId, estudianteId } = useParams<{ materiaId: string; estudianteId: string }>();

  const postulacion = usePostulacionesStore((s) =>
    s.postulaciones.find(
      (p) => p.estudianteId === (estudianteId ?? '') && p.materiaId === (materiaId ?? ''),
    ),
  );

  const [perfil, setPerfil]               = useState<EstudianteSIAPerfil | null>(null);
  const [bitacora, setBitacora]           = useState<EntradaBitacoraAPI[]>([]);
  const [cursos, setCursos]               = useState<CursoEstudiante[]>([]);
  const [loadingPerfil, setLoadingPerfil] = useState(true);
  const [loadingCursos, setLoadingCursos] = useState(false);
  const [error, setError]                 = useState('');
  const [tab, setTab]                     = useState<TabPerfilEstudiante>('informacion');

  useEffect(() => {
    if (!estudianteId) return;
    siaApi
      .get<EstudianteSIAPerfil>(`/api/sia/estudiantes/${estudianteId}`)
      .then((r) => setPerfil(r.data))
      .catch(() => setError('No se pudo cargar el perfil del estudiante.'))
      .finally(() => setLoadingPerfil(false));
    followupApi
      .get<EntradaBitacoraAPI[]>(`/api/v1/binnacle/${estudianteId}`)
      .then((r) => setBitacora(r.data))
      .catch(() => {});
  }, [estudianteId]);

  useEffect(() => {
    if (tab !== 'academico' || !estudianteId || cursos.length > 0) return;
    const load = () => {
      setLoadingCursos(true);
      siaApi
        .get<CursoEstudiante[]>(`/api/sia/estudiantes/${estudianteId}/cursos`)
        .then((r) => setCursos(r.data))
        .catch(() => {})
        .finally(() => setLoadingCursos(false));
    };
    load();
  }, [tab, estudianteId, cursos.length]);

  if (!materiaId || !estudianteId) return <Navigate to="/director/materias" replace />;

  const ESTADO_ICON  = { PENDIENTE: Clock, APROBADA: CheckCircle2, RECHAZADA: XCircle };
  const ESTADO_COLOR = { PENDIENTE: 'amber', APROBADA: 'green', RECHAZADA: 'red' } as const;

  if (loadingPerfil) {
    return (
      <div className="flex justify-center py-16">
        <div className="w-10 h-10 rounded-full border-4 border-gray-200 border-t-red-600 animate-spin" />
      </div>
    );
  }

  if (error || !perfil) {
    return (
      <div className="flex flex-col items-center gap-4 py-16 text-gray-500">
        <XCircle size={48} className="text-red-400" />
        <p className="text-sm">{error || 'Estudiante no encontrado.'}</p>
        <button
          onClick={() => navigate(`/director/materias/${materiaId}`)}
          className="px-4 py-2 rounded-xl text-white text-sm font-semibold"
          style={{ backgroundColor: '#C0392B' }}
        >
          Volver a la materia
        </button>
      </div>
    );
  }

  const nivel    = calcularNivelRiesgo(perfil.riesgo, perfil.ac012);
  const nivelCfg = NIVEL_RIESGO_CONFIG[nivel];

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <Link
        to={`/director/materias/${materiaId}`}
        className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors"
      >
        <ChevronLeft size={16} /> Volver al listado
      </Link>

      {/* HEADER */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="flex flex-wrap items-start gap-4">
          <div className="w-14 h-14 rounded-2xl bg-red-50 flex items-center justify-center shrink-0">
            <span className="text-red-600 font-bold text-lg">
              {perfil.nombre.charAt(0)}{perfil.apellido.charAt(0)}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-xl font-bold text-gray-900">{perfil.apellido}, {perfil.nombre}</h1>
            <p className="text-sm text-gray-500 mt-0.5">{perfil.programa}</p>
            <div className="flex flex-wrap items-center gap-2 mt-2">
              <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded font-medium">
                C\u00f3digo: {perfil.codigo}
              </span>
              <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full ${nivelCfg.bg} ${nivelCfg.text} border ${nivelCfg.border}`}>
                <span className={`w-2 h-2 rounded-full ${nivelCfg.dot}`} />{nivelCfg.label}
              </span>
              <span className={`text-xs px-2 py-0.5 rounded font-medium ${perfil.estado === 'ACTIVO' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                {perfil.estado}
              </span>
            </div>
          </div>
          <div className="flex gap-2 shrink-0 flex-wrap">
            {!postulacion ? (
              <Link
                to={`/director/materias/${materiaId}/estudiante/${estudianteId}/postular`}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-semibold"
                style={{ backgroundColor: '#C0392B' }}
              >
                <UserPlus size={15} />Postular
              </Link>
            ) : (
              <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl ${
                postulacion.estado === 'PENDIENTE' ? 'bg-amber-50 text-amber-700' :
                postulacion.estado === 'APROBADA'  ? 'bg-green-50 text-green-700' :
                'bg-red-50 text-red-700'
              }`}>
                {postulacion.estado === 'PENDIENTE' ? <Clock size={13} /> :
                 postulacion.estado === 'APROBADA'  ? <ShieldCheck size={13} /> : <XCircle size={13} />}
                {postulacion.estado === 'PENDIENTE' ? 'Seguimiento pendiente' :
                 postulacion.estado === 'APROBADA'  ? 'Seguimiento aceptado' : 'Postulaci\u00f3n rechazada'}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* TABS */}
      <div className="flex gap-1 bg-gray-100 rounded-xl p-1 w-full overflow-x-auto">
        {TABS.map(({ id, label, icon }) => (
          <button
            key={id} type="button" onClick={() => setTab(id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all flex-1 justify-center ${
              tab === id ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {icon}{label}
          </button>
        ))}
      </div>

      {/* TAB: INFORMACION */}
      {tab === 'informacion' && (
        <div className="space-y-5">
          <Section title="Datos del Estudiante" icon={<IdCard size={18} className="text-red-500" />}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
              <InfoField label="Correo"                value={perfil.correo}   icon={<Mail size={14} />} />
              <InfoField label="C\u00f3digo"           value={perfil.codigo} />
              <InfoField label="Programa"              value={perfil.programa} />
              <InfoField label="Estado"                value={perfil.estado} />
              <InfoField label="Nivel de riesgo (SIA)" value={`${perfil.riesgo} / 5`} />
              <InfoField label="AC012"                 value={perfil.ac012 ? 'S\u00ed \u2014 en riesgo' : 'No'} />
            </div>
          </Section>

          {bitacora.length > 0 && (
            <Section title="Historial de Seguimiento" icon={<ClipboardList size={18} className="text-red-500" />}>
              <div className="space-y-3">
                {bitacora.slice(0, 6).map((b) => (
                  <div key={b.id} className="bg-gray-50 rounded-xl p-4">
                    <div className="flex items-start justify-between gap-3 mb-1">
                      <span className="text-xs font-semibold text-gray-700 capitalize">{b.role}</span>
                      <span className="text-xs text-gray-400 shrink-0">{b.createdAt ?? b.fecha ?? ''}</span>
                    </div>
                    <p className="text-sm text-gray-600 leading-relaxed">{b.text}</p>
                  </div>
                ))}
              </div>
            </Section>
          )}

          {postulacion && (
            <Section title="Postulaci\u00f3n SAT" icon={<ClipboardList size={18} className="text-red-500" />}>
              <div className="flex flex-wrap gap-4 items-start mb-4">
                <div>
                  <p className="text-xs text-gray-400 mb-0.5">Estado</p>
                  <div className="flex items-center gap-2">
                    {(() => { const Icon = ESTADO_ICON[postulacion.estado]; return <Icon size={14} />; })()}
                    <Badge color={ESTADO_COLOR[postulacion.estado]}>{postulacion.estado}</Badge>
                  </div>
                </div>
                <div><p className="text-xs text-gray-400 mb-0.5">Categor\u00eda</p><p className="text-sm font-medium text-gray-800">{postulacion.categoria}</p></div>
                <div><p className="text-xs text-gray-400 mb-0.5">Postulado por</p><p className="text-sm font-medium text-gray-800">{postulacion.docenteNombre}</p></div>
              </div>
              <div>
                <p className="text-xs text-gray-400 mb-1">Justificaci\u00f3n</p>
                <p className="text-sm text-gray-700 bg-gray-50 rounded-xl p-3 leading-relaxed">{postulacion.justificacion}</p>
              </div>
              {postulacion.observacion && (
                <div className="mt-3">
                  <p className="text-xs text-gray-400 mb-0.5">Observaci\u00f3n del director</p>
                  <p className="text-sm text-gray-700 italic">{postulacion.observacion}</p>
                </div>
              )}
              {postulacion.estado === 'PENDIENTE' && (
                <div className="mt-4">
                  <Link
                    to={`/director/postulaciones/${postulacion.id}`}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-semibold"
                    style={{ backgroundColor: '#C0392B' }}
                  >
                    <ShieldCheck size={15} />Aceptar seguimiento
                  </Link>
                </div>
              )}
            </Section>
          )}
        </div>
      )}

      {/* TAB: PERFIL ACADEMICO */}
      {tab === 'academico' && (
        <div className="space-y-5">
          <Section title="Materias Actuales" icon={<BookOpen size={18} className="text-red-500" />}>
            {loadingCursos ? (
              <div className="flex justify-center py-8">
                <div className="w-8 h-8 rounded-full border-4 border-gray-200 border-t-red-600 animate-spin" />
              </div>
            ) : cursos.length === 0 ? (
              <p className="text-sm text-gray-400 py-4 text-center">No se encontraron materias matriculadas en el SIA.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                      <th className="text-left py-2 pr-4">C\u00f3digo</th>
                      <th className="text-left py-2 pr-4">Materia</th>
                      <th className="text-left py-2 pr-4">Grupo</th>
                      <th className="text-left py-2 pr-4">Docente</th>
                      <th className="text-left py-2">Semestre</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {cursos.map((c) => (
                      <tr key={`${c.codigo}-${c.grupo}`} className="hover:bg-gray-50/50">
                        <td className="py-3 pr-4 font-mono text-xs text-gray-500">{c.codigo}</td>
                        <td className="py-3 pr-4 font-medium text-gray-900">{c.nombre}</td>
                        <td className="py-3 pr-4 text-gray-500">{c.grupo}</td>
                        <td className="py-3 pr-4 text-gray-500">{c.docenteNombre ?? '\u2014'}</td>
                        <td className="py-3 text-gray-500">{c.semestre ?? '\u2014'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Section>
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <p className="text-xs font-semibold text-gray-500 mb-3">LEYENDA \u2014 C\u00d3DIGO DE COLORES</p>
            <div className="flex flex-wrap gap-3">
              {[
                { bg: 'bg-green-50',  text: 'text-green-700',  label: '\u2265 3.5 \u2014 Aprobado'        },
                { bg: 'bg-yellow-50', text: 'text-yellow-700', label: '3.0 \u2013 3.4 \u2014 Riesgo leve' },
                { bg: 'bg-red-50',    text: 'text-red-700',    label: '< 3.0 \u2014 Riesgo acad\u00e9mico' },
                { bg: 'bg-gray-50',   text: 'text-gray-400',   label: 'Sin nota'                  },
              ].map(({ bg, text, label }) => (
                <span key={label} className={`${bg} ${text} text-xs px-3 py-1.5 rounded-lg font-medium`}>{label}</span>
              ))}
            </div>
          </div>
          <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
            <Info size={16} className="text-amber-600 shrink-0 mt-0.5" />
            <p className="text-xs text-amber-800">
              <span className="font-semibold">GAP API:</span> Las notas por materia requieren{' '}
              <code className="bg-amber-100 px-1 rounded">GET /api/v1/sia/students/&#123;codigo&#125;/grades</code>. Pendiente de integraci\u00f3n backend.
            </p>
          </div>
        </div>
      )}

      {/* TAB: RIESGOS */}
      {tab === 'riesgos' && (
        <div className="space-y-5">
          <Section title="An\u00e1lisis de Riesgo" icon={<TrendingDown size={18} className="text-red-500" />}>
            <div className="flex flex-wrap gap-6">
              <div className={`flex flex-col items-center justify-center w-32 h-32 rounded-2xl border-2 ${nivelCfg.border} ${nivelCfg.bg}`}>
                <span className={`text-3xl font-bold ${nivelCfg.text}`}>{perfil.riesgo}/5</span>
                <span className={`text-xs font-semibold mt-1 ${nivelCfg.text}`}>{nivelCfg.label}</span>
              </div>
              <div className="flex-1 min-w-[200px]">
                {[
                  { label: 'Nivel de riesgo (SIA)',  value: `${perfil.riesgo} / 5`           },
                  { label: 'Matriculado en AC012',    value: perfil.ac012 ? '\u26a0\ufe0f S\u00ed' : '\u2705 No' },
                  { label: 'Estado matr\u00edcula',  value: perfil.estado                     },
                  { label: 'Entradas de seguimiento', value: String(bitacora.length)           },
                ].map(({ label, value }) => (
                  <div key={label} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                    <span className="text-sm text-gray-600">{label}</span>
                    <span className="text-sm font-semibold text-gray-900">{value}</span>
                  </div>
                ))}
              </div>
            </div>
          </Section>
          <Section title="Categor\u00edas de Riesgo SAT" icon={<AlertTriangle size={18} className="text-red-500" />}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { cat: 'Acad\u00e9mico',     desc: 'Bajo rendimiento, p\u00e9rdida de materias, incumplimiento curricular.',  color: 'bg-red-50 border-red-200 text-red-700'          },
                { cat: 'Econ\u00f3mico',     desc: 'Dificultades financieras que afectan la permanencia.',                    color: 'bg-orange-50 border-orange-200 text-orange-700'  },
                { cat: 'Individual',         desc: 'Problemas de salud mental, personal o psicosociales.',                   color: 'bg-yellow-50 border-yellow-200 text-yellow-700'  },
                { cat: 'Institucional',      desc: 'Conflictos con procesos, servicios o normativa acad\u00e9mica.',          color: 'bg-blue-50 border-blue-200 text-blue-700'        },
              ].map(({ cat, desc, color }) => (
                <div key={cat} className={`${color} rounded-xl border p-4`}>
                  <p className="text-sm font-semibold mb-1">{cat}</p>
                  <p className="text-xs leading-relaxed opacity-80">{desc}</p>
                </div>
              ))}
            </div>
          </Section>
          <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
            <Info size={16} className="text-amber-600 shrink-0 mt-0.5" />
            <p className="text-xs text-amber-800">
              <span className="font-semibold">GAP API:</span> Niveles Moderado/Leve se calculan desde el campo{' '}
              <code className="bg-amber-100 px-1 rounded">riesgo</code> del SIA (1-5). Escala pendiente de validaci\u00f3n con Backend.
            </p>
          </div>
        </div>
      )}

      {/* TAB: BENEFICIOS */}
      {tab === 'beneficios' && (
        <div className="space-y-5">
          <Section title="Beneficios del Estudiante" icon={<Gift size={18} className="text-red-500" />}>
            <div className="py-8 text-center space-y-4">
              <Gift size={40} className="text-gray-200 mx-auto" />
              <div>
                <p className="text-sm font-semibold text-gray-700">Informaci\u00f3n de beneficios no disponible</p>
                <p className="text-xs text-gray-400 mt-1 max-w-sm mx-auto leading-relaxed">
                  El m\u00f3dulo de beneficios (becas, apoyos, bienestar) no est\u00e1 expuesto a\u00fan en el contrato de API del SIA.
                </p>
              </div>
            </div>
          </Section>
          <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
            <Info size={16} className="text-amber-600 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-800 space-y-1">
              <p className="font-semibold">GAP API \u2014 Datos de Beneficios no disponibles en Swagger</p>
              <p>Se requiere exponer <code className="bg-amber-100 px-1 mx-1 rounded">GET /api/v1/students/&#123;codigo&#125;/benefits</code> con: tipo, instituci\u00f3n, vigencia y monto.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DirectorEstudianteDetallePage;
