import type {
  ReportMetadata,
  ReportData,
  ReportFilterParams,
} from '../types/reportTypes';

export const MOCK_REPORT_CATALOG: ReportMetadata[] = [
  {
    id: 'risk_students',
    title: 'Listado de Priorización de Riesgo Académico',
    description: 'Listado nominal de estudiantes clasificados por nivel de riesgo (IRD / AC012) y ordenados por promedio para intervención prioritaria.',
    category: 'ESTUDIANTES',
    supportedFormats: ['json', 'xls', 'pdf'],
    availableFilters: ['period', 'program', 'riskLevel', 'status'],
  },
  {
    id: 'risk_summary',
    title: 'R2 · Resumen de riesgo por programa y período',
    description: 'Distribución de estudiantes por nivel de riesgo (incluyendo AC012) e indicadores de riesgo alto por programa académico.',
    category: 'PROGRAMAS',
    supportedFormats: ['json', 'xls', 'pdf'],
    availableFilters: ['period', 'faculty', 'program', 'comparar_con'],
  },
  {
    id: 'student_timeline',
    title: 'R6 · Trazabilidad de actividades de seguimiento',
    description: 'Línea de tiempo cronológica por estudiante con bitácoras, intervenciones y postulaciones a bienestar (RF-09).',
    category: 'SEGUIMIENTO',
    supportedFormats: ['json', 'xls', 'pdf'],
    availableFilters: ['studentCode', 'period'],
  },
  {
    id: 'unattended_risk',
    title: 'R8 · Estudiantes en riesgo sin seguimiento',
    description: 'Estudiantes en nivel de riesgo moderado o crítico sin intervenciones de seguimiento en los últimos días para atención urgente.',
    category: 'SEGUIMIENTO',
    supportedFormats: ['json', 'xls', 'pdf'],
    availableFilters: ['program', 'riskLevel', 'daysWithoutAttention', 'period'],
  },
  {
    id: 'welfare_applications',
    title: 'R9 · R10 · Postulaciones a bienestar',
    description: 'Métricas de gestión, embudo de estados y listado nominal de postulaciones a programas de bienestar universitario.',
    category: 'BIENESTAR',
    supportedFormats: ['json', 'xls', 'pdf'],
    availableFilters: ['program', 'status', 'applicantRole', 'period'],
  },
];

