import { useState, useEffect } from 'react';
import { useParams, Link, Navigate, useLocation } from 'react-router-dom';
import { ChevronLeft, AlertTriangle, Shield, Gift, TrendingUp } from 'lucide-react';
import { EstudianteCard }  from '../components/EstudianteCard';
import { AccionesGestion } from '../components/AccionesGestion';
import { getEstudianteDetalle, getRiesgos } from '../services/estudianteService';
import { riesgoService, type EstudianteRiesgoSnapshot } from '../../alerts/services/riesgoService';
import { siaDocenteService } from '../services/siaDocenteService';
import { useAuthStore } from '../../../store/authStore';
import type { TipoRiesgo, NivelIndicador, Beneficio, NivelRiesgo } from '../types';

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
  if (s.nivelRiesgo === 'ROJO')    return 'Crítico';
  if (s.nivelRiesgo === 'NARANJA') return 'Moderado';
  if (s.nivelRiesgo === 'AMARILLO') return 'Leve';
  return 'Sin riesgo';
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export const RiesgosPage = () => {
  const { materiaId, estudianteId } = useParams<{ materiaId: string; estudianteId: string }>();
  const location = useLocation();
  const user = useAuthStore((s) => s.user);
  const [activeTab, setActiveTab] = useState<TipoRiesgo>('Académico');
  const [snapshot, setSnapshot] = useState<EstudianteRiesgoSnapshot | null>(null);

  const isDirector = location.pathname.startsWith('/director/');

  useEffect(() => {
    if (!estudianteId) return;

    const resolveAndFetch = async (): Promise<ReturnType<typeof riesgoService.porPrograma> extends Promise<infer T> ? T : never> => {
      if (isDirector) {
        return riesgoService.porPrograma('2118', PERIODO);
      }
      if (!user?.username) return Promise.resolve(null);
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
      const found = resp.estudiantes.find(
        (e) => e.codigoEstudiante === estudianteId || e.documento === estudianteId,
      );
      if (found) setSnapshot(found);
    }).catch(() => {});
  }, [estudianteId, user?.username, isDirector]);

  const navState = location.state as { nombres?: string; apellidos?: string; codigo?: string; nivelRiesgo?: NivelRiesgo } | null;

  if (!materiaId || !estudianteId) return <Navigate to="/materias" replace />;

  const estudiante = getEstudianteDetalle(estudianteId, navState ?? undefined);
  if (!estudiante) return <Navigate to={`/materias/${materiaId}`} replace />;

  // Indicadores base (deterministas para tipos sin backend)
  const { indicadores: indicadoresMock, beneficios } = getRiesgos(estudianteId);

  // Sobrescribir el indicador académico con datos reales del snapshot si están disponibles
  const indicadores = snapshot
    ? indicadoresMock.map((ind) => {
        if (ind.tipo !== 'Académico') return ind;
        const nivelReal = nivelFromSnapshot(snapshot);
        return {
          ...ind,
          nivel: nivelReal,
          descripcion:
            nivelReal === 'Crítico'
              ? 'Riesgo crítico: promedio muy bajo. Requiere intervención inmediata.'
              : nivelReal === 'Moderado'
              ? 'Riesgo moderado: indicadores académicos por debajo del umbral esperado.'
              : nivelReal === 'Leve'
              ? 'Riesgo leve o matriculado en AC012. Se recomienda seguimiento preventivo.'
              : 'Sin riesgo académico identificado en el periodo actual.',
        };
      })
    : indicadoresMock;

  const activo = indicadores.find((i) => i.tipo === activeTab)!;
  const backUrl = isDirector
    ? `/director/materias/${materiaId}/estudiante/${estudianteId}`
    : `/materias/${materiaId}/estudiante/${estudianteId}`;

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

          {/* Datos reales del snapshot (si disponible) */}
          {snapshot && (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex items-center gap-4">
              <div className="flex items-center gap-2 text-sm">
                <TrendingUp size={16} className="text-gray-400" />
                <span className="text-gray-500 font-medium">Promedio periodo {snapshot.periodo}:</span>
                <span className={`font-bold ${
                  snapshot.promedio >= 4.0 ? 'text-green-600' :
                  snapshot.promedio >= 3.0 ? 'text-yellow-600' : 'text-red-600'
                }`}>{snapshot.promedio.toFixed(2)}</span>
              </div>
              {snapshot.esAc012 && (
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-gray-200 text-gray-700">
                  AC012
                </span>
              )}
              <span className="text-xs text-gray-400 ml-auto">Datos del sistema de alertas</span>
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
              {/* Estado del indicador */}
              <div>
                <h4 className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3">
                  <AlertTriangle size={16} className="text-red-500" />
                  Estado del Indicador
                </h4>
                <div className="flex items-start gap-3 flex-wrap">
                  <span className={`text-sm font-semibold px-3 py-1.5 rounded-xl border ${badgeStyle(activo.nivel)}`}>
                    {activo.nivel}
                  </span>
                  <p className="text-sm text-gray-600 pt-1">{activo.descripcion}</p>
                </div>
              </div>

              {/* Factores */}
              {activo.factores.length > 0 ? (
                <div>
                  <h4 className="text-sm font-semibold text-gray-700 mb-3">
                    Factores de Riesgo {activo.tipo}
                  </h4>
                  <div className="space-y-2">
                    {activo.factores.map((f) => (
                      <div
                        key={f.nombre}
                        className="rounded-xl border border-gray-100 bg-gray-50 px-4 py-3"
                      >
                        <p className="text-sm font-medium text-gray-800">{f.nombre}</p>
                        <p className="text-xs text-gray-500 mt-0.5">{f.descripcion}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-sm text-green-600 bg-green-50 rounded-xl px-4 py-3 border border-green-100">
                  <Shield size={16} />
                  No se identificaron factores de riesgo en esta categoría.
                </div>
              )}
            </div>
          </div>

          {/* Historial de Beneficios */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <h3 className="flex items-center gap-2 text-base font-semibold text-gray-800 mb-4">
              <Gift size={18} className="text-red-500" />
              Historial de Beneficios
            </h3>
            {beneficios.length === 0 ? (
              <p className="text-sm text-gray-400">No registra beneficios asignados.</p>
            ) : (
              <div className="space-y-3">
                {beneficios.map((b) => (
                  <BeneficioItem key={b.id} beneficio={b} />
                ))}
              </div>
            )}
          </div>
        </div>

        <AccionesGestion mode="riesgos" materiaId={materiaId} estudianteId={estudianteId} />
      </div>
    </div>
  );
};

// ─── Ítem de beneficio ────────────────────────────────────────────────────────
const BeneficioItem = ({ beneficio: b }: { beneficio: Beneficio }) => (
  <div className="flex items-start gap-4 rounded-xl border border-gray-100 bg-gray-50 px-4 py-3">
    <span className={`w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 ${b.activo ? 'bg-green-500' : 'bg-gray-300'}`} />
    <div className="min-w-0">
      <div className="flex items-center gap-2 flex-wrap">
        <p className="text-sm font-medium text-gray-800">{b.nombre}</p>
        <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${b.activo ? 'bg-green-100 text-green-700 border-green-200' : 'bg-gray-100 text-gray-500 border-gray-200'}`}>
          {b.activo ? 'Activo' : 'Finalizado'}
        </span>
      </div>
      <p className="text-xs text-gray-500 mt-0.5">{b.descripcion}</p>
      <p className="text-xs text-gray-400 mt-0.5">{b.fecha}</p>
    </div>
  </div>
);

export default RiesgosPage;
