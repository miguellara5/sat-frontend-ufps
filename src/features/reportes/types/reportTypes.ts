export type ReportCategory =
  | 'INSTITUCIONAL'
  | 'ESTUDIANTES'
  | 'PROGRAMAS'
  | 'SEGUIMIENTO'
  | 'BIENESTAR'
  | string;

export interface ReportMetadata {
  id: string;
  title: string;
  description: string;
  category: ReportCategory;
  supportedFormats: string[];
  availableFilters: string[];
}

export interface ReportFilter {
  label: string;
  value: string;
}

export interface NumericCardWidgetData {
  widgetId: string;
  title: string;
  type: 'numeric_card';
  value: number;
  unit: string | null;
}

export interface DonutSlice {
  label: string;
  value: number;
  percentage: number;
  color: string;
}

export interface DonutChartWidgetData {
  widgetId: string;
  title: string;
  type: 'donut_chart';
  total: number;
  centerLabel: string;
  slices: DonutSlice[];
}

export interface BarSeries {
  name: string;
  data: number[];
  color: string;
}

export interface BarChartWidgetData {
  widgetId: string;
  title: string;
  type: 'bar_chart';
  orientation: 'horizontal' | 'vertical' | string;
  stacked: boolean;
  categories: string[];
  series: BarSeries[];
}

export interface TableColumn {
  id: string;
  header: string;
  align: 'left' | 'center' | 'right' | string;
}

export interface TableWidgetData {
  widgetId: string;
  title: string;
  type: 'table';
  columns: TableColumn[];
  rows: Record<string, unknown>[];
}

export type ReportWidget =
  | NumericCardWidgetData
  | DonutChartWidgetData
  | BarChartWidgetData
  | TableWidgetData;

export interface ReportData {
  title: string;
  subtitle: string;
  generatedAt: string | null;
  filters: ReportFilter[];
  widgets: ReportWidget[];
}

export interface ReportFilterParams {
  period?: string;
  faculty?: string;
  program?: string;
  riskLevel?: string;
  status?: string;
  studentCode?: string;
  daysWithoutAttention?: number | string;
  applicantRole?: string;
  course?: string;
  [key: string]: unknown;
}

export type ExportFormat = 'pdf' | 'xls' | 'xlsx' | 'json';
