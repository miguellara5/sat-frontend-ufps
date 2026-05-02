import { useEffect, useState } from 'react';
import { GraduationCap, RefreshCw } from 'lucide-react';
import type { EstudianteMateria } from '../../materias/types';
import { RiskSummaryCards } from '../../materias/components/RiskSummaryCards';
import { DirectorProgramaEstudiantesTable } from '../components/DirectorProgramaEstudiantesTable';
import { riesgoService, type RiesgoListResponse } from '../../alerts/services/riesgoService';
import {
  NOMBRE_PROGRAMA_DIRECTOR,
  PERIODO_SISTEMA,
  PERIODOS_PROGRAMA,
  type PeriodoPrograma,
} from '../config/programaDirector';

// Código de carrera de Ingeniería de Sistemas en el SIA
const COD_PROGRAMA = '2118';

/** Convierte un EstudianteRiesgoSnapshot al tipo local EstudianteMateria para reutilizar tablas. */
function snapshotToEstudianteMateria(s: RiesgoListResponse['estudiantes'][0]): EstudianteMateria {
  const nivelMap: Record<string, EstudianteMateria['nivelRiesgo']> = {
    ROJO:     'Crítico',
    NARANJA:  'Moderado',
    AMARILLO: 'Leve',
    VERDE:    null,
  };
  return {
    id:          s.codigoEstudiante,
    codigo:      s.codigoEstudiante,
    nombres:     s.nombre,
    apellidos:   s.apellido,
    nivelRiesgo: s.esAc012 ? 'AC012' : (nivelMap[s.nivelRiesgo] ?? null),
    materiaId:   s.programa,
  };
}

export const DirectorHomePage = () => {
  const [periodo,   setPeriodo]   = useState<PeriodoPrograma>(PERIODO_SISTEMA);
  const [riesgoData, setRiesgoData] = useState<RiesgoListResponse | null>(null);
  const [loading,   setLoading]   = useState(false);
  const [usandoMock, setUsandoMock] = useState(false);

  const cargarRiesgo = async (p: string) => {
    setLoading(true);
    // Primero disparar sync para que el snapshot esté actualizado
    await riesgoService.sync(COD_PROGRAMA, p);
    const data = await riesgoService.porPrograma(COD_PROGRAMA, p);
    if (data) {
      setRiesgoData(data);
      setUsandoMock(false);
    } else {
      setUsandoMock(true);
    }
    setLoading(false);
  };

  useEffect(() => { cargarRiesgo(periodo); }, [periodo]); // eslint-disable-line react-hooks/exhaustive-deps

  const estudiantes: EstudianteMateria[] = riesgoData
    ? riesgoData.estudiantes.map(snapshotToEstudianteMateria)
    : [];

  const counts = riesgoData
    ? {
        total:    riesgoData.total,
        leve:     riesgoData.semaforo.leve,
        moderado: riesgoData.semaforo.moderado,
        critico:  riesgoData.semaforo.critico,
        ac012:    riesgoData.estudiantes.filter((e) => e.esAc012).length,
      }
    : { total: 0, leve: 0, moderado: 0, critico: 0, ac012: 0 };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold" style={{ color: '#C0392B' }}>
            Inicio — Plan de estudios
          </h1>
          <p className="text-sm text-gray-500 mt-1 flex items-center gap-2 flex-wrap">
            <GraduationCap size={16} className="text-gray-400 shrink-0" />
            <span className="font-medium text-gray-700">{NOMBRE_PROGRAMA_DIRECTOR}</span>
            <span className="text-gray-300">·</span>
            <span>Semáforo de riesgo del programa</span>
          </p>
          {usandoMock && (
            <p className="text-xs text-amber-600 mt-1">
              No se pudo conectar al servicio de alertas. Los datos pueden estar desactualizados.
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={() => cargarRiesgo(periodo)}
          disabled={loading}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-gray-200 text-sm text-gray-500 hover:border-red-300 hover:text-red-600 transition-colors disabled:opacity-50 self-start"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          Sincronizar
        </button>
      </div>

      {/* Períodos académicos del programa */}
      <div>
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Período académico</p>
        <div className="flex flex-wrap gap-2">
          {PERIODOS_PROGRAMA.map((p) => {
            const active = periodo === p;
            return (
              <button
                key={p}
                type="button"
                onClick={() => setPeriodo(p)}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all border-2 ${
                  active
                    ? 'text-white border-transparent shadow-sm'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-red-200'
                }`}
                style={active ? { backgroundColor: '#C0392B' } : {}}
              >
                {p}
                {p === PERIODO_SISTEMA && (
                  <span className={`ml-1.5 text-[10px] font-bold uppercase ${active ? 'text-white/90' : 'text-gray-400'}`}>
                    (actual)
                  </span>
                )}
              </button>
            );
          })}
        </div>
        <p className="text-xs text-gray-400 mt-2">
          La vista inicia en el período de funcionamiento del sistema ({PERIODO_SISTEMA}). Cambie de período para ver el histórico.
        </p>
      </div>

      <div>
        <h2 className="text-sm font-semibold text-gray-700 mb-3">Resumen de riesgo en el programa · {periodo}</h2>
        <RiskSummaryCards counts={counts} />
      </div>

      <div>
        <h2 className="text-sm font-semibold text-gray-700 mb-3">Estudiantes del programa en {periodo}</h2>
        {loading ? (
          <div className="flex justify-center py-16 text-gray-400 text-sm">Cargando datos del programa...</div>
        ) : (
          <DirectorProgramaEstudiantesTable
            estudiantes={estudiantes}
            materias={[]}
            periodoLabel={periodo}
          />
        )}
      </div>
    </div>
  );
};
      <div>
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Período académico</p>
        <div className="flex flex-wrap gap-2">
          {PERIODOS_PROGRAMA.map((p) => {
            const active = periodo === p;
            return (
              <button
                key={p}
                type="button"
                onClick={() => setPeriodo(p)}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all border-2 ${
                  active
                    ? 'text-white border-transparent shadow-sm'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-red-200'
                }`}
                style={active ? { backgroundColor: '#C0392B' } : {}}
              >
                {p}
                {p === PERIODO_SISTEMA && (
                  <span className={`ml-1.5 text-[10px] font-bold uppercase ${active ? 'text-white/90' : 'text-gray-400'}`}>
                    (actual)
                  </span>
                )}
              </button>
            );
          })}
        </div>
        <p className="text-xs text-gray-400 mt-2">
          La vista inicia en el período de funcionamiento del sistema ({PERIODO_SISTEMA}). Cambie de período para ver el histórico.
        </p>
      </div>

      <div>
        <h2 className="text-sm font-semibold text-gray-700 mb-3">Resumen de riesgo en el programa · {periodo}</h2>
        <RiskSummaryCards counts={counts} />
      </div>

      <div>
        <h2 className="text-sm font-semibold text-gray-700 mb-3">Estudiantes del programa en {periodo}</h2>
        {loading ? (
          <div className="flex justify-center py-16 text-gray-400 text-sm">Cargando datos del programa...</div>
        ) : (
          <DirectorProgramaEstudiantesTable
            estudiantes={estudiantes}
            materias={[]}
            periodoLabel={periodo}
          />
        )}
      </div>
    </div>
  );
};

export default DirectorHomePage;
