import { useMemo, useState } from 'react';
import { useQueries, useQuery } from '@tanstack/react-query';
import {
  AlertTriangle,
  BookOpen,
  ChevronRight,
  Info,
  Layers,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Materia } from '../../materias/types';
import { siaApi } from '../../../lib/axios';
import { API_ENDPOINTS } from '../../../config/apiEndpoints';
import { riesgoService } from '../../alerts/services/riesgoService';
import { Badge } from '../../../components/ui/Badge';
import { useAuthStore } from '../../../store/authStore';
import { usePeriodoActual } from '../../shared/hooks/usePeriodoActual';
import {
  COD_PROGRAMA_JEFE,
  NOMBRE_PROGRAMA_JEFE,
} from '../config/programaJefeDePlan';
import materiasData from '../../materias/mocks/materias.json';

interface CursoSia {
  codCarMat?: string;
  codigo: string;
  nombre: string;
  creditos?: number;
  semestre?: number;
  grupo?: string;
  horario?: string;
  codigoDocente?: string;
  nombreDocente?: string;
  apellidoDocente?: string;
  fuenteDatos?: 'SIA' | 'MOCK' | string | null;
}

interface MateriaConFuente extends Materia {
  semestrePlan: number;
  creditos?: number;
  fuente: 'SIA' | 'SIMULADO';
}

function cursoToMateria(
  c: CursoSia,
  semestreFallback: number,
  codPrograma: string,
  periodoActual: string,
): MateriaConFuente {
  const semestrePlan =
    typeof c.semestre === 'number' && c.semestre > 0 ? c.semestre : semestreFallback;
  const grupo = c.grupo?.trim() || 'A';
  const docenteId = c.codigoDocente?.trim() || 'SIN_DOCENTE';
  const fuenteRaw = (c.fuenteDatos ?? '').toUpperCase();
  const fuente: 'SIA' | 'SIMULADO' = fuenteRaw === 'MOCK' ? 'SIMULADO' : 'SIA';

  return {
    id: `${c.codCarMat || codPrograma}-${c.codigo}-${grupo}`,
    codigo: c.codigo,
    nombre: c.nombre,
    grupo,
    programa: NOMBRE_PROGRAMA_JEFE,
    totalEstudiantes: 0,
    semestre: periodoActual,
    docenteId,
    docenteNombre: c.nombreDocente
      ? `${c.nombreDocente} ${c.apellidoDocente ?? ''}`.trim()
      : undefined,
    semestrePlan,
    creditos: c.creditos,
    fuente,
  };
}

function mockToMateriasConFuente(): MateriaConFuente[] {
  return (materiasData as Materia[]).map((m, idx) => ({
    ...m,
    semestrePlan: (idx % 2) + 1,
    fuente: 'SIMULADO' as const,
  }));
}

