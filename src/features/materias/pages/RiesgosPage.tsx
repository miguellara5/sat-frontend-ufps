import { useState, useEffect } from 'react';
import { useParams, Link, Navigate, useLocation } from 'react-router-dom';
import { ChevronLeft, AlertTriangle, Shield, Gift, CheckCircle2, XCircle, FlaskConical } from 'lucide-react';
import { EstudianteCard }  from '../components/EstudianteCard';
import { AccionesGestion } from '../components/AccionesGestion';
import { getEstudianteDetalle, getRiesgos } from '../services/estudianteService';
import { riesgoService, type EstudianteRiesgoSnapshot } from '../../alerts/services/riesgoService';
import { getStudentRouteContext, studentDetailPath, studentListPath } from '../utils/studentRoutes';
import { COD_PROGRAMA_JEFE } from '../../jefe-de-plan/config/programaJefeDePlan';
import { esJefeDePlan } from '../../../config/roles';
import { siaDocenteService } from '../services/siaDocenteService';
import { useAuthStore } from '../../../store/authStore';
import type { TipoRiesgo, NivelIndicador, Beneficio, BeneficioCatalogo, NivelRiesgo } from '../types';

// ─── Constantes ───────────────────────────────────────────────────────────────
const TIPOS: TipoRiesgo[] = ['Académico', 'Económico', 'Individual', 'Institucional'];
const PERIODO = '2026-I';

// ─── Helpers de color ─────────────────────────────────────────────────────────
function dotColor(nivel: NivelIndicador): string {
  if (nivel === 'Crítico')   return 'bg-red-500';
  if (nivel === 'Moderado')  return 'bg-orange-400';
  if (nivel === 'Leve')      return 'bg-yellow-400';
  return 'bg-green-500';
}

function badgeStyle(nivel: NivelIndicador): string {
  if (nivel === 'Crítico')   return 'bg-red-100    text-red-700    border-red-300';
  if (nivel === 'Moderado')  return 'bg-orange-100 text-orange-700 border-orange-300';
  if (nivel === 'Leve')      return 'bg-yellow-100 text-yellow-700 border-yellow-300';
  return                            'bg-green-100  text-green-700  border-green-300';
}