export const MOCK_DASHBOARD_REPORT: ReportData = {
  title: 'Dashboard de riesgo institucional',
  subtitle: 'Vista Vicerrector · Período 2026-I',
  generatedAt: new Date().toISOString(),
  filters: [
    { label: 'Período', value: '2026-I' },
    { label: 'Facultad', value: 'Todas' },
    { label: 'Programa', value: 'Todos' },
    { label: 'Nivel de riesgo', value: 'Todos' },
  ],
  widgets: [
    {
      widgetId: 'dropout_rate',
      title: 'Tasa de deserción proyectada',
      type: 'numeric_card',
      value: 4.8,
      unit: '%',
    },
    {
      widgetId: 'followup_coverage',
      title: 'Cobertura de seguimiento',
      type: 'numeric_card',
      value: 68.5,
      unit: '%',
    },
    {
      widgetId: 'days_to_first_intervention',
      title: 'Días a primera intervención',
      type: 'numeric_card',
      value: 5.2,
      unit: 'días',
    },
    {
      widgetId: 'unattended_nominations',
      title: 'Postulaciones sin atender',
      type: 'numeric_card',
      value: 14,
      unit: null,
    },
    {
      widgetId: 'risk_distribution',
      title: 'Distribución por nivel de riesgo',
      type: 'donut_chart',
      total: 1250,
      centerLabel: '1,250',
      slices: [
        { label: 'Sin riesgo', value: 680, percentage: 54.4, color: '#16a34a' },
        { label: 'Riesgo Leve', value: 290, percentage: 23.2, color: '#eab308' },
        { label: 'Riesgo Moderado', value: 165, percentage: 13.2, color: '#f97316' },
        { label: 'Riesgo Crítico', value: 85, percentage: 6.8, color: '#dc2626' },
        { label: 'AC012 (Condicional)', value: 30, percentage: 2.4, color: '#111827' },
      ],
    },
    {
      widgetId: 'risk_by_program',
      title: 'Distribución de riesgo por programa',
      type: 'bar_chart',
      orientation: 'horizontal',
      stacked: true,
      categories: [
        'Ingeniería de Sistemas',
        'Ingeniería Electrónica',
        'Ingeniería Industrial',
        'Administración de Empresas',
        'Contaduría Pública',
        'Enfermería',
      ],
      series: [
        { name: 'Sin Riesgo', data: [180, 120, 140, 110, 80, 50], color: '#16a34a' },
        { name: 'Riesgo Leve', data: [65, 45, 55, 50, 45, 30], color: '#eab308' },
        { name: 'Riesgo Moderado', data: [40, 30, 35, 25, 20, 15], color: '#f97316' },
        { name: 'Riesgo Crítico', data: [20, 15, 18, 12, 10, 10], color: '#dc2626' },
        { name: 'AC012', data: [8, 5, 6, 4, 4, 3], color: '#111827' },
      ],
    },
    {
      widgetId: 'applications_by_status',
      title: 'Postulaciones a bienestar por estado',
      type: 'bar_chart',
      orientation: 'vertical',
      stacked: false,
      categories: ['Pendientes', 'Aprobadas', 'En Proceso', 'Rechazadas'],
      series: [
        { name: 'Postulaciones', data: [14, 42, 28, 9], color: '#C0392B' },
      ],
    },
    {
      widgetId: 'binnacle_by_role',
      title: 'Intervenciones de bitácora por rol',
      type: 'bar_chart',
      orientation: 'horizontal',
      stacked: false,
      categories: ['Psicólogo', 'Docente', 'Jefe de plan', 'Médico'],
      series: [
        { name: 'Intervenciones', data: [142, 98, 76, 54], color: '#1e3a8a' },
      ],
    },
    {
      widgetId: 'red_risk_unattended_students',
      title: 'Estudiantes en Riesgo Crítico sin seguimiento reciente',
      type: 'table',
      columns: [
        { id: 'student', header: 'Estudiante', align: 'left' },
        { id: 'studentCode', header: 'Código', align: 'center' },
        { id: 'program', header: 'Programa', align: 'left' },
        { id: 'average', header: 'Promedio', align: 'right' },
        { id: 'daysWithoutAttention', header: 'Días sin atención', align: 'right' },
      ],
      rows: [
        {
          student: 'Carlos Andrés Mendoza Silva',
          studentCode: '1151901',
          program: 'Ingeniería de Sistemas',
          average: '2.1',
          daysWithoutAttention: 45,
        },
        {
          student: 'Laura Sofía Gómez Peña',
          studentCode: '1151944',
          program: 'Ingeniería Industrial',
          average: '2.3',
          daysWithoutAttention: 38,
        },
        {
          student: 'Diego Fernando Rangel Rojas',
          studentCode: '1151820',
          program: 'Ingeniería Electrónica',
          average: '1.9',
          daysWithoutAttention: 35,
        },
        {
          student: 'Valentina Martínez Duarte',
          studentCode: '1152011',
          program: 'Administración de Empresas',
          average: '2.4',
          daysWithoutAttention: 32,
        },
        {
          student: 'Juan Camilo Pérez Morales',
          studentCode: '1151755',
          program: 'Contaduría Pública',
          average: '2.2',
          daysWithoutAttention: 31,
        },
      ],
    },
  ],
};

