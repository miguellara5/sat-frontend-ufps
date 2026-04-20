import { useEffect, useState } from 'react';
import { useParams, Link, Navigate, useNavigate } from 'react-router-dom';
import {
  ChevronLeft, Mail, User, BookOpen, ShieldAlert,
  CheckCircle2, XCircle, UserPlus, Info, Clock,
} from 'lucide-react';
import { PostulacionActions } from '../components/PostulacionActions';
import { estudianteDocenteService, textoRegistro, rolRegistro, fechaRegistro } from '../services/estudianteDocenteService';
import { RiskBadge } from '../components/RiskBadge';
import { calcularNivelRiesgoDocente } from '../types';
import type { EstudianteSiaPerfilAPI, MatriculaEstudianteAPI, HistorialAcademicoAPI, BitacoraRegistroAPI } from '../types';

// ─── Tipos de tab ─────────────────────────────────────────────────────────────

type TabId = 'informacion' | 'academico' | 'riesgo' | 'sat';

const TABS: { id: TabId; label: string; icon: React.ReactNode }[] = [
  { id: 'informacion', label: 'Información',     icon: <User      size={15} /> },
  { id: 'academico',   label: 'Perfil Académico', icon: <BookOpen  size={15} /> },
  { id: 'riesgo',      label: 'Estado de Riesgo', icon: <ShieldAlert size={15} /> },
  { id: 'sat',         label: 'SAT',              icon: <UserPlus  size={15} /> },
];

// ─── Componente principal ─────────────────────────────────────────────────────

