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
}

export interface CourseCutGrades {
  corte1: number | null;
  corte2: number | null;
  corte3: number | null;
  examenFinal: number | null;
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
  riesgo: string;
  asistencia: AttendanceStatus;
  proxima: boolean;
  lugar?: string;
}

export interface StudentMeetingItem {
  id: string;
  fecha: string;
  hora: string;
  lugar: string;
  profesional: string;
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

export interface DataResult<T> {
  data: T;
  isDemo: boolean;
}
