import { useEffect, useState, useMemo } from 'react';
import type {
  ReportMetadata,
  ReportData,
  NumericCardWidgetData,
  DonutChartWidgetData,
  BarChartWidgetData,
} from '../types/reportTypes';
import { reportService } from '../services/reportService';
import { ReportCard } from '../components/ReportCard';
import { ReportExportButtons } from '../components/ReportExportButtons';
import { NumericCardWidget } from '../components/widgets/NumericCardWidget';
import { DonutChartWidget } from '../components/widgets/DonutChartWidget';
import { BarChartWidget } from '../components/widgets/BarChartWidget';
import { Spinner } from '../../../components/ui/Spinner';
import { useAuthStore } from '../../../store/authStore';
import { usePeriodoActual } from '../../shared/hooks/usePeriodoActual';
import {
  FileText,
  Search,
  RefreshCw,
  LayoutDashboard,
  Layers,
} from 'lucide-react';

export const ReportesDashboardPage = () => {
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

  const [catalog, setCatalog] = useState<ReportMetadata[]>([]);
  const [dashboardData, setDashboardData] = useState<ReportData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Filters for catalog
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('TODOS');

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      const [catList, dashReport] = await Promise.all([
        reportService.getCatalog(),
        reportService.getReport('dashboard'),
      ]);
      setCatalog(catList);
      setDashboardData(dashReport);
    } catch (err) {
      console.error('Error al actualizar datos del módulo de reportes:', err);
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    let ignore = false;
    Promise.all([
      reportService.getCatalog(),
      reportService.getReport('dashboard'),
    ])
      .then(([catList, dashReport]) => {
        if (ignore) return;
        setCatalog(catList);
        setDashboardData(dashReport);
        setIsLoading(false);
      })
      .catch((err) => {
        if (ignore) return;
        console.error('Error al cargar datos del módulo de reportes:', err);
        setIsLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, []);

  // Reportes disponibles (el dashboard institucional se presenta como vista principal, no como reporte del catálogo)
  const availableReports = useMemo(() => {
    return catalog.filter((rep) => {
      const id = rep.id.toLowerCase();
      if (id === 'dashboard') return false;
      if (isScopedJefeDePlan && id === 'risk_summary') return false;
      return true;
    });
  }, [catalog, isScopedJefeDePlan]);

  // Categorías presentes en los reportes disponibles
  const categories = useMemo(() => {
    const set = new Set<string>();
    availableReports.forEach((item) => {
      if (item.category) set.add(item.category);
    });
    return ['TODOS', ...Array.from(set)];
  }, [availableReports]);

  // Filtrado de tarjetas de reporte
  const filteredCatalog = useMemo(() => {
    return availableReports.filter((rep) => {
      const matchesCategory =
        selectedCategory === 'TODOS' || rep.category === selectedCategory;
      const matchesSearch =
        !searchTerm.trim() ||
        rep.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        rep.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        rep.id.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [availableReports, selectedCategory, searchTerm]);

  // Separar widgets del dashboard para la vista superior
  const kpiWidgets = useMemo(() => {
    if (!dashboardData) return [];
    return dashboardData.widgets.filter(
      (w): w is NumericCardWidgetData => w.type === 'numeric_card'
    );
  }, [dashboardData]);

  const distributionWidget = useMemo(() => {
    if (!dashboardData) return null;
    return dashboardData.widgets.find(
      (w): w is DonutChartWidgetData => w.type === 'donut_chart'
    ) ?? null;
  }, [dashboardData]);

  const barWidget = useMemo(() => {
    if (!dashboardData) return null;
    return dashboardData.widgets.find(
      (w): w is BarChartWidgetData =>
        w.type === 'bar_chart' &&
        w.widgetId !== 'applications_by_status' &&
        (!isScopedJefeDePlan || w.widgetId !== 'risk_by_program')
    ) ?? null;
  }, [dashboardData, isScopedJefeDePlan]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3">
        <Spinner size={36} />
        <p className="text-sm text-gray-500 font-medium">
          Cargando catálogo y métricas de reportes SAT...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 pb-4 border-b border-gray-200">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
            Reportes e Indicadores SAT
          </h1>
          <p className="text-sm text-gray-500 mt-1 max-w-2xl">
            Visualización analítica, semáforo de riesgo y generación de reportes oficiales de deserción y seguimiento académico de la UFPS.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={isRefreshing}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 hover:text-gray-900 transition-colors shadow-xs disabled:opacity-50"
        >
          <RefreshCw size={14} className={isRefreshing ? 'animate-spin' : ''} />
          {isRefreshing ? 'Actualizando...' : 'Actualizar métricas'}
        </button>
      </div>

      {/* Seccion 1: Métricas y KPIs Consolidados */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-2">
            <LayoutDashboard size={18} style={{ color: '#C0392B' }} />
            <h2 className="text-lg font-bold text-gray-800">
              Dashboard Institucional · Métricas Clave
            </h2>
            <span className="text-xs text-gray-400 font-normal ml-1">
              · Período {periodoActual}
            </span>
          </div>

          <ReportExportButtons
            reportType="dashboard"
            supportedFormats={['pdf', 'xls']}
          />
        </div>

        {/* KPI Cards Grid */}
        {kpiWidgets.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {kpiWidgets.map((widget) => (
              <NumericCardWidget key={widget.widgetId} widget={widget} />
            ))}
          </div>
        )}

        {/* Highlighted Charts */}
        {(distributionWidget || barWidget) && (
          <div
            className={`grid grid-cols-1 ${
              distributionWidget && barWidget ? 'lg:grid-cols-2' : ''
            } gap-6 pt-2`}
          >
            {distributionWidget && (
              <DonutChartWidget widget={distributionWidget} />
            )}
            {barWidget && <BarChartWidget widget={barWidget} />}
          </div>
        )}
      </section>

      {/* Seccion 2: Catálogo de Reportes Disponibles */}
      <section className="space-y-5 pt-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-2">
            <Layers size={18} style={{ color: '#C0392B' }} />
            <div>
              <h2 className="text-lg font-bold text-gray-800">
                Catálogo de Reportes Disponibles
              </h2>
              <p className="text-xs text-gray-500">
                Selecciona un reporte para configurar sus filtros, visualizar la información y exportar en PDF o Excel.
              </p>
            </div>
          </div>

          {/* Quick search input */}
          <div className="relative w-full md:w-72">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              placeholder="Buscar reporte por título o clave..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-600 transition-all shadow-xs"
            />
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {categories.map((cat) => {
            const isActive = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-red-700 text-white shadow-xs'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
                style={isActive ? { backgroundColor: '#C0392B' } : {}}
              >
                {cat === 'TODOS' ? 'Todos los reportes' : cat}
              </button>
            );
          })}
        </div>

        {/* Report Cards Grid */}
        {filteredCatalog.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredCatalog.map((report) => (
              <ReportCard key={report.id} report={report} />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
            <FileText size={36} className="mx-auto text-gray-300 mb-3" />
            <h3 className="text-sm font-bold text-gray-700">
              No se encontraron reportes
            </h3>
            <p className="text-xs text-gray-400 mt-1 max-w-sm mx-auto">
              No hay reportes que coincidan con la búsqueda o la categoría seleccionada. Intenta cambiar los criterios de búsqueda.
            </p>
          </div>
        )}
      </section>
    </div>
  );
};

export default ReportesDashboardPage;