export const JefePlanMateriasListPage = () => {
  const programaSesion = useAuthStore((s) => s.user?.programa);
  const codPrograma = programaSesion?.trim() || COD_PROGRAMA_JEFE;
  const { periodoActual } = usePeriodoActual();

  const [semestreSeleccionado, setSemestreSeleccionado] = useState<string>('TODOS');

  const semestresQuery = useQuery({
    queryKey: ['jefe-materias', 'semestres', codPrograma],
    queryFn: async () => {
      const r = await siaApi.get<{ semestres: number }>(
        API_ENDPOINTS.sia.programaSemestres(codPrograma),
      );
      return r.data?.semestres ?? 0;
    },
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  const totalSemestres = semestresQuery.data && semestresQuery.data > 0 ? semestresQuery.data : 0;

  const listaSemestres = useMemo(
    () => Array.from({ length: totalSemestres }, (_, i) => i + 1),
    [totalSemestres],
  );

  const semestresAConsultar = useMemo(() => {
    if (listaSemestres.length === 0) return [];
    if (semestreSeleccionado === 'TODOS') return listaSemestres;
    const num = Number(semestreSeleccionado);
    return Number.isFinite(num) && num > 0 ? [num] : listaSemestres;
  }, [listaSemestres, semestreSeleccionado]);

  const cursosQueries = useQueries({
    queries: semestresAConsultar.map((sem) => ({
      queryKey: ['jefe-materias', 'cursos', codPrograma, sem],
      queryFn: async () => {
        const r = await siaApi.get<CursoSia[]>(
          API_ENDPOINTS.sia.programaSemestreCursos(codPrograma, String(sem)),
        );
        return (r.data ?? []).map((c) => cursoToMateria(c, sem, codPrograma, periodoActual));
      },
      staleTime: 5 * 60 * 1000,
      retry: false,
    })),
  });

  const riesgoQuery = useQuery({
    queryKey: ['jefe-materias', 'riesgo', codPrograma, periodoActual],
    queryFn: () => riesgoService.porPrograma(codPrograma, periodoActual),
    staleTime: 2 * 60 * 1000,
    retry: false,
  });

  const loadingCursos =
    semestresQuery.isLoading || cursosQueries.some((q) => q.isLoading);

  const siaFailed =
    semestresQuery.isError ||
    (cursosQueries.length > 0 && cursosQueries.every((q) => q.isError));

  const cursosDesdeSia = useMemo(() => {
    const items: MateriaConFuente[] = [];
    for (const q of cursosQueries) {
      if (q.data && q.data.length > 0) {
        items.push(...q.data);
      }
    }
    return items;
  }, [cursosQueries]);

  const usandoSimulados =
    !loadingCursos && (siaFailed || (semestresQuery.isSuccess && totalSemestres === 0));

  const materias = useMemo(() => {
    if (usandoSimulados) {
      const fallback = mockToMateriasConFuente();
      if (semestreSeleccionado === 'TODOS') return fallback;
      const semNum = Number(semestreSeleccionado);
      return fallback.filter((m) => m.semestrePlan === semNum);
    }
    return cursosDesdeSia;
  }, [usandoSimulados, cursosDesdeSia, semestreSeleccionado]);

  const porSemestre = useMemo(() => {
    const map = new Map<number, MateriaConFuente[]>();
    materias.forEach((m) => {
      const sem = m.semestrePlan || 1;
      if (!map.has(sem)) map.set(sem, []);
      map.get(sem)!.push(m);
    });
    return Array.from(map.entries()).sort(([a], [b]) => a - b);
  }, [materias]);

  const docentesUnicos = useMemo(() => {
    const set = new Set<string>();
    materias.forEach((m) => {
      if (m.docenteId && m.docenteId !== 'SIN_DOCENTE') set.add(m.docenteId);
    });
    return set.size;
  }, [materias]);

  const riesgoData = riesgoQuery.data ?? null;
  const totalEnRiesgo = riesgoData
    ? riesgoData.semaforo.leve + riesgoData.semaforo.moderado + riesgoData.semaforo.critico
    : 0;

  const opcionesSemestre = useMemo(() => {
    if (listaSemestres.length > 0) return listaSemestres;
    if (usandoSimulados) return [1, 2];
    return [];
  }, [listaSemestres, usandoSimulados]);

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold" style={{ color: '#C0392B' }}>
            Materias del Plan de Estudios
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Programa {codPrograma} · Periodo {periodoActual} · {materias.length} materias
          </p>
        </div>

        <label className="flex items-center gap-2 text-xs font-semibold text-gray-600 self-start sm:self-auto">
          <span>Semestre</span>
          <select
            aria-label="Filtrar por semestre"
            value={semestreSeleccionado}
            onChange={(e) => setSemestreSeleccionado(e.target.value)}
            className="px-3 py-2 rounded-xl text-sm font-semibold border border-gray-200 bg-white text-gray-700 focus:outline-none focus:border-red-300"
          >
            <option value="TODOS">Todos</option>
            {opcionesSemestre.map((sem) => (
              <option key={sem} value={String(sem)}>
                Semestre {sem}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Aviso visible si el SIA falla y se muestran datos simulados */}
      {usandoSimulados && (
        <div
          role="status"
          data-testid="datos-simulados-banner"
          className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-800"
        >
          <AlertTriangle size={16} className="shrink-0 mt-0.5 text-amber-600" />
          <span>
            <strong>Datos simulados:</strong> no se pudo consultar el listado de materias desde el SIA. Se muestran materias de respaldo.
          </span>
        </div>
      )}

      {/* Aclaración permanente sobre docente y grupo simulados */}
      <div className="flex items-start gap-2.5 rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-xs text-gray-600">
        <Info size={15} className="shrink-0 mt-0.5 text-gray-400" />
        <span>
          La asignación de <strong>docente y grupo</strong> se muestra con datos simulados debido a que la vista de docentes en Oracle no está disponible actualmente.
        </span>
      </div>

      {riesgoQuery.isError && (
        <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-xs text-red-700">
          Error backend:{' '}
          {riesgoQuery.error instanceof Error
            ? riesgoQuery.error.message
            : 'No se pudo cargar riesgo del programa'}
        </div>
      )}

      {/* Resumen rápido */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total materias',    value: materias.length,       color: 'bg-blue-50 text-blue-700' },
          { label: 'Semestres',         value: porSemestre.length,    color: 'bg-purple-50 text-purple-700' },
          { label: 'Total estudiantes', value: riesgoData?.total ?? 0, color: 'bg-gray-50 text-gray-700' },
          { label: 'En riesgo',         value: totalEnRiesgo,         color: 'bg-red-50 text-red-700' },
        ].map(({ label, value, color }) => (
          <div key={label} className={`rounded-2xl p-4 ${color} border border-current/10`}>
            <p className="text-2xl font-bold">{value}</p>
            <p className="text-xs font-medium mt-0.5 opacity-80">{label}</p>
          </div>
        ))}
      </div>

      {/* Materias agrupadas por semestre */}
      {loadingCursos ? (
        <div className="flex justify-center py-16 text-gray-400 text-sm">
          Cargando materias del plan...
        </div>
      ) : porSemestre.length === 0 ? (
        <div className="rounded-2xl border border-gray-100 bg-white p-10 text-center text-sm text-gray-400">
          No se encontraron materias para el filtro seleccionado.
        </div>
      ) : (
        <div className="space-y-6">
          {porSemestre.map(([semestre, mats]) => (
            <section
              key={semestre}
              data-testid={`semestre-group-${semestre}`}
              className="space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Layers size={16} className="text-red-600" />
                  <h2 className="text-sm font-semibold text-gray-800">
                    Semestre {semestre}
                  </h2>
                  <span className="text-xs text-gray-400">
                    · {mats.length} {mats.length === 1 ? 'materia' : 'materias'}
                  </span>
                </div>
                {docentesUnicos > 0 && (
                  <span className="text-xs text-gray-400 hidden sm:inline">
                    Docente y grupo simulados
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {mats.map((m) => (
                  <Link
                    key={m.id}
                    to={`/director/materias/${m.id}`}
                    state={{ materia: m }}
                    className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 hover:shadow-md hover:border-red-200 transition-all group"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-1.5">
                          <BookOpen size={15} className="text-gray-400 shrink-0" />
                          <span className="text-xs text-gray-400 font-mono">{m.codigo}</span>
                          <span className="text-xs bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded font-medium">
                            Grupo {m.grupo}
                          </span>
                          <Badge color={m.fuente === 'SIA' ? 'gray' : 'amber'}>
                            {m.fuente}
                          </Badge>
                        </div>
                        <h3 className="text-base font-semibold text-gray-900 group-hover:text-red-700 transition-colors leading-tight">
                          {m.nombre}
                        </h3>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2 text-xs text-gray-500">
                          {typeof m.creditos === 'number' && (
                            <span>{m.creditos} créditos</span>
                          )}
                          <span className="inline-flex items-center gap-1">
                            <Users size={12} />
                            {m.docenteNombre
                              ? m.docenteNombre
                              : m.totalEstudiantes > 0
                                ? `${m.totalEstudiantes} estudiantes`
                                : 'Docente simulado'}
                          </span>
                        </div>
                      </div>
                      <ChevronRight
                        size={18}
                        className="text-gray-300 group-hover:text-red-400 shrink-0 mt-1 transition-colors"
                      />
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
};

export default JefePlanMateriasListPage;
