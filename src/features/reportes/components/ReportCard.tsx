import { Link } from 'react-router-dom';
import type { ReportMetadata } from '../types/reportTypes';
import { Card } from '../../../components/ui/Card';
import { FileText, ArrowRight, Filter, Download } from 'lucide-react';

interface Props {
  report: ReportMetadata;
}

const CATEGORY_STYLES: Record<string, { badge: string; border: string }> = {
  INSTITUCIONAL: { badge: 'bg-purple-100 text-purple-800 border-purple-200', border: 'border-l-purple-500' },
  ESTUDIANTES:   { badge: 'bg-blue-100 text-blue-800 border-blue-200', border: 'border-l-blue-500' },
  PROGRAMAS:     { badge: 'bg-indigo-100 text-indigo-800 border-indigo-200', border: 'border-l-indigo-500' },
  SEGUIMIENTO:   { badge: 'bg-amber-100 text-amber-800 border-amber-200', border: 'border-l-amber-500' },
  BIENESTAR:     { badge: 'bg-emerald-100 text-emerald-800 border-emerald-200', border: 'border-l-emerald-500' },
};

const FILTER_LABELS: Record<string, string> = {
  period: 'Período',
  faculty: 'Facultad',
  program: 'Programa',
  riskLevel: 'Nivel de riesgo',
  status: 'Estado',
  studentCode: 'Cód. Estudiante',
  daysWithoutAttention: 'Días sin atención',
  comparar_con: 'Comparación',
  applicantRole: 'Rol solicitante',
};

export const ReportCard = ({ report }: Props) => {
  const categoryStyle =
    CATEGORY_STYLES[report.category] ?? {
      badge: 'bg-gray-100 text-gray-800 border-gray-200',
      border: 'border-l-gray-400',
    };

  return (
    <Card className={`p-6 border border-gray-100 border-l-4 ${categoryStyle.border} flex flex-col justify-between hover:shadow-lg transition-all duration-200`}>
      <div>
        <div className="flex items-center justify-between gap-3 mb-3">
          <span
            className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider border ${categoryStyle.badge}`}
          >
            {report.category}
          </span>
          <div className="flex items-center gap-1.5 text-gray-400 text-xs">
            <Download size={13} />
            <span className="uppercase font-medium">
              {report.supportedFormats.filter((f) => f !== 'json').join(' · ')}
            </span>
          </div>
        </div>

        <h3 className="text-base font-bold text-gray-900 group-hover:text-red-700 transition-colors line-clamp-1">
          {report.title}
        </h3>

        <p className="text-xs text-gray-500 mt-2 line-clamp-2 leading-relaxed">
          {report.description}
        </p>

        {/* Filter tags */}
        {report.availableFilters.length > 0 && (
          <div className="mt-4 pt-3 border-t border-gray-50 flex items-center flex-wrap gap-1.5">
            <span className="text-[11px] font-medium text-gray-400 flex items-center gap-1 mr-1">
              <Filter size={12} /> Filtros:
            </span>
            {report.availableFilters.map((f) => (
              <span
                key={f}
                className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded-md font-medium"
              >
                {FILTER_LABELS[f] ?? f}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="mt-6 pt-3 border-t border-gray-100 flex items-center justify-between">
        <span className="text-xs font-semibold text-gray-400 flex items-center gap-1.5">
          <FileText size={15} /> ID: {report.id}
        </span>

        <Link
          to={`/reportes/${report.id}`}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-red-600 hover:text-red-700 group transition-colors"
          style={{ color: '#C0392B' }}
        >
          <span>Visualizar reporte</span>
          <ArrowRight
            size={14}
            className="group-hover:translate-x-1 transition-transform"
          />
        </Link>
      </div>
    </Card>
  );
};

