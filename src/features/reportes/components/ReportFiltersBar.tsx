import { useEffect, useMemo, useState } from 'react';
import type { ReportFilterParams } from '../types/reportTypes';
import {
  riesgoService,
  type FacultadSia,
  type PeriodoSia,
} from '../../alerts/services/riesgoService';
import { Card } from '../../../components/ui/Card';
import { Button } from '../../../components/ui/Button';
import { Filter, RotateCcw, Search } from 'lucide-react';

interface Props {
  reportId?: string;
  availableFilters: string[];
  initialFilters: ReportFilterParams;
  onApplyFilters: (filters: ReportFilterParams) => void;
  isLoading?: boolean;
}

const RIESGO_OPTIONS = [
  { value: 'ALL', label: 'Todos los niveles' },
  { value: 'SIN_RIESGO', label: '🟢 Sin Riesgo' },
  { value: 'LEVE', label: '🟡 Riesgo Leve' },
  { value: 'MODERADO', label: '🟠 Riesgo Moderado' },
  { value: 'CRITICO', label: '🔴 Riesgo Crítico' },
  { value: 'AC012', label: '⚫ AC012 (Matrícula Condicional)' },
];

const UNATTENDED_RIESGO_OPTIONS = [
  { value: 'ALL', label: 'Todos (Moderado, Crítico y AC012)' },
  { value: 'MODERADO', label: '🟠 Riesgo Moderado' },
  { value: 'CRITICO', label: '🔴 Riesgo Crítico' },
  { value: 'AC012', label: '⚫ AC012 (Matrícula Condicional)' },
];

const ESTADO_OPTIONS = [
  { value: 'ALL', label: 'Todos los estados' },
  { value: 'SIN_ATENDER', label: 'Sin atender' },
  { value: 'EN_REVISION', label: 'En revisión' },
  { value: 'NOTIFICADO_PARA_CITA', label: 'Notificado para cita' },
  { value: 'ATENDIDO', label: 'Atendido' },
  { value: 'RECHAZADO', label: 'Rechazado' },
];

const ROL_SOLICITANTE_OPTIONS = [
  { value: 'ALL', label: 'Todos los roles' },
  { value: 'DOCENTE', label: 'Docente' },
  { value: 'JEFE_DE_PLAN', label: 'Jefe de plan' },
  { value: 'PSICOLOGO', label: 'Psicólogo' },
  { value: 'MEDICO', label: 'Médico' },
  { value: 'SISTEMA', label: 'Sistema' },
];