function nivelFromSnapshot(s: EstudianteRiesgoSnapshot): NivelIndicador {
  // AC012 es el estado más grave: ya activó la matrícula condicional
  if (s.nivelRiesgo === 'AC012' || s.esAc012) return 'Crítico';
  if (s.nivelRiesgo === 'ROJO')               return 'Crítico';
  if (s.nivelRiesgo === 'NARANJA')            return 'Moderado';
  if (s.nivelRiesgo === 'AMARILLO')           return 'Leve';
  return 'Sin riesgo';
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export const RiesgosPage = () => {
  const { materiaId, estudianteId } = useParams<{ materiaId?: string; estudianteId: string }>();
  const location = useLocation();
  const user = useAuthStore((s) => s.user);
  const [activeTab, setActiveTab] = useState<TipoRiesgo>('Académico');
  const [snapshot, setSnapshot] = useState<EstudianteRiesgoSnapshot | null>(null);
  const [error, setError] = useState<string | null>(null);

  const routeCtx = getStudentRouteContext(location.pathname);
  const isJefePlan = location.pathname.startsWith('/director/') || esJefeDePlan(user?.rol);
  const { isDashboard, isFacultades } = routeCtx;
  const navState = location.state as { nombres?: string; apellidos?: string; codigo?: string; nivelRiesgo?: NivelRiesgo; codPrograma?: string; from?: string } | null;

  useEffect(() => {
    if (!estudianteId) return;

    const resolveAndFetch = async () => {
      if (isDashboard || isFacultades) {
        return riesgoService.todos(PERIODO);
      }
      if (isJefePlan) {
        const codProg = navState?.codPrograma?.split('-')[0] ?? COD_PROGRAMA_JEFE;
        return riesgoService.porPrograma(codProg, PERIODO);
      }
      if (!user?.username) return null;
      // Resolver el código numérico del docente desde SIA (el backend guarda código, no correo)
      try {
        const docente = await siaDocenteService.getDocentePorEmail(user.username);
        const codigo = docente?.codigo ?? user.username;
        return riesgoService.porDocente(codigo, PERIODO);
      } catch {
        return riesgoService.porDocente(user.username, PERIODO);
      }
    };

    resolveAndFetch().then((resp) => {
      if (!resp) return;
      setError(null);
      const found = resp.estudiantes.find(
        (e) => e.codigoEstudiante === estudianteId || e.documento === estudianteId,
      );
      if (found) setSnapshot(found);
    }).catch((e: unknown) => {
      setError(e instanceof Error ? e.message : 'No se pudo cargar el riesgo del estudiante');
    });
  }, [estudianteId, user?.username, isJefePlan, isDashboard, isFacultades, navState?.codPrograma]);

  if (!estudianteId) {
    return <Navigate to={studentListPath(routeCtx, navState?.from)} replace />;
  }
  if (!isDashboard && !isFacultades && !materiaId) return <Navigate to="/materias" replace />;

  const estudiante = getEstudianteDetalle(estudianteId, navState ?? undefined);
  if (!estudiante) {
    return <Navigate to={studentListPath(routeCtx, navState?.from)} replace />;
  }

  // Indicadores base (deterministas para tipos sin backend)
  const { indicadores: indicadoresMock, beneficios, catalogoPorRiesgo } = getRiesgos(estudianteId);

  /**
   * Nivel académico a mostrar:
   * 1. Si el snapshot llegó del API → usarlo
   * 2. Si no llegó pero hay navState.nivelRiesgo → usarlo como fallback
   *    (la tabla ya lo calculó; AC012 implica Leve mínimo)
   * 3. Sin datos → Sin riesgo
   */
  function nivelAcademicoEfectivo(): NivelIndicador {
    if (snapshot) return nivelFromSnapshot(snapshot);
    const nr = navState?.nivelRiesgo;
    // AC012 implica nivel crítico: el estudiante ya superó el umbral de reprobaciones
    if (nr === 'Crítico' || nr === 'AC012') return 'Crítico';
    if (nr === 'Moderado') return 'Moderado';
    if (nr === 'Leve')     return 'Leve';
    return 'Sin riesgo';
  }

  const nivelAcademico = nivelAcademicoEfectivo();

  // Determinar si el estudiante está en AC012
  const esAc012 = snapshot?.nivelRiesgo === 'AC012' || snapshot?.esAc012 || navState?.nivelRiesgo === 'AC012';

  // Sobrescribir el indicador académico con nivel real o fallback
  const indicadores = indicadoresMock.map((ind) => {
    if (ind.tipo !== 'Académico') return ind;
    return {
      ...ind,
      nivel: nivelAcademico,
      descripcion:
        nivelAcademico === 'Crítico' && esAc012
          ? 'Estudiante en AC012: ha acumulado reprobaciones que activaron la matrícula condicional. Ya está en seguimiento por módulo de apoyo.'
          : nivelAcademico === 'Crítico'
          ? 'Riesgo crítico: promedio muy bajo. Requiere intervención inmediata para prevenir AC012.'
          : nivelAcademico === 'Moderado'
          ? 'Riesgo moderado: indicadores académicos por debajo del umbral esperado. Se recomienda seguimiento.'
          : nivelAcademico === 'Leve'
          ? 'Riesgo leve: rendimiento por debajo del promedio ideal. Se recomienda monitoreo preventivo.'
          : 'Sin riesgo académico identificado en el periodo actual.',
    };
  });

  const activo = indicadores.find((i) => i.tipo === activeTab)!;
  const catalogoActivo: BeneficioCatalogo[] = catalogoPorRiesgo[activeTab] ?? [];
  const beneficiosActivosTab = beneficios.filter((b) => b.activo && b.tipoRiesgo === activeTab);
  const baseUrl = studentDetailPath(estudianteId, { ...routeCtx, materiaId });
  const backUrl = baseUrl;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Back */}
      <Link
        to={backUrl}
        state={navState}
        className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors"
      >
        <ChevronLeft size={16} />
        Volver a datos del estudiante
      </Link>

      {/* Body */}
      <div className="flex gap-6 items-start">
        <div className="flex-1 min-w-0 space-y-5">
          <EstudianteCard estudiante={estudiante} />
          {error && (
            <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-xs text-red-700">
              Error backend: {error}
            </div>
          )}

          {/* Tabs de riesgo */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            {/* Tab bar */}
            <div className="flex border-b border-gray-100 overflow-x-auto">
              {TIPOS.map((tipo) => {
                const ind      = indicadores.find((i) => i.tipo === tipo);
                const isActive = activeTab === tipo;
                return (
                  <button
                    key={tipo}
                    onClick={() => setActiveTab(tipo)}
                    className={`flex items-center gap-2 px-5 py-4 text-sm font-medium whitespace-nowrap transition-colors border-b-2 ${
                      isActive
                        ? 'border-red-600 text-red-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    {ind && <span className={`w-2 h-2 rounded-full shrink-0 ${dotColor(ind.nivel)}`} />}
                    {tipo}
                  </button>
                );
              })}
            </div>

            {/* Tab content */}
            <div className="p-6 space-y-6">
              {activeTab !== 'Académico' ? (
                /* Otros tipos: no disponibles en v1 */
                <div className="flex flex-col items-center gap-3 py-10 text-center">
                  <Shield size={36} className="text-gray-300" />
                  <p className="text-sm font-medium text-gray-500">
                    Esta categoría de riesgo no está disponible en la versión actual.
                  </p>
                  <p className="text-xs text-gray-400">
                    Se contemplará en una próxima versión del sistema.
                  </p>
                </div>
              ) : (
                <>
                  {/* Estado del indicador */}
                  <div>
                    <h4 className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3">
                      <AlertTriangle size={16} className="text-red-500" />
                      Estado del Indicador
                    </h4>
                    <div className="flex items-start gap-3 flex-wrap">
                      <span className={`text-sm font-semibold px-3 py-1.5 rounded-xl border ${badgeStyle(activo.nivel)}`}>
                        Riesgo {activo.nivel}
                      </span>
                    </div>
                    {activo.nivel === 'Sin riesgo' ? (
                      <div className="flex items-center gap-2 text-sm text-green-600 bg-green-50 rounded-xl px-4 py-3 border border-green-100 mt-3">
                        <Shield size={16} />
                        No se han identificado riesgos académicos en el periodo actual.
                      </div>
                    ) : (
                      <p className="text-sm text-gray-600 mt-2">{activo.descripcion}</p>
                    )}
                  </div>

                  {/* Variables consideradas */}
                  <div>
                    <h4 className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3">
                      <FlaskConical size={16} className="text-red-500" />
                      Variables consideradas para el cálculo
                    </h4>
                    <div className="space-y-2">
                      <VariableItem
                        nombre="Promedio del periodo"
                        descripcion="Promedio de notas definitivas del periodo actual (0.0 – 5.0)"
                        valor={snapshot ? snapshot.promedio.toFixed(2) : null}
                        referencia="< 2.5 Crítico · < 3.0 Moderado · < 3.5 Leve · ≥ 3.5 Sin riesgo"
                        color={snapshot
                          ? snapshot.promedio < 2.5 ? 'text-red-600'
                          : snapshot.promedio < 3.0 ? 'text-orange-600'
                          : snapshot.promedio < 3.5 ? 'text-yellow-600'
                          : 'text-green-600'
                          : 'text-gray-400'}
                      />
                      <VariableItem
                        nombre="Materia de Nivelación (AC012)"
                        descripcion="Indica si el estudiante cursa la materia de nivelación AC012 en el semestre actual"
                        valor={snapshot ? (snapshot.esAc012 ? 'Sí' : 'No') : null}
                        referencia="Activa → riesgo mínimo Amarillo (Leve)"
                        color={snapshot?.esAc012 ? 'text-yellow-600' : 'text-gray-500'}
                      />
                    </div>
                  </div>

                  {/* Beneficios del semestre actual */}
                  <div>
                    <h4 className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3">
                      <Gift size={16} className="text-red-500" />
                      Beneficios del semestre actual
                    </h4>
                    {beneficiosActivosTab.length > 0 ? (
                      <div className="space-y-2 mb-4">
                        {beneficiosActivosTab.map((b) => (
                          <div key={b.id} className="flex items-start gap-3 rounded-xl border border-green-100 bg-green-50 px-4 py-3">
                            <CheckCircle2 size={16} className="text-green-600 mt-0.5 shrink-0" />
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-gray-800">{b.nombre}</p>
                              <p className="text-xs text-gray-500 mt-0.5">{b.descripcion}</p>
                              <p className="text-xs text-gray-400 mt-0.5">{b.fecha}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 text-sm text-gray-500 bg-gray-50 rounded-xl px-4 py-3 border border-gray-100 mb-4">
                        <XCircle size={16} className="text-gray-400" />
                        El estudiante no cuenta con beneficios activos para este riesgo en el semestre actual.
                      </div>
                    )}

                    {/* Beneficios disponibles (catálogo) */}
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                      Beneficios institucionales disponibles
                    </p>
                    <div className="space-y-2">
                      {catalogoActivo.map((item) => (
                        <div
                          key={item.nombre}
                          className={`flex items-start gap-3 rounded-xl border px-4 py-3 ${
                            item.disponible
                              ? 'border-green-100 bg-green-50'
                              : 'border-gray-100 bg-gray-50'
                          }`}
                        >
                          {item.disponible
                            ? <CheckCircle2 size={16} className="text-green-500 mt-0.5 shrink-0" />
                            : <XCircle      size={16} className="text-gray-300 mt-0.5 shrink-0" />}
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-gray-800">{item.nombre}</p>
                            <p className="text-xs text-gray-500 mt-0.5">{item.descripcion}</p>
                          </div>
                          {item.disponible && (
                            <span className="ml-auto text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700 border border-green-200 font-medium shrink-0">
                              Activo
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Historial de Beneficios - Timeline */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <h3 className="flex items-center gap-2 text-base font-semibold text-gray-800 mb-5">
              <Gift size={18} className="text-red-500" />
              Historial de Beneficios
            </h3>
            {beneficios.length === 0 ? (
              <p className="text-sm text-gray-400">No registra beneficios asignados.</p>
            ) : (
              <div className="relative pl-7">
                {/* Línea vertical */}
                <div className="absolute left-[17px] top-2 bottom-2 w-0.5 bg-gray-200" />
                {beneficios.map((b) => (
                  <BeneficioTimelineItem key={b.id} beneficio={b} />
                ))}
              </div>
            )}
          </div>
        </div>

        <AccionesGestion mode="riesgos" materiaId={materiaId} estudianteId={estudianteId} baseUrl={isDashboard ? baseUrl : undefined} />
      </div>
    </div>
  );
};

// ─── Variable item ────────────────────────────────────────────────────────────────────────────────
const VariableItem = ({
  nombre, descripcion, valor, referencia, color,
}: {
  nombre: string; descripcion: string;
  valor: string | null; referencia: string; color: string;
}) => (
  <div className="rounded-xl border border-gray-100 bg-gray-50 px-4 py-3">
    <div className="flex items-center justify-between gap-4 flex-wrap">
      <div className="min-w-0">
        <p className="text-sm font-medium text-gray-800">{nombre}</p>
        <p className="text-xs text-gray-500 mt-0.5">{descripcion}</p>
        <p className="text-xs text-gray-400 mt-0.5 italic">{referencia}</p>
      </div>
      <span className={`text-base font-bold shrink-0 ${color}`}>
        {valor ?? <span className="text-gray-300 text-sm font-normal">Sin datos</span>}
      </span>
    </div>
  </div>
);

// ─── Ítem de beneficio en timeline ──────────────────────────────────────────────────────────────────────
const BeneficioTimelineItem = ({ beneficio: b }: { beneficio: Beneficio }) => (
  <div className="relative mb-5 last:mb-0">
    {/* Dot en la línea */}
    <span
      className={`absolute -left-4 top-1.5 w-3 h-3 rounded-full border-2 border-white shadow-sm ${
        b.activo ? 'bg-red-500' : 'bg-gray-300'
      }`}
    />
    {/* Contenido */}
    <div className="rounded-xl border border-gray-100 bg-gray-50 px-4 py-3">
      <div className="flex items-center gap-2 flex-wrap mb-0.5">
        <p className="text-sm font-medium text-gray-800">{b.nombre}</p>
        <span
          className={`text-xs px-2 py-0.5 rounded-full border font-medium ${
            b.activo
              ? 'bg-green-100 text-green-700 border-green-200'
              : 'bg-gray-100 text-gray-500 border-gray-200'
          }`}
        >
          {b.activo ? 'Activo' : 'Finalizado'}
        </span>
        {b.tipoRiesgo && (
          <span className="text-xs px-2 py-0.5 rounded-full bg-red-50 text-red-600 border border-red-100 font-medium">
            {b.tipoRiesgo}
          </span>
        )}
      </div>
      <p className="text-xs text-gray-500">{b.descripcion}</p>
      <p className="text-xs text-gray-400 mt-0.5 flex items-center gap-1">
        <Gift size={11} />{b.fecha}
      </p>
    </div>
  </div>
);

export default RiesgosPage;
