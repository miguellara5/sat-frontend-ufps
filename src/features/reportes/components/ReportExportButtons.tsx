import { useState } from 'react';
import type { ExportFormat, ReportFilterParams } from '../types/reportTypes';
import { reportService } from '../services/reportService';
import { Button } from '../../../components/ui/Button';
import { FileText, FileSpreadsheet } from 'lucide-react';

interface Props {
  reportType: string;
  supportedFormats?: string[];
  currentFilters?: ReportFilterParams;
}

export const ReportExportButtons = ({
  reportType,
  supportedFormats = ['pdf', 'xls'],
  currentFilters,
}: Props) => {
  const [downloadingFormat, setDownloadingFormat] = useState<ExportFormat | null>(null);

  const handleExport = async (format: ExportFormat) => {
    setDownloadingFormat(format);
    try {
      await reportService.downloadReportFile(reportType, format, currentFilters);
    } finally {
      setDownloadingFormat(null);
    }
  };

  const hasPdf = supportedFormats.includes('pdf');
  const hasXls = supportedFormats.includes('xls') || supportedFormats.includes('xlsx');

  return (
    <div className="flex items-center gap-2">
      {hasPdf && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={downloadingFormat !== null}
          isLoading={downloadingFormat === 'pdf'}
          leftIcon={<FileText size={15} className="text-red-600" />}
          onClick={() => handleExport('pdf')}
          className="text-xs font-semibold hover:border-red-300 hover:text-red-700 transition-colors"
        >
          Descargar PDF
        </Button>
      )}

      {hasXls && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={downloadingFormat !== null}
          isLoading={downloadingFormat === 'xls'}
          leftIcon={<FileSpreadsheet size={15} className="text-emerald-600" />}
          onClick={() => handleExport('xls')}
          className="text-xs font-semibold hover:border-emerald-300 hover:text-emerald-700 transition-colors"
        >
          Descargar Excel
        </Button>
      )}
    </div>
  );
};