export const MOCK_RISK_STUDENTS_REPORT: ReportData = {
  title: 'Listado de Priorización de Riesgo Académico',
  subtitle: 'Estudiantes ordenados por rendimiento académico y condición de alerta · Período 2026-I',
  generatedAt: new Date().toISOString(),
  filters: [
    { label: 'Período', value: '2026-I' },
    { label: 'Programa', value: 'Todos' },
    { label: 'Nivel de riesgo', value: 'Todos' },
    { label: 'Estado de matrícula', value: 'Matriculado' },
  ],
  widgets: [
    {
      widgetId: 'risk_students_table',
      title: '7 estudiantes · ordenado por promedio ascendente',
      type: 'table',
      columns: [
        { id: 'codigo', header: 'Código', align: 'center' },
        { id: 'nombre', header: 'Nombre', align: 'left' },
        { id: 'programa', header: 'Programa', align: 'left' },
        { id: 'promedio', header: 'Promedio', align: 'right' },
        { id: 'nivel', header: 'Nivel de Riesgo', align: 'center' },
        { id: 'matricula', header: 'Matrícula', align: 'center' },
      ],
      rows: [
        {
          codigo: '1151820',
          nombre: 'Diego Fernando Rangel Rojas',
          programa: 'Ingeniería Electrónica',
          promedio: '1.9',
          nivel: 'Riesgo Crítico',
          matricula: 'Matriculado',
        },
        {
          codigo: '1151901',
          nombre: 'Carlos Andrés Mendoza Silva',
          programa: 'Ingeniería de Sistemas',
          promedio: '2.1',
          nivel: 'AC012',
          matricula: 'Condicional',
        },
        {
          codigo: '1151755',
          nombre: 'Juan Camilo Pérez Morales',
          programa: 'Contaduría Pública',
          promedio: '2.2',
          nivel: 'Riesgo Crítico',
          matricula: 'Matriculado',
        },
        {
          codigo: '1151944',
          nombre: 'Laura Sofía Gómez Peña',
          programa: 'Ingeniería Industrial',
          promedio: '2.3',
          nivel: 'Riesgo Moderado',
          matricula: 'Matriculado',
        },
        {
          codigo: '1152011',
          nombre: 'Valentina Martínez Duarte',
          programa: 'Administración de Empresas',
          promedio: '2.4',
          nivel: 'Riesgo Moderado',
          matricula: 'Matriculado',
        },
        {
          codigo: '1152099',
          nombre: 'Santiago Vargas Leal',
          programa: 'Ingeniería de Sistemas',
          promedio: '3.1',
          nivel: 'Riesgo Leve',
          matricula: 'Matriculado',
        },
        {
          codigo: '1152150',
          nombre: 'Ana María Flórez Jaimes',
          programa: 'Enfermería',
          promedio: '3.9',
          nivel: 'Sin riesgo',
          matricula: 'Matriculado',
        },
      ],
    },
  ],
};

interface ProgramSeedData {
  code: string;
  name: string;
  facultyId: string;
  facultyName: string;
  total: number;
  verde: number;
  amarillo: number;
  naranja: number;
  rojo: number;
  ac012: number;
  promedio: string;
}

const PROGRAM_SEEDS: ProgramSeedData[] = [
  {
    code: '2118',
    name: 'Ingeniería de Sistemas',
    facultyId: 'FING',
    facultyName: 'Facultad de Ingenierías',
    total: 313,
    verde: 180,
    amarillo: 65,
    naranja: 40,
    rojo: 20,
    ac012: 8,
    promedio: '3.6',
  },
  {
    code: '2119',
    name: 'Ingeniería Electrónica',
    facultyId: 'FING',
    facultyName: 'Facultad de Ingenierías',
    total: 215,
    verde: 120,
    amarillo: 45,
    naranja: 30,
    rojo: 15,
    ac012: 5,
    promedio: '3.5',
  },
  {
    code: '2120',
    name: 'Ingeniería Industrial',
    facultyId: 'FING',
    facultyName: 'Facultad de Ingenierías',
    total: 254,
    verde: 140,
    amarillo: 55,
    naranja: 35,
    rojo: 18,
    ac012: 6,
    promedio: '3.5',
  },
  {
    code: '2121',
    name: 'Ingeniería de Minas',
    facultyId: 'FING',
    facultyName: 'Facultad de Ingenierías',
    total: 180,
    verde: 95,
    amarillo: 40,
    naranja: 25,
    rojo: 15,
    ac012: 5,
    promedio: '3.4',
  },
  {
    code: '2116',
    name: 'Administración de Empresas',
    facultyId: 'FCEA',
    facultyName: 'Facultad de Ciencias Económicas y Administrativas',
    total: 201,
    verde: 110,
    amarillo: 50,
    naranja: 25,
    rojo: 12,
    ac012: 4,
    promedio: '3.7',
  },
  {
    code: '2117',
    name: 'Contaduría Pública',
    facultyId: 'FCEA',
    facultyName: 'Facultad de Ciencias Económicas y Administrativas',
    total: 159,
    verde: 80,
    amarillo: 45,
    naranja: 20,
    rojo: 10,
    ac012: 4,
    promedio: '3.4',
  },
];

