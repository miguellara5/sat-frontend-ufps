import { useEffect, useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import type {
  ReportData,
  ReportMetadata,
  ReportFilterParams,
  NumericCardWidgetData,
  DonutChartWidgetData,
  BarChartWidgetData,
  TableWidgetData,
} from '../types/reportTypes';
import { reportService } from '../services/reportService';
import { ReportFiltersBar } from '../components/ReportFiltersBar';
import { ReportExportButtons } from '../components/ReportExportButtons';
import { NumericCardWidget } from '../components/widgets/NumericCardWidget';
import { DonutChartWidget } from '../components/widgets/DonutChartWidget';
import { BarChartWidget } from '../components/widgets/BarChartWidget';
import { TableReportWidget } from '../components/widgets/TableReportWidget';
import { Spinner } from '../../../components/ui/Spinner';
import { useAuthStore } from '../../../store/authStore';
import { usePeriodoActual } from '../../shared/hooks/usePeriodoActual';
import { ChevronLeft, Calendar, Clock, AlertCircle } from 'lucide-react';

export const ReportViewerPage = () => {
  const { reportId } = useParams<{ reportId: string }>();
  const user = useAuthStore((s) => s.user);
  const { periodoActual } = usePeriodoActual();

  const isScopedJefeDePlan = useMemo(() => {
    if (!user) return false;
    const activeRol = user.rol?.toUpperCase();
    const roles = (user.roles ?? []).map((r) => r.toUpperCase());
    const hasVicerrector =
      activeRol === 'VICERRECTOR' || roles.includes('VICERRECTOR');
    const hasJefe =
      activeRol === 'JEFE_DE_PLAN' || roles.includes('JEFE_DE_PLAN');
    return hasJefe && !hasVicerrector;
  }, [user]);

  const isRestrictedReport =
    isScopedJefeDePlan && (reportId ?? '').toLowerCase() === 'risk_summary';

  const [metadata, setMetadata] = useState<ReportMetadata | null>(null);
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isFiltering, setIsFiltering] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [currentFilters, setCurrentFilters] = useState<ReportFilterParams>(() => ({
    period: periodoActual,
    faculty: 'ALL',
    program: 'ALL',
    riskLevel: 'ALL',
    status: 'ALL',
    applicantRole: 'ALL',
    studentCode: '',
    daysWithoutAttention: '',
  }));

  // Cargar metadatos del catálogo
  useEffect(() => {
    let isMounted = true;
    reportService.getCatalog().then((cat) => {
      if (!isMounted) return;
      const found = cat.find(
        (c) => c.id.toLowerCase() === (reportId ?? '').toLowerCase()
      );
      if (found) {
        setMetadata(found);
      } else {
        // Fallback básico si no coincide exactamente
        setMetadata({
          id: reportId ?? 'reporte',
          title: `Reporte ${reportId}`,
          description: 'Visualización y exportación de reporte SAT',
          category: 'INSTITUCIONAL',
          supportedFormats: ['pdf', 'xls', 'json'],
          availableFilters: ['period', 'faculty', 'program', 'riskLevel', 'status'],
        });
      }
    });
    return () => {
      isMounted = false;
    };
  }, [reportId]);

  useEffect(() => {
    if (!reportId || isRestrictedReport) return;
    let ignore = false;

    reportService
      .getReport(reportId, currentFilters)
      .then((data) => {
        if (ignore) return;
        setReportData(data);
        setIsLoading(false);
        setIsFiltering(false);
      })
      .catch((err) => {
        if (ignore) return;
        console.error('Error al generar el reporte:', err);
        setError(
          'Ocurrió un error al generar los datos del reporte. Por favor intenta nuevamente.'
        );
        setIsLoading(false);
        setIsFiltering(false);
      });

    return () => {
      ignore = true;
    };
  }, [reportId, currentFilters, isRestrictedReport]);

  const visibleAvailableFilters = useMemo(() => {
    const raw = metadata?.availableFilters ?? [];
    if (!isScopedJefeDePlan) return raw;
    return raw.filter(
      (f) => f.toLowerCase() !== 'program' && f.toLowerCase() !== 'faculty'
    );
  }, [metadata, isScopedJefeDePlan]);

  const handleApplyFilters = (newFilters: ReportFilterParams) => {
    setIsFiltering(true);
    setCurrentFilters(newFilters);
  };

  // Clasificar widgets según su tipo
  const numericWidgets = useMemo(() => {
    if (!reportData) return [];
    return reportData.widgets.filter(
      (w): w is NumericCardWidgetData => w.type === 'numeric_card'
    );
  }, [reportData]);

  const donutWidgets = useMemo(() => {
    if (!reportData) return [];
    return reportData.widgets.filter(
      (w): w is DonutChartWidgetData => w.type === 'donut_chart'
    );
  }, [reportData]);

  const barWidgets = useMemo(() => {
    if (!reportData) return [];
    return reportData.widgets.filter(
      (w): w is BarChartWidgetData => w.type === 'bar_chart'
    );
  }, [reportData]);

  const tableWidgets = useMemo(() => {
    if (!reportData) return [];
    return reportData.widgets.filter(
      (w): w is TableWidgetData => w.type === 'table'
    );
  }, [reportData]);

  if (isRestrictedReport) {
    return (
      <div className="max-w-xl mx-auto mt-12 p-6 bg-white border border-gray-200 rounded-xl shadow-xs text-center space-y-4">
        <AlertCircle size={36} className="mx-auto text-red-600" />
        <h2 className="text-lg font-bold text-gray-900">
          Reporte no disponible para tu rol
        </h2>
        <p className="text-sm text-gray-600">
          El reporte comparativo de riesgo por programa solo está disponible para roles institucionales.
        </p>
        <Link
          to="/reportes"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-white px-4 py-2 rounded-lg"
          style={{ backgroundColor: '#C0392B' }}
        >
          <ChevronLeft size={14} />
          Volver al Catálogo de Reportes
        </Link>
      </div>
    );
  }

  if (reportId && isLoading && !reportData) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3">
        <Spinner size={36} />
        <p className="text-sm text-gray-500 font-medium">
          Generando vista del reporte desde report-service...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-14">
      {/* Top Breadcrumb & Header */}
      <div>
        <Link
          to="/reportes"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-gray-800 mb-3 transition-colors"
        >
          <ChevronLeft size={16} />
          Volver al Catálogo de Reportes
        </Link>

        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-4 border-b border-gray-200">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              {metadata && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider bg-gray-100 text-gray-700 border border-gray-200">
                  {metadata.category}
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
              {reportData?.title ?? metadata?.title ?? `Reporte ${reportId}`}
            </h1>

            {reportData?.subtitle && (
              <p className="text-xs sm:text-sm text-gray-500 mt-1">
                {reportData.subtitle}
              </p>
            )}
          </div>

          {/* Export Action Buttons */}
          <div className="shrink-0 flex items-center">
            <ReportExportButtons
              reportType={reportId ?? 'reporte'}
              supportedFormats={metadata?.supportedFormats ?? ['pdf', 'xls']}
              currentFilters={currentFilters}
            />
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      {metadata && (
        <ReportFiltersBar
          key={reportId}
          reportId={reportId}
          availableFilters={visibleAvailableFilters}
          initialFilters={currentFilters}
          onApplyFilters={handleApplyFilters}
          isLoading={isFiltering}
        />
      )}

      {/* Status & Active Filters Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-gray-50/80 px-4 py-2.5 rounded-xl border border-gray-200/80 text-xs text-gray-600">
        <div className="flex items-center gap-4 flex-wrap">
          {reportData?.generatedAt && (
            <span className="flex items-center gap-1.5 text-gray-500">
              <Clock size={13} />
              Generado: {new Date(reportData.generatedAt).toLocaleString('es-CO', {
                dateStyle: 'medium',
                timeStyle: 'short',
              })}
            </span>
          )}

          {currentFilters.period && (
            <span className="flex items-center gap-1.5 text-gray-500">
              <Calendar size={13} />
              Período: <strong className="text-gray-700">{String(currentFilters.period)}</strong>
            </span>
          )}
        </div>

        {reportData?.filters && reportData.filters.length > 0 && (
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-gray-400 font-medium">Criterios activos:</span>
            {reportData.filters.map((f, i) => (
              <span
                key={i}
                className="bg-white border border-gray-200 px-2 py-0.5 rounded-md text-[11px] font-medium text-gray-700"
              >
                {f.label}: <span className="font-semibold">{f.value}</span>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Error Banner */}
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3 text-red-800 text-xs">
          <AlertCircle size={18} className="shrink-0 text-red-600 mt-0.5" />
          <div>
            <p className="font-bold">Error en la consulta</p>
            <p className="mt-0.5">{error}</p>
          </div>
        </div>
      )}

      {/* Widgets Area */}
      <div className="space-y-6">
        {/* 1. Numeric KPI Cards */}
        {numericWidgets.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {numericWidgets.map((widget) => (
              <NumericCardWidget key={widget.widgetId} widget={widget} />
            ))}
          </div>
        )}

        {/* 2. Charts (Donut and Bar Charts) */}
        {(donutWidgets.length > 0 || barWidgets.length > 0) && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {donutWidgets.map((widget) => (
              <DonutChartWidget key={widget.widgetId} widget={widget} />
            ))}
            {barWidgets.map((widget) => (
              <BarChartWidget key={widget.widgetId} widget={widget} />
            ))}
          </div>
        )}

        {/* 3. Tables */}
        {tableWidgets.length > 0 && (
          <div className="space-y-6">
            {tableWidgets.map((widget) => (
              <TableReportWidget key={widget.widgetId} widget={widget} />
            ))}
          </div>
        )}

        {/* Fallback if no widgets */}
        {reportData && reportData.widgets.length === 0 && (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center text-gray-400">
            No se generaron datos para los filtros especificados.
          </div>
        )}
      </div>
    </div>
  );
};

export default ReportViewerPage;