export const DocenteEstudianteDetallePage = () => {
  const navigate = useNavigate();
  const { materiaKey, estudianteId } = useParams<{ materiaKey: string; estudianteId: string }>();

  const [perfil,   setPerfil]   = useState<EstudianteSiaPerfilAPI | null>(null);
  const [materias, setMaterias] = useState<MatriculaEstudianteAPI[]>([]);
  const [historial,setHistorial]= useState<HistorialAcademicoAPI[]>([]);
  const [bitacora, setBitacora] = useState<BitacoraRegistroAPI[]>([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState('');
  const [tab,      setTab]      = useState<TabId>('informacion');
  const [loadedAcademico, setLoadedAcademico] = useState(false);

  // Carga inicial: perfil + bitácora
  useEffect(() => {
    if (!estudianteId) return;
    const fetchAll = async () => {
      try {
        setLoading(true);
        const perfilRes = await estudianteDocenteService.getPerfil(estudianteId);
        setPerfil(perfilRes.data);
        estudianteDocenteService
          .getBitacora(estudianteId)
          .then((r) => setBitacora(r.data))
          .catch(() => {});
      } catch {
        setError('No se pudo cargar el perfil del estudiante desde el SIA.');
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, [estudianteId]);

  // Carga diferida: materias e historial al entrar a la pestaña académica
  useEffect(() => {
    if (tab !== 'academico' || loadedAcademico || !estudianteId) return;
    setLoadedAcademico(true);
    estudianteDocenteService
      .getMateriasMatriculadas(estudianteId)
      .then((r) => setMaterias(r.data))
      .catch(() => {});
    estudianteDocenteService
      .getHistorialAcademico(estudianteId)
      .then((r) => setHistorial(r.data))
      .catch(() => {});
  }, [tab, loadedAcademico, estudianteId]);

  if (!materiaKey || !estudianteId) return <Navigate to="/docente/materias" replace />;

  if (loading) {
    return (
      <div className="flex justify-center py-20">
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
          type="button"
          onClick={() => navigate(`/docente/materias/${materiaKey}`)}
          className="px-4 py-2 rounded-xl text-white text-sm font-semibold"
          style={{ backgroundColor: '#C0392B' }}
        >
          Volver al grupo
        </button>
      </div>
    );
  }

  const nivelRiesgo = calcularNivelRiesgoDocente(perfil.riesgo ?? 0, perfil.ac012 ?? false);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Breadcrumb */}
      <Link
        to={`/docente/materias/${materiaKey}`}
        className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors"
      >
        <ChevronLeft size={16} />
        Volver al listado de estudiantes
      </Link>

      <div className="flex gap-6 items-start">
        {/* Columna principal */}
        <div className="flex-1 min-w-0 space-y-5">
          {/* Header card */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-2xl bg-red-50 flex items-center justify-center shrink-0">
                <span className="text-red-600 font-bold text-lg">
                  {perfil.nombre.charAt(0)}{perfil.apellido.charAt(0)}
                </span>
              </div>
              <div className="flex-1">
                <h1 className="text-xl font-bold text-gray-900">
                  {perfil.apellido}, {perfil.nombre}
                </h1>
                <p className="text-sm text-gray-500 mt-0.5">Programa {perfil.programa}</p>
                <div className="flex flex-wrap items-center gap-2 mt-2">
                  <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded font-medium">
                    {perfil.codigo}
                  </span>
                  <RiskBadge nivel={nivelRiesgo} />
                  <span className={`text-xs px-2 py-0.5 rounded font-medium ${
                    perfil.estado === 'ACTIVO' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                  }`}>
                    {perfil.estado}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            {/* Tab bar */}
            <div className="flex border-b border-gray-100 overflow-x-auto">
              {TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`flex items-center gap-2 px-5 py-3.5 text-sm font-medium whitespace-nowrap transition-colors border-b-2 ${
                    tab === t.id
                      ? 'border-red-600 text-red-600 bg-red-50/40'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {t.icon}
                  {t.label}
                </button>
              ))}
            </div>

            {/* Tab content */}
            <div className="p-6">
              {tab === 'informacion' && (
                <TabInformacion perfil={perfil} />
              )}
              {tab === 'academico' && (
                <TabAcademico materias={materias} historial={historial} />
              )}
              {tab === 'riesgo' && (
                <TabRiesgo perfil={perfil} bitacora={bitacora} />
              )}
              {tab === 'sat' && (
                <TabSAT
                  materiaKey={materiaKey}
                  estudianteId={estudianteId}
                  onPostular={() => navigate(`/docente/materias/${materiaKey}/estudiante/${estudianteId}/postular`)}
                />
              )}
            </div>
          </div>
        </div>

        {/* Sidebar de acciones */}
        <PostulacionActions materiaKey={materiaKey} estudianteId={estudianteId} mode="detalle" />
      </div>
    </div>
  );
};

// ─── TAB: Información Personal ────────────────────────────────────────────────

const TabInformacion = ({ perfil }: { perfil: EstudianteSiaPerfilAPI }) => (
  <div className="space-y-6">
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5">
      <InfoField label="Código académico" value={perfil.codigo} />
      <InfoField label="Correo institucional" value={perfil.correo} icon={<Mail size={14} className="text-gray-400" />} />
      <InfoField label="Programa" value={perfil.programa} />
      <InfoField label="Estado académico" value={perfil.estado} />

      {/* GAP fields — no disponibles en el Swagger */}
      <GapField label="Documento de identidad" />
      <GapField label="Teléfono de contacto" />
      <GapField label="Dirección" />
      <GapField label="Fecha de ingreso" />
    </div>

    <GapNote text="Los campos Documento, Teléfono, Dirección y Fecha de ingreso no están disponibles en el contrato API actual (EstudianteSia). Ver GAPS.md." />
  </div>
);

// ─── TAB: Perfil Académico ────────────────────────────────────────────────────

const TabAcademico = ({
  materias,
  historial,
}: {
  materias: MatriculaEstudianteAPI[];
  historial: HistorialAcademicoAPI[];
}) => (
  <div className="space-y-6">
    {/* Materias actuales */}
    <div>
      <h3 className="text-sm font-semibold text-gray-700 mb-3">
        Materias matriculadas actualmente
      </h3>
      {materias.length === 0 ? (
        <p className="text-sm text-gray-400 italic">Sin datos o cargando…</p>
      ) : (
        <div className="divide-y divide-gray-50">
          {materias.map((m) => (
            <div key={`${m.codigo}_${m.grupo}`} className="py-3 flex items-center justify-between gap-3">
              <div>
                <span className="font-mono text-xs text-gray-400 mr-2">{m.codigo}</span>
                <span className="text-sm font-medium text-gray-800">{m.nombre}</span>
                {m.docente && <span className="ml-2 text-xs text-gray-500">· {m.docente}</span>}
              </div>
              <div className="flex items-center gap-3 shrink-0 text-xs text-gray-500">
                <span>G{m.grupo}</span>
                <span>{m.creditos} cr.</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>

    {/* Historial académico */}
    <div>
      <h3 className="text-sm font-semibold text-gray-700 mb-3">Historial académico</h3>
      {historial.length === 0 ? (
        <p className="text-sm text-gray-400 italic">Sin historial o cargando…</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                <th className="text-left py-2 pr-4">Materia</th>
                <th className="text-left py-2 pr-4">Créditos</th>
                <th className="text-left py-2 pr-4">Período</th>
                <th className="text-right py-2">Nota</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {historial.map((h, i) => (
                <tr key={`${h.codigoMateria}_${i}`} className="hover:bg-gray-50/50">
                  <td className="py-2.5 pr-4">
                    <span className="font-mono text-xs text-gray-400 mr-1.5">{h.codigoMateria}</span>
                    {h.nombre}
                  </td>
                  <td className="py-2.5 pr-4 text-gray-500">{h.creditos}</td>
                  <td className="py-2.5 pr-4 text-gray-500">{h.periodo ?? <span className="italic text-gray-300">GAP</span>}</td>
                  <td className="py-2.5 text-right font-semibold">
                    {h.notaFinal != null ? (
                      <span className={h.notaFinal >= 3 ? 'text-green-600' : 'text-red-600'}>
                        {h.notaFinal.toFixed(1)}
                      </span>
                    ) : (
                      <span className="italic text-gray-300 text-xs">GAP</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>

    <GapNote text="Los campos 'periodo', 'notaFinal' y 'estado' del HistorialAcademico no están documentados en el schema del Swagger. Ver GAPS.md." />
  </div>
);

// ─── TAB: Estado de Riesgo ────────────────────────────────────────────────────

const TabRiesgo = ({
  perfil,
  bitacora,
}: {
  perfil: EstudianteSiaPerfilAPI;
  bitacora: BitacoraRegistroAPI[];
}) => {
  const nivelRiesgo = calcularNivelRiesgoDocente(perfil.riesgo ?? 0, perfil.ac012 ?? false);

  return (
    <div className="space-y-6">
      {/* Indicadores de riesgo */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* AC012 */}
        <div className={`rounded-2xl border p-5 flex items-center gap-4 ${
          perfil.ac012 ? 'bg-red-50 border-red-200' : 'bg-green-50 border-green-200'
        }`}>
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
            perfil.ac012 ? 'bg-red-100' : 'bg-green-100'
          }`}>
            {perfil.ac012
              ? <XCircle size={24} className="text-red-600" />
              : <CheckCircle2 size={24} className="text-green-600" />}
          </div>
          <div>
            <p className={`text-sm font-semibold ${perfil.ac012 ? 'text-red-800' : 'text-green-800'}`}>
              {perfil.ac012 ? 'Matriculado en AC012' : 'Sin matrícula AC012'}
            </p>
            <p className={`text-xs mt-0.5 ${perfil.ac012 ? 'text-red-600' : 'text-green-600'}`}>
              {perfil.ac012 ? 'Indicador de riesgo académico' : 'Sin alerta de deserción'}
            </p>
          </div>
        </div>

        {/* Riesgo numérico — GAP */}
        <div className="rounded-2xl border border-gray-100 bg-white p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gray-100 flex items-center justify-center">
            <span className="text-2xl font-bold text-gray-600">{perfil.riesgo ?? '?'}</span>
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-800">Puntuación de riesgo</p>
            <p className="text-xs text-gray-400 mt-0.5">
              Escala 0–5 · <strong>GAP:</strong> no documentado en Swagger
            </p>
          </div>
        </div>
      </div>

      {/* Semáforo visual */}
      <div className="flex items-center gap-3">
        <span className="text-sm text-gray-600 font-medium">Clasificación semáforo:</span>
        <RiskBadge nivel={nivelRiesgo} size="md" />
      </div>

      {/* Historial bitácora */}
      {bitacora.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
            <Clock size={15} className="text-gray-400" />
            Historial de seguimiento ({bitacora.length})
          </h3>
          <div className="space-y-3">
            {bitacora.slice(0, 6).map((b) => {
              const fecha = fechaRegistro(b);
              return (
                <div key={b.id} className="bg-gray-50 rounded-xl p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <span className="text-xs bg-gray-200 text-gray-600 px-2 py-0.5 rounded font-medium">
                        {rolRegistro(b)}
                      </span>
                      <p className="text-sm text-gray-700 mt-2 leading-relaxed">{textoRegistro(b)}</p>
                    </div>
                    {fecha && (
                      <span className="text-xs text-gray-400 whitespace-nowrap shrink-0">
                        {new Date(fecha).toLocaleDateString('es-CO', {
                          day: '2-digit', month: 'short', year: 'numeric',
                        })}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {bitacora.length === 0 && (
        <p className="text-sm text-gray-400 italic">
          No hay registros de seguimiento para este estudiante.
        </p>
      )}

      <GapNote text="La clasificación 'Crítico' / 'Moderado' / 'Leve' depende del campo 'riesgo' (0-5) que no está documentado en el schema EstudianteSia del Swagger. Ver GAPS.md." />
    </div>
  );
};

// ─── TAB: SAT ─────────────────────────────────────────────────────────────────

const TabSAT = ({
  materiaKey,
  estudianteId,
  onPostular,
}: {
  materiaKey: string;
  estudianteId: string;
  onPostular: () => void;
}) => (
  <div className="space-y-5">
    <p className="text-sm text-gray-600">
      Postula a este estudiante al programa de <strong>Seguimiento y Acompañamiento Temprano (SAT)</strong>
      para que sea atendido por el equipo de bienestar universitario.
    </p>

    <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
      <p className="text-sm font-semibold text-amber-800 mb-1">¿Cuándo postular?</p>
      <ul className="text-xs text-amber-700 space-y-1 list-disc list-inside">
        <li>Bajo rendimiento académico sostenido</li>
        <li>Ausentismo recurrente a clases</li>
        <li>Situaciones de riesgo socioeconómico identificadas</li>
        <li>Estudiante inscrito en AC012 (Introducción a la Vida Universitaria)</li>
      </ul>
    </div>

    <button
      type="button"
      onClick={onPostular}
      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-sm font-semibold"
      style={{ backgroundColor: '#C0392B' }}
    >
      <UserPlus size={16} />
      Ir al formulario de postulación
    </button>

    <GapNote text="El backend no expone un endpoint POST para crear postulaciones. El flujo de postulación se gestiona actualmente en el store local (Zustand). Ver GAPS.md." />
  </div>
);

// ─── Subcomponentes auxiliares ────────────────────────────────────────────────

const InfoField = ({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon?: React.ReactNode;
}) => (
  <div>
    <p className="text-xs text-gray-400 mb-0.5">{label}</p>
    <p className="text-sm font-medium text-gray-800 flex items-center gap-1.5">{icon}{value}</p>
  </div>
);

const GapField = ({ label }: { label: string }) => (
  <div>
    <p className="text-xs text-gray-400 mb-0.5">{label}</p>
    <p className="text-sm italic text-gray-300 flex items-center gap-1">
      <Info size={12} />
      No disponible en API (GAP)
    </p>
  </div>
);

const GapNote = ({ text }: { text: string }) => (
  <div className="flex items-start gap-2 px-3 py-2.5 bg-blue-50 border border-blue-100 rounded-xl text-xs text-blue-700">
    <Info size={13} className="shrink-0 mt-0.5" />
    <span><strong>GAP API:</strong> {text}</span>
  </div>
);

export default DocenteEstudianteDetallePage;
