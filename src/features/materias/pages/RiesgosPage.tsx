import { useState } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { ChevronLeft, AlertTriangle, Shield, Gift } from 'lucide-react';
import { EstudianteCard }  from '../components/EstudianteCard';
import { AccionesGestion } from '../components/AccionesGestion';
import { getEstudianteDetalle, getRiesgos } from '../services/estudianteService';
import type { TipoRiesgo, NivelIndicador, IndicadorRiesgo, Beneficio } from '../types';

// ─── Helpers de color ─────────────────────────────────────────────────────────
const TIPOS: TipoRiesgo[] = ['Académico', 'Económico', 'Individual', 'Institucional'];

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

// ─── Page ─────────────────────────────────────────────────────────────────────
export const RiesgosPage = () => {
  const { materiaId, estudianteId } = useParams<{ materiaId: string; estudianteId: string }>();
  const [activeTab, setActiveTab] = useState<TipoRiesgo>('Académico');

  if (!materiaId || !estudianteId) return <Navigate to="/materias" replace />;

  const estudiante = getEstudianteDetalle(estudianteId);
  if (!estudiante) return <Navigate to={`/materias/${materiaId}`} replace />;

  const { indicadores, beneficios } = getRiesgos(estudianteId);
  const activo = indicadores.find((i) => i.tipo === activeTab)!;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Back */}
      <Link
        to={`/materias/${materiaId}/estudiante/${estudianteId}`}
        className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors"
      >
        <ChevronLeft size={16} />
        Volver a datos del estudiante
      </Link>

      {/* Body */}
      <div className="flex gap-6 items-start">
        <div className="flex-1 min-w-0 space-y-5">
          <EstudianteCard estudiante={estudiante} />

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
