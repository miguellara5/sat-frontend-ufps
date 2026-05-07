import { ChevronRight, UserPlus, Clock, CheckCircle2, XCircle } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { usePostulacionEstudiante } from '../../../store/postulacionesStore';
import type { EstadoPostulacion, NivelRiesgo } from '../types';

export type ModoAcciones = 'datos' | 'asignaturas' | 'riesgos' | 'postular' | 'bitacora';

interface Props {
  mode: ModoAcciones;
  materiaId: string;
  estudianteId: string;
  /** Override del prefijo de ruta. Si no se pasa, se detecta automáticamente desde la URL. */
  baseUrl?: string;
  /** Fuerza el estado "ya postulado" desde el padre (datos de MongoDB). Evita la consulta al store local. */
  yaPostulado?: boolean;
}

const ESTADO_CONFIG: Record<EstadoPostulacion, { label: string; color: string; Icon: React.ElementType }> = {
  PENDIENTE: { label: 'Pendiente de aprobación', color: 'text-amber-600 bg-amber-50 border-amber-200', Icon: Clock },
  APROBADA:  { label: 'Postulación aprobada',    color: 'text-green-700 bg-green-50 border-green-200', Icon: CheckCircle2 },
  RECHAZADA: { label: 'Postulación rechazada',   color: 'text-red-700  bg-red-50  border-red-200',    Icon: XCircle },
};

export const AccionesGestion = ({ mode, materiaId, estudianteId, baseUrl: baseUrlProp, yaPostulado: yaPostuladoProp }: Props) => {
  const navigate    = useNavigate();
  const location    = useLocation();
  const navState    = location.state as { nombres?: string; apellidos?: string; codigo?: string; nivelRiesgo?: NivelRiesgo } | null;

  // Detecta si estamos dentro del flujo del director para construir las URLs correctas
  const isDirector  = location.pathname.startsWith('/director/');
  const url = baseUrlProp
    ?? (isDirector
      ? `/director/materias/${materiaId}/estudiante/${estudianteId}`
      : `/materias/${materiaId}/estudiante/${estudianteId}`);

  // Si el padre pasa yaPostulado (desde MongoDB), usarlo; sino, fallback al store local
  const storePostulacion = usePostulacionEstudiante(estudianteId, materiaId);
  const yaPostulado = yaPostuladoProp ?? !!storePostulacion;
  const estadoCfg   = storePostulacion ? ESTADO_CONFIG[storePostulacion.estado] : null;
  const enPostular  = mode === 'postular';

  // Links de navegación según la vista activa (se muestran todas excepto la actual)
  const LINKS: Record<ModoAcciones, Array<{ label: string; path: string }>> = {
    datos:       [{ label: 'Riesgos',              path: `${url}/riesgos`          },
                  { label: 'Perfil Académico',      path: `${url}/perfil-academico` },
                  { label: 'Bitácora',              path: `${url}/bitacora`         }],
    asignaturas: [{ label: 'Datos del Estudiante',  path: url                       },
                  { label: 'Riesgos',               path: `${url}/riesgos`          },
                  { label: 'Bitácora',              path: `${url}/bitacora`         }],
    riesgos:     [{ label: 'Datos del Estudiante',  path: url                       },
                  { label: 'Perfil Académico',      path: `${url}/perfil-academico` },
                  { label: 'Bitácora',              path: `${url}/bitacora`         }],
    bitacora:    [{ label: 'Datos del Estudiante',  path: url                       },
                  { label: 'Riesgos',               path: `${url}/riesgos`          },
                  { label: 'Perfil Académico',      path: `${url}/perfil-academico` }],
    postular:    [{ label: 'Datos del Estudiante',  path: url                       },
                  { label: 'Riesgos',               path: `${url}/riesgos`          },
                  { label: 'Perfil Académico',      path: `${url}/perfil-academico` },
                  { label: 'Bitácora',              path: `${url}/bitacora`         }],
  };

  return (
    <aside className="w-72 shrink-0">
      <div className="bg-red-50 rounded-2xl border border-red-100 p-5 sticky top-6 space-y-4">
        <h3 className="text-sm font-semibold text-gray-800">Acciones de Gestión</h3>

        {/* Estado de postulación (si existe) */}
        {estadoCfg && storePostulacion && (
          <div className={`rounded-xl border px-3 py-3 flex items-start gap-2 ${estadoCfg.color}`}>
            <estadoCfg.Icon size={15} className="mt-0.5 shrink-0" />
            <div>
              <p className="text-xs font-semibold leading-tight">{estadoCfg.label}</p>
              <p className="text-xs mt-0.5 opacity-80">{storePostulacion.categoria}</p>
              {storePostulacion.observacion && (
                <p className="text-xs mt-1 italic opacity-70">"{storePostulacion.observacion}"</p>
              )}
            </div>
          </div>
        )}

        {/* Botón Postular (en todas las vistas excepto la de postular) */}
        {!enPostular && (
          <button
            onClick={() => !yaPostulado && navigate(`${url}/postular`, { state: navState })}
            disabled={yaPostulado}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-white text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ backgroundColor: '#C0392B' }}
            onMouseEnter={(e) => { if (!yaPostulado) e.currentTarget.style.backgroundColor = '#a93226'; }}
            onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#C0392B'; }}
          >
            <UserPlus size={16} />
            {yaPostulado ? 'Ya postulado' : 'Postular Estudiante'}
          </button>
        )}

        {/* Links de navegación */}
        {LINKS[mode].map(({ label, path }) => (
          <ActionLink key={path} label={label} onClick={() => navigate(path, { state: navState })} />
        ))}
      </div>
    </aside>
  );
};

const ActionLink = ({ label, onClick }: { label: string; onClick: () => void }) => (
  <button
    type="button"
    onClick={onClick}
    className="w-full flex items-center justify-between py-2.5 px-1 border-b border-red-100 last:border-0 text-sm text-gray-700 hover:text-red-600 transition-colors group"
  >
    <span>{label}</span>
    <ChevronRight size={15} className="text-gray-400 group-hover:text-red-500 transition-colors" />
  </button>
);

export default AccionesGestion;