export const buildMockRiskSummaryReport = (params?: ReportFilterParams): ReportData => {
  const period = params?.period ?? '2026-I';
  const facultyParam = params?.faculty ?? 'ALL';
  const programParam = params?.program ?? 'ALL';

  let filtered = [...PROGRAM_SEEDS];

  // Filtro por facultad
  if (facultyParam && facultyParam !== 'ALL' && facultyParam !== 'TODAS') {
    const cleanFac = facultyParam.toUpperCase();
    filtered = filtered.filter((p) => {
      if (cleanFac === 'FING' || cleanFac.includes('INGENIER')) {
        return p.facultyId === 'FING';
      }
      if (cleanFac === 'FCEA' || cleanFac.includes('ECONOM') || cleanFac.includes('EMPRESAR')) {
        return p.facultyId === 'FCEA';
      }
      return p.facultyId === cleanFac || p.facultyName.toUpperCase().includes(cleanFac);
    });
  }

  // Filtro por programa
  if (programParam && programParam !== 'ALL' && programParam !== 'TODOS') {
    const cleanProg = programParam.toLowerCase();
    filtered = filtered.filter((p) => {
      const matchLegacy =
        (cleanProg === '115' && p.code === '2118') ||
        (cleanProg === '116' && p.code === '2119') ||
        (cleanProg === '119' && p.code === '2120') ||
        (cleanProg === '120' && p.code === '2116') ||
        (cleanProg === '121' && p.code === '2117');
      return p.code === cleanProg || p.name.toLowerCase().includes(cleanProg) || matchLegacy;
    });
  }

  // Modificador histórico para períodos anteriores para reflejar datos dinámicos
  const periodMultiplier = period.includes('2025-II')
    ? 0.92
    : period.includes('2025-I')
    ? 0.88
    : period.includes('2024')
    ? 0.82
    : 1.0;

  const categories = filtered.map((p) => p.name);
  const verdeData = filtered.map((p) => Math.round(p.verde * periodMultiplier));
  const amarilloData = filtered.map((p) => Math.round(p.amarillo * periodMultiplier));
  const naranjaData = filtered.map((p) => Math.round(p.naranja * periodMultiplier));
  const rojoData = filtered.map((p) => Math.round(p.rojo * periodMultiplier));
  const ac012Data = filtered.map((p) => Math.round(p.ac012 * periodMultiplier));

  const rows = filtered.map((p, idx) => {
    const verde = verdeData[idx];
    const amarillo = amarilloData[idx];
    const naranja = naranjaData[idx];
    const rojo = rojoData[idx];
    const ac012 = ac012Data[idx];
    const total = verde + amarillo + naranja + rojo + ac012;
    const altoRiesgoPct = total > 0 ? Math.round(((naranja + rojo) * 100) / total) : 0;

    return {
      programa: p.name,
      total,
      verde: total > 0 ? `${Math.round((verde * 100) / total)}%` : '0%',
      amarillo: total > 0 ? `${Math.round((amarillo * 100) / total)}%` : '0%',
      naranja: total > 0 ? `${Math.round((naranja * 100) / total)}%` : '0%',
      rojo: total > 0 ? `${Math.round((rojo * 100) / total)}%` : '0%',
      ac012: total > 0 ? `${Math.round((ac012 * 100) / total)}%` : '0%',
      promedio: p.promedio,
      riesgoAlto: `${altoRiesgoPct}%`,
    };
  });

  const facultyLabel =
    facultyParam === 'FING' || facultyParam.toUpperCase().includes('INGENIER')
      ? 'Facultad de Ingenierías'
      : facultyParam === 'FCEA' || facultyParam.toUpperCase().includes('EMPRESAR') || facultyParam.toUpperCase().includes('ECONOM')
      ? 'Facultad de Ciencias Económicas y Administrativas'
      : facultyParam === 'ALL'
      ? 'Todas'
      : facultyParam;

  const programLabel =
    programParam === 'ALL'
      ? 'Todos'
      : filtered.length === 1
      ? filtered[0].name
      : programParam;

  let subtitle = `Distribución y porcentaje de riesgo por programa · Período ${period}`;
  if (facultyLabel !== 'Todas') {
    subtitle += ` · Facultad: ${facultyLabel}`;
  }

  return {
    title: 'R2 · Resumen de riesgo por programa y período',
    subtitle,
    generatedAt: new Date().toISOString(),
    filters: [
      { label: 'Período', value: period },
      { label: 'Facultad', value: facultyLabel },
      { label: 'Programa', value: programLabel },
    ],
    widgets: [
      {
        widgetId: 'program_risk_chart',
        title: 'Distribución acumulada por programa académico',
        type: 'bar_chart',
        orientation: 'horizontal',
        stacked: true,
        categories,
        series: [
          { name: 'Sin Riesgo', data: verdeData, color: '#16a34a' },
          { name: 'Riesgo Leve', data: amarilloData, color: '#eab308' },
          { name: 'Riesgo Moderado', data: naranjaData, color: '#f97316' },
          { name: 'Riesgo Crítico', data: rojoData, color: '#dc2626' },
          { name: 'AC012', data: ac012Data, color: '#111827' },
        ],
      },
      {
        widgetId: 'program_risk_summary_table',
        title: 'Resumen consolidado por programa académico',
        type: 'table',
        columns: [
          { id: 'programa', header: 'Programa', align: 'left' },
          { id: 'total', header: 'Total Est.', align: 'center' },
          { id: 'verde', header: 'Sin riesgo', align: 'right' },
          { id: 'amarillo', header: 'Leve', align: 'right' },
          { id: 'naranja', header: 'Moderado', align: 'right' },
          { id: 'rojo', header: 'Crítico', align: 'right' },
          { id: 'ac012', header: 'AC012', align: 'right' },
          { id: 'promedio', header: 'Promedio', align: 'right' },
          { id: 'riesgoAlto', header: '% Alto Riesgo', align: 'right' },
        ],
        rows,
      },
    ],
  };
};

