export interface EmergencyContact {
  nombre: string;
  telefono: string;
}

export interface ContactUpdatePayload {
  telefono?: string;
  direccion?: string;
  correoPersonal?: string;
  contactoEmergencia?: EmergencyContact;
}

export interface StudentBaseProfile {
  codigo: string;
  documento: string;
  primerNombre: string;
  segundoNombre: string | null;
  primerApellido: string;
  segundoApellido: string | null;
  correo: string;
  programa: string;
  semestre: string;
}

export interface SessionStudentContext {
  nombre?: string;
  email?: string;
  username?: string;
}

export interface StudentPersonalInfo extends StudentBaseProfile {
  telefono: string | null;
  direccion: string | null;
  correoPersonal: string | null;
  contactoEmergencia: EmergencyContact | null;
  actualizadoEn: string | null;
  edicionDisponible: boolean;
}

export interface StudentCourse {
  codigo: string;
  nombre: string;
  creditos: number;
  semestre: number;
  grupo: string;
  horario: string;
  codigoDocente: string;
  nombreDocente?: string | null;
  correoDocente?: string | null;
  corte1?: number | null;
  corte2?: number | null;
  corte3?: number | null;
  examenFinal?: number | null;
  habilitacion?: number | null;
  definitiva?: number | null;
  fuenteDatos?: 'SIA' | 'MOCK' | null;
  fuenteNotas?: 'SIA' | 'SIMULADA' | null;
}

export interface CourseCutGrades {
  corte1: number | null;
  corte2: number | null;
  corte3: number | null;
  examenFinal: number | null;
  habilitacion?: number | null;
  definitiva: number | null;
}

export interface StudentCourseWithGrades extends StudentCourse {
  cortes: CourseCutGrades;
}

export type PeriodStatus = 'CURSADO' | 'CANCELADO';

export interface AcademicPeriod {
  periodo: string;
  estado: PeriodStatus;
  promedio: number | null;
  creditos: number | null;
}

export interface AcademicRecord {
  codigo: string;
  fechaIngreso: string | null;
  estadoMatricula: string | null;
  semestresCursados: number | null;
  promedioPonderado: number | null;
  creditosAprobados: number | null;
  periodos: AcademicPeriod[];
}

export interface StudentDossier {
  datosPersonales: StudentPersonalInfo;
  academico: AcademicRecord;
  materias: StudentCourse[];
}

export type RiskSemaphoreLevel = 'VERDE' | 'AMARILLO' | 'NARANJA' | 'ROJO' | 'AC012';
export type RiskFactorId = 'academico' | 'individual' | 'socioeconomico' | 'institucional';

export interface RiskFactorItem {
  id: RiskFactorId;
  titulo: string;
  nivel: RiskSemaphoreLevel;
  resumen: string;
  variables: string[];
  explicacion: string;
  mitigacion: string;
  beneficiosSugeridos: string[];
  simulado: boolean;
  sinDatos?: boolean;
}

export type BenefitCategory = 'ACTUAL' | 'ANTERIOR' | 'DISPONIBLE';

export interface StudentBenefit {
  id: string;
  nombre: string;
  descripcion: string;
  categoria: BenefitCategory;
  fechaInicio?: string;
  fechaFin?: string;
  riesgoMitigado: string;
}

export type AttendanceStatus = 'ASISTIO' | 'PENDIENTE' | 'NO_ASISTIO';

export interface StudentActivityItem {
  id: string;
  fecha: string;
  hora?: string;
  nombre: string;
  descripcion?: string;
  riesgo: string;
  asistencia: AttendanceStatus;
  proxima: boolean;
  lugar?: string;
  creador?: string;
}

export interface StudentMeetingItem {
  id: string;
  fecha: string;
  hora: string;
  lugar: string;
  profesional: string;
  servicio?: string;
  estado?: string;
  observaciones?: string;
  asistencia: AttendanceStatus;
  proxima: boolean;
}

export interface StudentBinnacleItem {
  id: string;
  fecha: string;
  hora: string;
  fechaIso: string;
  descripcion: string;
  rol: string;
}

export interface ApplicationStatusHistoryItem {
  estado: string;
  fecha: string;
  rolActor?: string | null;
  codigoActor?: string | null;
  observacion?: string | null;
}

export interface StudentApplicationItem {
  id: string;
  studentCode: string;
  studentName: string;
  programCode: string;
  applicantCode: string;
  applicantRole: string;
  servicio?: string;
  reason: string;
  status: string;
  notes?: string | null;
  profesionalEmail?: string | null;
  franjasPreferidas?: string[];
  historialEstados?: ApplicationStatusHistoryItem[];
  createdAt?: string;
  updatedAt?: string;
}

export interface RiskHistoryItem {
  id: string;
  codigoEstudiante: string;
  nivelRiesgo: RiskSemaphoreLevel;
  nivelRiesgoLabel: string;
  esAc012: boolean;
  periodo: string;
  fecha: string;
}

export interface StudentAcademicSummary {
  promedio: number | null;
  creditos: number | null;
  materias: number | null;
  periodo?: string | null;
  nombrePrograma?: string | null;
}

export interface StudentRiskOverview {
  factors: RiskFactorItem[];
  esAc012: boolean;
  academicLevel: RiskSemaphoreLevel | null;
  programaCodigo: string | null;
  nombrePrograma: string | null;
  promedioSnapshot: number | null;
  periodoSnapshot: string | null;
  fuenteDatos?: 'SIA' | 'MOCK' | null;
  fuenteNotas?: 'SIA' | 'SIMULADA' | null;
}

export type TimelineEventType =
  | 'POSTULACION'
  | 'CITA'
  | 'ACTIVIDAD'
  | 'RIESGO'
  | 'BITACORA'
  | 'BENEFICIO';

export interface TimelineEvent {
  id: string;
  tipo: TimelineEventType;
  fecha: string;
  fechaIso: string;
  titulo: string;
  detalle: string;
  etiqueta?: string;
  badgeColor?: 'green' | 'amber' | 'red' | 'blue' | 'gray';
}

export type SelfPostulationService = 'PSICOLOGIA' | 'MEDICINA';

export interface SelfPostulationPayload {
  studentCode: string;
  studentName: string;
  programCode: string;
  servicio: SelfPostulationService;
  reason: string;
  franjasPreferidas?: string[];
  studentEmail?: string;
}

export interface StudentStatusData {
  riskOverview: StudentRiskOverview;
  academicSummary: StudentAcademicSummary;
  applications: StudentApplicationItem[];
  activities: StudentActivityItem[];
  riskHistory: RiskHistoryItem[];
  binnacle: StudentBinnacleItem[];
  benefits: StudentBenefit[];
  timeline: TimelineEvent[];
}

export interface DataResult<T> {
  data: T;
  isDemo: boolean;
}
