import { useState } from 'react';
import type { ReportFilterParams } from '../types/reportTypes';
import { Card } from '../../../components/ui/Card';
import { Button } from '../../../components/ui/Button';
import { Filter, RotateCcw, Search } from 'lucide-react';

interface Props {
  availableFilters: string[];
  initialFilters: ReportFilterParams;
  onApplyFilters: (filters: ReportFilterParams) => void;
  isLoading?: boolean;
}

const PERIODOS_OPTIONS = [
  { value: '2026-I',  label: '2026-I (Actual)' },
  { value: '2025-II', label: '2025-II' },
  { value: '2025-I',  label: '2025-I' },
  { value: '2024-II', label: '2024-II' },
  { value: '2024-I',  label: '2024-I' },
];

const FACULTADES_OPTIONS = [
  { value: 'ALL', label: 'Todas las facultades' },
  { value: 'INGENIERIA', label: 'Facultad de Ingeniería' },
  { value: 'CIENCIAS_BASICAS', label: 'Facultad de Ciencias Básicas' },
  { value: 'EMPRESARIALES', label: 'Facultad de Ciencias Empresariales' },
  { value: 'SALUD', label: 'Facultad de Ciencias de la Salud' },
];

const PROGRAMAS_OPTIONS = [
  { value: 'ALL', label: 'Todos los programas' },
  { value: '115', label: '115 · Ingeniería de Sistemas' },
  { value: '116', label: '116 · Ingeniería Electrónica' },
  { value: '119', label: '119 · Ingeniería Industrial' },
  { value: '120', label: '120 · Administración de Empresas' },
  { value: '121', label: '121 · Contaduría Pública' },
  { value: '130', label: '130 · Enfermería' },
];

const RIESGO_OPTIONS = [
  { value: 'ALL', label: 'Todos los niveles' },
  { value: 'SIN_RIESGO', label: '🟢 Sin Riesgo' },
  { value: 'LEVE', label: '🟡 Riesgo Leve' },
  { value: 'MODERADO', label: '🟠 Riesgo Moderado' },
  { value: 'CRITICO', label: '🔴 Riesgo Crítico' },
  { value: 'AC012', label: '⚫ AC012 (Matrícula Condicional)' },
];

const ESTADO_OPTIONS = [
  { value: 'ALL', label: 'Todos los estados' },
  { value: 'MATRICULADO', label: 'Matriculado' },
  { value: 'PENDIENTE', label: 'Pendiente' },
  { value: 'APROBADA', label: 'Aprobada' },
  { value: 'RECHAZADA', label: 'Rechazada' },
];

export const ReportFiltersBar = ({
  availableFilters,
  initialFilters,
  onApplyFilters,
  isLoading = false,
}: Props) => {
  const [filters, setFilters] = useState<ReportFilterParams>(initialFilters);

  const handleChange = (key: keyof ReportFilterParams, val: string) => {
    setFilters((prev) => ({ ...prev, [key]: val }));
  };

  const handleReset = () => {
    const resetValues: ReportFilterParams = {
      period: '2026-I',
      faculty: 'ALL',
      program: 'ALL',
      riskLevel: 'ALL',
      status: 'ALL',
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
                value={filters.period ?? '2026-I'}
                onChange={(e) => handleChange('period', e.target.value)}
                className="w-full text-xs bg-gray-50 border border-gray-200 rounded-lg px-2.5 py-2 text-gray-800 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-600"
              >
                {PERIODOS_OPTIONS.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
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
                {FACULTADES_OPTIONS.map((f) => (
                  <option key={f.value} value={f.value}>
                    {f.label}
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
                {PROGRAMAS_OPTIONS.map((p) => (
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
                {RIESGO_OPTIONS.map((r) => (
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