export const ReportFiltersBar = ({
  reportId,
  availableFilters,
  initialFilters,
  onApplyFilters,
  isLoading = false,
}: Props) => {
  const [filters, setFilters] = useState<ReportFilterParams>(initialFilters);
  const [facultades, setFacultades] = useState<FacultadSia[]>([]);
  const [periodos, setPeriodos] = useState<PeriodoSia[]>([]);

  const needsFacultyOrProgram =
    availableFilters.includes('faculty') || availableFilters.includes('program');

  useEffect(() => {
    let isMounted = true;
    const facultadesPromise = needsFacultyOrProgram
      ? riesgoService.getFacultades()
      : Promise.resolve<FacultadSia[]>([]);

    Promise.all([facultadesPromise, riesgoService.getPeriodos()])
      .then(([facs, pers]) => {
        if (!isMounted) return;
        setFacultades(facs);
        setPeriodos(pers);
      })
      .catch((err) => {
        console.warn('Error al cargar opciones dinámicas desde SIA:', err);
      });

    return () => {
      isMounted = false;
    };
  }, [needsFacultyOrProgram]);

  const filteredProgramas = useMemo(() => {
    if (!filters.faculty || filters.faculty === 'ALL') {
      const all: { value: string; label: string; facultyId: string }[] = [];
      facultades.forEach((fac) => {
        fac.programas.forEach((prog) => {
          all.push({
            value: prog.codigo,
            label: `${prog.codigo} · ${prog.nombre}`,
            facultyId: fac.id,
          });
        });
      });
      return all;
    }
    const fac = facultades.find((f) => f.id === filters.faculty);
    if (!fac) return [];
    return fac.programas.map((prog) => ({
      value: prog.codigo,
      label: `${prog.codigo} · ${prog.nombre}`,
      facultyId: fac.id,
    }));
  }, [facultades, filters.faculty]);

  const handleChange = (key: keyof ReportFilterParams, val: string) => {
    setFilters((prev) => {
      const next = { ...prev, [key]: val };
      // Si cambia la facultad y el programa seleccionado no pertenece a esa facultad, resetear a 'ALL'
      if (key === 'faculty' && val !== 'ALL') {
        const fac = facultades.find((f) => f.id === val);
        const existsInFaculty = fac?.programas.some((p) => p.codigo === prev.program);
        if (!existsInFaculty) {
          next.program = 'ALL';
        }
      }
      return next;
    });
  };

  const handleReset = () => {
    const activePeriod =
      periodos.find((p) => p.esActual)?.id ?? (periodos[0]?.id ?? '2026-I');
    const resetValues: ReportFilterParams = {
      period: activePeriod,
      faculty: 'ALL',
      program: 'ALL',
      riskLevel: 'ALL',
      status: 'ALL',
      applicantRole: 'ALL',
      studentCode: '',
      daysWithoutAttention: '',
    };
    setFilters(resetValues);
    onApplyFilters(resetValues);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onApplyFilters(filters);
  };

  return (
    <Card className="p-4 sm:p-5 border border-gray-100 shadow-xs mb-6">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-gray-100">
          <span className="text-xs font-bold uppercase tracking-wider text-gray-500 flex items-center gap-2">
            <Filter size={15} style={{ color: '#C0392B' }} />
            Opciones de Filtrado
          </span>
          <button
            type="button"
            onClick={handleReset}
            className="text-xs text-gray-500 hover:text-gray-800 flex items-center gap-1 transition-colors"
          >
            <RotateCcw size={12} />
            Restablecer
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {/* Periodo */}
          {availableFilters.includes('period') && (
            <div>
              <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                Período Académico
              </label>
              <select
                value={
                  filters.period ??
                  (periodos.find((p) => p.esActual)?.id ?? '2026-I')
                }
                onChange={(e) => handleChange('period', e.target.value)}
                className="w-full text-xs bg-gray-50 border border-gray-200 rounded-lg px-2.5 py-2 text-gray-800 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-600"
              >
                {periodos.length > 0 ? (
                  periodos.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nombre}
                    </option>
                  ))
                ) : (
                  <option value={filters.period ?? '2026-I'}>
                    {filters.period ?? '2026-I'}
                  </option>
                )}
              </select>
            </div>
          )}

          {/* Facultad */}
          {availableFilters.includes('faculty') && (
            <div>
              <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                Facultad
              </label>
              <select
                value={filters.faculty ?? 'ALL'}
                onChange={(e) => handleChange('faculty', e.target.value)}
                className="w-full text-xs bg-gray-50 border border-gray-200 rounded-lg px-2.5 py-2 text-gray-800 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-600"
              >
                <option value="ALL">Todas las facultades</option>
                {facultades.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.nombre}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Programa */}
          {availableFilters.includes('program') && (
            <div>
              <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                Programa Académico
              </label>
              <select
                value={filters.program ?? 'ALL'}
                onChange={(e) => handleChange('program', e.target.value)}
                className="w-full text-xs bg-gray-50 border border-gray-200 rounded-lg px-2.5 py-2 text-gray-800 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-600"
              >
                <option value="ALL">Todos los programas</option>
                {filteredProgramas.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Nivel de Riesgo */}
          {availableFilters.includes('riskLevel') && (
            <div>
              <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                Nivel de Riesgo
              </label>
              <select
                value={filters.riskLevel ?? 'ALL'}
                onChange={(e) => handleChange('riskLevel', e.target.value)}
                className="w-full text-xs bg-gray-50 border border-gray-200 rounded-lg px-2.5 py-2 text-gray-800 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-600"
              >
                {(reportId?.toLowerCase() === 'unattended_risk'
                  ? UNATTENDED_RIESGO_OPTIONS
                  : RIESGO_OPTIONS
                ).map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Estado */}
          {availableFilters.includes('status') && (
            <div>
              <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                Estado
              </label>
              <select
                value={filters.status ?? 'ALL'}
                onChange={(e) => handleChange('status', e.target.value)}
                className="w-full text-xs bg-gray-50 border border-gray-200 rounded-lg px-2.5 py-2 text-gray-800 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-600"
              >
                {ESTADO_OPTIONS.map((st) => (
                  <option key={st.value} value={st.value}>
                    {st.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Rol Solicitante */}
          {availableFilters.includes('applicantRole') && (
            <div>
              <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                Rol Solicitante
              </label>
              <select
                value={filters.applicantRole ?? 'ALL'}
                onChange={(e) => handleChange('applicantRole', e.target.value)}
                className="w-full text-xs bg-gray-50 border border-gray-200 rounded-lg px-2.5 py-2 text-gray-800 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-600"
              >
                {ROL_SOLICITANTE_OPTIONS.map((role) => (
                  <option key={role.value} value={role.value}>
                    {role.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Código Estudiante */}
          {availableFilters.includes('studentCode') && (
            <div>
              <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                Código de Estudiante
              </label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Ej: 1151901"
                  value={String(filters.studentCode ?? '')}
                  onChange={(e) => handleChange('studentCode', e.target.value)}
                  className="w-full text-xs bg-gray-50 border border-gray-200 rounded-lg pl-3 pr-8 py-2 text-gray-800 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-600"
                />
                <Search
                  size={14}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400"
                />
              </div>
            </div>
          )}

          {/* Días sin atención */}
          {availableFilters.includes('daysWithoutAttention') && (
            <div>
              <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                Días sin atención (mínimo)
              </label>
              <input
                type="number"
                placeholder="Ej: 30"
                min="0"
                value={String(filters.daysWithoutAttention ?? '')}
                onChange={(e) =>
                  handleChange('daysWithoutAttention', e.target.value)
                }
                className="w-full text-xs bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-600"
              />
            </div>
          )}
        </div>

        <div className="flex justify-end pt-2">
          <Button
            type="submit"
            size="sm"
            isLoading={isLoading}
            className="text-white font-bold px-5"
            style={{ backgroundColor: '#C0392B' }}
          >
            Aplicar Filtros
          </Button>
        </div>
      </form>
    </Card>
  );
};