export const MOCK_RISK_SUMMARY_REPORT: ReportData = buildMockRiskSummaryReport();

export const MOCK_STUDENT_TIMELINE_REPORT: ReportData = {
  title: 'R6 · Trazabilidad de actividades de seguimiento',
  subtitle: 'Línea de tiempo cronológica por estudiante · Período 2026-I',
  generatedAt: new Date().toISOString(),
  filters: [
    { label: 'Código', value: '1151901' },
    { label: 'Período', value: '2026-I' },
  ],
  widgets: [
    {
      widgetId: 'timeline_events_table',
      title: 'Eventos de seguimiento registrados',
      type: 'table',
      columns: [
        { id: 'fecha', header: 'Fecha', align: 'center' },
        { id: 'tipo', header: 'Tipo', align: 'center' },
        { id: 'responsable', header: 'Responsable / Rol', align: 'left' },
        { id: 'descripcion', header: 'Descripción / Actividad', align: 'left' },
        { id: 'estado', header: 'Estado', align: 'center' },
      ],
      rows: [
        {
          fecha: '15/02/2026',
          tipo: 'Alerta Temprana',
          responsable: 'Prof. Nelson García (Docente)',
          descripcion: 'Alerta académica registrada en Cálculo Diferencial por inasistencia recurrente y primer previo reprobado.',
          estado: 'Reportada',
        },
        {
          fecha: '20/02/2026',
          tipo: 'Postulación',
          responsable: 'Jefe de Plan',
          descripcion: 'Postulación a atención psicopedagógica en Bienestar Universitario.',
          estado: 'Aprobada',
        },
        {
          fecha: '28/02/2026',
          tipo: 'Bitácora',
          responsable: 'Dra. María Elena Peña (Psicóloga)',
          descripcion: 'Sesión diagnóstica inicial. Se detectan dificultades de adaptación y manejo de estrés académico.',
          estado: 'En seguimiento',
        },
        {
          fecha: '10/03/2026',
          tipo: 'Cita Médica',
          responsable: 'Dr. Roberto Celis (Médico)',
          descripcion: 'Valoración médica general por reporte de cefalea tensional y fatiga.',
          estado: 'Completada',
        },
      ],
    },
  ],
};

