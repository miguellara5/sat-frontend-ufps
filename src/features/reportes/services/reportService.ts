import { reportApi } from '../../../lib/axios';
import { API_ENDPOINTS } from '../../../config/apiEndpoints';
import type {
  ReportMetadata,
  ReportData,
  ReportFilterParams,
  ExportFormat,
} from '../types/reportTypes';
import {
  MOCK_REPORT_CATALOG,
  MOCK_REPORTS_BY_ID,
  MOCK_DASHBOARD_REPORT,
  buildMockRiskSummaryReport,
} from '../mocks/mockReportsData';
import toast from 'react-hot-toast';

export const reportService = {
  /**
   * Obtiene la lista completa de reportes disponibles en el catálogo de reportes.
   */
  getCatalog: async (): Promise<ReportMetadata[]> => {
    try {
      const response = await reportApi.get<ReportMetadata[]>(
        API_ENDPOINTS.reports.catalog
      );
      if (Array.isArray(response.data) && response.data.length > 0) {
        return response.data;
      }
      return MOCK_REPORT_CATALOG;
    } catch (error) {
      console.warn(
        'Fallo conexión a report-service/catalog, usando catálogo simulado:',
        error
      );
      return MOCK_REPORT_CATALOG;
    }
  },

  /**
   * Genera y obtiene los datos estructurados en widgets para un reporte específico.
   */
  getReport: async (
    reportType: string,
    params?: ReportFilterParams
  ): Promise<ReportData> => {
    try {
      const cleanParams: Record<string, string> = {};
      if (params) {
        Object.entries(params).forEach(([key, val]) => {
          if (val !== undefined && val !== null && val !== '' && val !== 'ALL') {
            cleanParams[key] = String(val);
          }
        });
      }

      const response = await reportApi.get<ReportData>(
        API_ENDPOINTS.reports.byType(reportType),
        { params: cleanParams }
      );
      return response.data;
    } catch (error) {
      const status = (error as { response?: { status?: number } })?.response?.status;
      if (status === 403) {
        throw error;
      }

      console.warn(
        `Fallo al obtener reporte [${reportType}], usando mock fallback:`,
        error
      );

      if (reportType.toLowerCase() === 'risk_summary') {
        return buildMockRiskSummaryReport(params);
      }

      const mockReport =
        MOCK_REPORTS_BY_ID[reportType] ??
        MOCK_REPORTS_BY_ID[reportType.toLowerCase()] ??
        MOCK_DASHBOARD_REPORT;

      // Adaptar subtítulo con filtros actuales si están presentes
      return {
        ...mockReport,
        subtitle: params?.period
          ? `${mockReport.subtitle.split('·')[0]} · Período ${params.period}`
          : mockReport.subtitle,
      };
    }
  },

  /**
   * Exporta el reporte solicitado al formato indicado (pdf o xls) retornando un Blob binario.
   */
  exportReport: async (
    reportType: string,
    format: ExportFormat = 'pdf',
    params?: ReportFilterParams
  ): Promise<{ data: Blob; filename: string }> => {
    const extension = format === 'xls' || format === 'xlsx' ? 'xlsx' : 'pdf';
    const fallbackFilename = `reporte_${reportType}_${params?.period ?? 'actual'}.${extension}`;

    try {
      const cleanParams: Record<string, string> = { format };
      if (params) {
        Object.entries(params).forEach(([key, val]) => {
          if (val !== undefined && val !== null && val !== '' && val !== 'ALL') {
            cleanParams[key] = String(val);
          }
        });
      }

      const response = await reportApi.get(
        API_ENDPOINTS.reports.export(reportType),
        {
          params: cleanParams,
          responseType: 'blob',
        }
      );

      // Intentar extraer el filename del header Content-Disposition si existe
      let filename = fallbackFilename;
      const disposition = response.headers['content-disposition'] as string | undefined;
      if (disposition && disposition.includes('filename=')) {
        const match = disposition.match(/filename="?([^";]+)"?/);
        if (match?.[1]) {
          filename = match[1];
        }
      }

      return { data: response.data as Blob, filename };
    } catch (error) {
      const status = (error as { response?: { status?: number } })?.response?.status;
      if (status === 403) {
        throw error;
      }

      console.warn(
        `Fallo al exportar reporte [${reportType}], generando archivo simulado:`,
        error
      );
      // Fallback offline: generar blob descriptivo legible
      const mockReport =
        reportType.toLowerCase() === 'risk_summary'
          ? buildMockRiskSummaryReport(params)
          : MOCK_REPORTS_BY_ID[reportType] ?? MOCK_DASHBOARD_REPORT;
      const content = `SAT UFPS - REPORTE EXPORTADO\n${mockReport.title}\n${mockReport.subtitle}\nGenerado: ${new Date().toLocaleString()}\nFormato: ${format.toUpperCase()}\n`;
      const blob = new Blob([content], {
        type:
          format === 'pdf'
            ? 'application/pdf'
            : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      return { data: blob, filename: fallbackFilename };
    }
  },

  /**
   * Descarga el archivo del reporte directamente en el navegador del usuario.
   */
  downloadReportFile: async (
    reportType: string,
    format: ExportFormat = 'pdf',
    params?: ReportFilterParams
  ): Promise<void> => {
    const toastId = toast.loading(`Generando archivo ${format.toUpperCase()}...`);
    try {
      const { data, filename } = await reportService.exportReport(
        reportType,
        format,
        params
      );

      const url = window.URL.createObjectURL(data);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      toast.success(`Reporte descargado: ${filename}`, { id: toastId });
    } catch (err) {
      console.error('Error al descargar archivo:', err);
      toast.error('No se pudo descargar el archivo de reporte', { id: toastId });
    }
  },
};

