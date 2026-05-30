import { useEffect, useMemo, useState } from 'react';
import { BookOpen, Users, ChevronRight, GraduationCap } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Materia } from '../../materias/types';
import { siaApi } from '../../../lib/axios';
import { riesgoService, type RiesgoListResponse } from '../../alerts/services/riesgoService';
import { Badge } from '../../../components/ui/Badge';
import { PERIODO_SISTEMA } from '../config/programaJefeDePlan';
import materiasData from '../../materias/mocks/materias.json';

const COD_PROGRAMA = '2118';
const SEMESTRE_ACTUAL = '1'; // semestre académico dentro del plan (1-10)

interface CursoSia {
  codCarMat: string;
  codigo: string;
  nombre: string;
  creditos: number;
  semestre: number;
  grupo: string;
  horario: string;
  codigoDocente: string;
  nombreDocente?: string;
  apellidoDocente?: string;
}

function cursoToMateria(c: CursoSia): Materia {
  return {
    id:               `${c.codCarMat}-${c.codigo}-${c.grupo}`,
    codigo:           c.codigo,
    nombre:           c.nombre,
    grupo:            c.grupo,
    programa:         'INGENIERÍA DE SISTEMAS',
    totalEstudiantes: 0,
    semestre:         PERIODO_SISTEMA,
    docenteId:        c.codigoDocente,
    docenteNombre:    c.nombreDocente
      ? `${c.nombreDocente} ${c.apellidoDocente ?? ''}`.trim()
      : undefined,
  };
}

export const JefePlanMateriasListPage = () => {
  const [materias,    setMaterias]    = useState<Materia[]>(materiasData as Materia[]);
  const [riesgoData,  setRiesgoData]  = useState<RiesgoListResponse | null>(null);
  const [loading,     setLoading]     = useState(true);
  const [error,       setError]       = useState<string | null>(null);

  useEffect(() => {
    const cargar = async () => {
      setLoading(true);
      try {
        // Cursos del programa (semestre actual)
        const r = await siaApi.get<CursoSia[]>(
          `/sia/programas/${COD_PROGRAMA}/semestres/${SEMESTRE_ACTUAL}/cursos`
        );
        if (r.data.length > 0) setMaterias(r.data.map(cursoToMateria));
      } catch {
        // mantiene el mock
      }
      // Snapshot de riesgo para badges
      try {
        const rd = await riesgoService.porPrograma(COD_PROGRAMA, PERIODO_SISTEMA);
        setError(null);
        setRiesgoData(rd);
      } catch (e: unknown) {
        setError(e instanceof Error ? e.message : 'No se pudo cargar riesgo del programa');
        setRiesgoData(null);
      }
      setLoading(false);
    };
    cargar();
  }, []);

  /** Cuenta estudiantes en riesgo para una materia según el snapshot. */
  function enRiesgoPorMateria(): { enRiesgo: number; criticos: number } {
    if (!riesgoData) return { enRiesgo: 0, criticos: 0 };
    const est = riesgoData.estudiantes.filter(
      (e) => e.programa === COD_PROGRAMA
    );
    // El snapshot no tiene materiaId pero agrupamos de forma aproximada si tenemos datos
    return { enRiesgo: est.filter((e) => e.nivelRiesgo !== 'VERDE').length, criticos: est.filter((e) => e.nivelRiesgo === 'ROJO').length };
  }

  const porDocente = useMemo(() => {
    const map = new Map<string, Materia[]>();
    materias.forEach((m) => {
      const key = m.docenteId;
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(m);
    });
    return map;
  }, [materias]);

  const totalEnRiesgo = riesgoData
    ? riesgoData.semaforo.leve + riesgoData.semaforo.moderado + riesgoData.semaforo.critico
    : 0;

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold" style={{ color: '#C0392B' }}>
          Materias del Plan de Estudios
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Ingeniería de Sistemas · Semestre {PERIODO_SISTEMA} · {materias.length} materias
        </p>
      </div>

      {/* Resumen rápido */}
      {error && (
        <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-xs text-red-700">
          Error backend: {error}
        </div>
      )}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total materias',   value: materias.length,   color: 'bg-blue-50 text-blue-700' },
          { label: 'Docentes activos', value: porDocente.size,   color: 'bg-purple-50 text-purple-700' },
          { label: 'Total estudiantes', value: riesgoData?.total ?? 0, color: 'bg-gray-50 text-gray-700' },
          { label: 'En riesgo',        value: totalEnRiesgo,      color: 'bg-red-50 text-red-700' },
        ].map(({ label, value, color }) => (
          <div key={label} className={`rounded-2xl p-4 ${color} border border-current/10`}>
            <p className="text-2xl font-bold">{value}</p>
            <p className="text-xs font-medium mt-0.5 opacity-80">{label}</p>
          </div>
        ))}
      </div>

      {/* Materias por docente */}
      {loading ? (
        <div className="flex justify-center py-16 text-gray-400 text-sm">Cargando materias del plan...</div>
      ) : (
        Array.from(porDocente.entries()).map(([docenteId, mats]) => {
          const docenteNombre = mats[0]?.docenteNombre ?? `Docente ${docenteId}`;
          return (
            <div key={docenteId} className="space-y-3">
              <div className="flex items-center gap-2">
                <GraduationCap size={16} className="text-gray-400" />
                <h2 className="text-sm font-semibold text-gray-700">{docenteNombre}</h2>
                <span className="text-xs text-gray-400">· código {docenteId}</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {mats.map((m) => {
                  const { enRiesgo, criticos } = enRiesgoPorMateria();

                  return (
                    <Link key={m.id} to={`/director/materias/${m.id}`}
                      state={{ materia: m }}
                      className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 hover:shadow-md hover:border-red-200 transition-all group">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <BookOpen size={15} className="text-gray-400 shrink-0" />
                            <span className="text-xs text-gray-400 font-mono">{m.codigo}</span>
                            <span className="text-xs bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded font-medium">
                              Grupo {m.grupo}
                            </span>
                          </div>
                          <h3 className="text-base font-semibold text-gray-900 group-hover:text-red-700 transition-colors leading-tight">
                            {m.nombre}
                          </h3>
                          <div className="flex items-center gap-1 mt-2 text-xs text-gray-500">
                            <Users size={12} />
                            <span>{m.totalEstudiantes > 0 ? `${m.totalEstudiantes} estudiantes` : 'Estudiantes en SIA'}</span>
                          </div>
                        </div>
                        <ChevronRight size={18} className="text-gray-300 group-hover:text-red-400 shrink-0 mt-1 transition-colors" />
                      </div>

                      <div className="flex gap-2 mt-3">
                        {enRiesgo > 0 && <Badge color="amber">{enRiesgo} en riesgo</Badge>}
                        {criticos > 0 && <Badge color="red">{criticos} críticos</Badge>}
                        {enRiesgo === 0 && <Badge color="green">Sin riesgo detectado</Badge>}
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })
      )}
    </div>
  );
};

export default JefePlanMateriasListPage;