export const MOCK_UNATTENDED_RISK_REPORT: ReportData = {
  title: 'R8 · Estudiantes en riesgo sin seguimiento',
  subtitle: 'Estudiantes en nivel de riesgo moderado o crítico sin intervenciones recientes · Período 2026-I',
  generatedAt: new Date().toISOString(),
  filters: [
    { label: 'Programa', value: 'Todos' },
    { label: 'Nivel de riesgo', value: 'Moderado y Crítico' },
    { label: 'Días sin atención', value: '>= 30 días' },
    { label: 'Período', value: '2026-I' },
  ],
  widgets: [
    {
      widgetId: 'unattended_kpi',
      title: 'Total estudiantes desatendidos',
      type: 'numeric_card',
      value: 12,
      unit: 'estudiantes',
    },
    {
      widgetId: 'unattended_by_risk',
      title: 'Distribución por nivel de alerta',
      type: 'donut_chart',
      total: 12,
      centerLabel: '12',
      slices: [
        { label: 'Riesgo Crítico', value: 7, percentage: 58.3, color: '#dc2626' },
        { label: 'Riesgo Moderado', value: 3, percentage: 25.0, color: '#f97316' },
        { label: 'AC012', value: 2, percentage: 16.7, color: '#111827' },
      ],
    },
    {
      widgetId: 'unattended_students_table',
      title: 'Listado prioritario de estudiantes sin atención en los últimos 30 días',
      type: 'table',
      columns: [
        { id: 'codigo', header: 'Código', align: 'center' },
        { id: 'estudiante', header: 'Estudiante', align: 'left' },
        { id: 'programa', header: 'Programa', align: 'left' },
        { id: 'nivelRiesgo', header: 'Nivel de riesgo', align: 'center' },
        { id: 'promedio', header: 'Promedio', align: 'right' },
        { id: 'diasSinAtencion', header: 'Días sin atención', align: 'right' },
      ],
      rows: [
        {
          codigo: '1151901',
          estudiante: 'Carlos Andrés Mendoza Silva',
          programa: 'Ingeniería de Sistemas',
          nivelRiesgo: 'AC012',
          promedio: '2.1',
          diasSinAtencion: 45,
        },
        {
          codigo: '1151944',
          estudiante: 'Laura Sofía Gómez Peña',
          programa: 'Ingeniería Industrial',
          nivelRiesgo: 'Riesgo Moderado',
          promedio: '2.3',
          diasSinAtencion: 38,
        },
        {
          codigo: '1151820',
          estudiante: 'Diego Fernando Rangel Rojas',
          programa: 'Ingeniería Electrónica',
          nivelRiesgo: 'Riesgo Crítico',
          promedio: '1.9',
          diasSinAtencion: 35,
        },
        {
          codigo: '1152011',
          estudiante: 'Valentina Martínez Duarte',
          programa: 'Administración de Empresas',
          nivelRiesgo: 'Riesgo Moderado',
          promedio: '2.4',
          diasSinAtencion: 32,
        },
        {
          codigo: '1151755',
          estudiante: 'Juan Camilo Pérez Morales',
          programa: 'Contaduría Pública',
          nivelRiesgo: 'Riesgo Crítico',
          promedio: '2.2',
          diasSinAtencion: 31,
        },
      ],
    },
  ],
};

export const MOCK_WELFARE_APPLICATIONS_REPORT: ReportData = {
  title: 'R9 · R10 · Postulaciones a bienestar',
  subtitle: 'Métricas de gestión, embudo de estados y listado nominal · Período 2026-I',
  generatedAt: new Date().toISOString(),
  filters: [
    { label: 'Programa', value: 'Todos' },
    { label: 'Estado', value: 'Todos' },
    { label: 'Rol solicitante', value: 'Todos' },
    { label: 'Período', value: '2026-I' },
  ],
  widgets: [
    {
      widgetId: 'total_applications',
      title: 'Total de postulaciones',
      type: 'numeric_card',
      value: 93,
      unit: null,
    },
    {
      widgetId: 'pending_applications',
      title: 'Pendientes por revisión',
      type: 'numeric_card',
      value: 14,
      unit: null,
    },
    {
      widgetId: 'approved_applications',
      title: 'Aprobadas / En atención',
      type: 'numeric_card',
      value: 70,
      unit: null,
    },
    {
      widgetId: 'rejected_applications',
      title: 'Rechazadas',
      type: 'numeric_card',
      value: 9,
      unit: null,
    },
    {
      widgetId: 'applications_funnel',
      title: 'Embudo de atención de postulaciones',
      type: 'bar_chart',
      orientation: 'vertical',
      stacked: false,
      categories: ['Recibidas', 'Pendientes', 'Aprobadas', 'Rechazadas'],
      series: [
        { name: 'Cantidad', data: [93, 14, 70, 9], color: '#C0392B' },
      ],
    },
    {
      widgetId: 'applications_table',
      title: 'Postulaciones registradas recientemente',
      type: 'table',
      columns: [
        { id: 'id', header: 'ID', align: 'center' },
        { id: 'estudiante', header: 'Estudiante', align: 'left' },
        { id: 'programa', header: 'Programa', align: 'left' },
        { id: 'tipo', header: 'Tipo / Motivo', align: 'left' },
        { id: 'solicitante', header: 'Solicitante', align: 'left' },
        { id: 'estado', header: 'Estado', align: 'center' },
        { id: 'fecha', header: 'Fecha', align: 'center' },
      ],
      rows: [
        {
          id: 'POS-2026-089',
          estudiante: 'Carlos Andrés Mendoza Silva (1151901)',
          programa: 'Ingeniería de Sistemas',
          tipo: 'Apoyo Psicológico y Tutoría',
          solicitante: 'Docente titular',
          estado: 'PENDIENTE',
          fecha: '14/02/2026',
        },
        {
          id: 'POS-2026-085',
          estudiante: 'Laura Sofía Gómez Peña (1151944)',
          programa: 'Ingeniería Industrial',
          tipo: 'Acompañamiento Académico',
          solicitante: 'Jefe de Plan',
          estado: 'APROBADA',
          fecha: '11/02/2026',
        },
        {
          id: 'POS-2026-081',
          estudiante: 'Diego Fernando Rangel Rojas (1151820)',
          programa: 'Ingeniería Electrónica',
          tipo: 'Orientación Vocacional',
          solicitante: 'Docente titular',
          estado: 'APROBADA',
          fecha: '09/02/2026',
        },
        {
          id: 'POS-2026-077',
          estudiante: 'Valentina Martínez Duarte (1152011)',
          programa: 'Administración de Empresas',
          tipo: 'Salud Mental y Manejo Emocional',
          solicitante: 'Psicólogo',
          estado: 'APROBADA',
          fecha: '05/02/2026',
        },
        {
          id: 'POS-2026-070',
          estudiante: 'Juan Camilo Pérez Morales (1151755)',
          programa: 'Contaduría Pública',
          tipo: 'Subsidio / Bienestar Social',
          solicitante: 'Docente titular',
          estado: 'RECHAZADA',
          fecha: '01/02/2026',
        },
      ],
    },
  ],
};

export const MOCK_REPORTS_BY_ID: Record<string, ReportData> = {
  dashboard: MOCK_DASHBOARD_REPORT,
  risk_students: MOCK_RISK_STUDENTS_REPORT,
  risk_summary: MOCK_RISK_SUMMARY_REPORT,
  student_timeline: MOCK_STUDENT_TIMELINE_REPORT,
  unattended_risk: MOCK_UNATTENDED_RISK_REPORT,
  welfare_applications: MOCK_WELFARE_APPLICATIONS_REPORT,
};

