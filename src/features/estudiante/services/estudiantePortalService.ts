import { alertsApi, studentApi, followupApi } from '../../../lib/axios';
import { API_ENDPOINTS } from '../../../config/apiEndpoints';
import { riesgoService } from '../../alerts/services/riesgoService';
import { actividadService, citaService } from '../../institucional/services/actividadService';
import type { HistoriaClinica } from '../../medico/services/historiaClinicaService';
import type { HistoriaPsicologica } from '../../psicologo/services/historiaPsicologicaService';
import type { HistoriaFamiliar } from '../../psicologo/services/historiaFamiliarService';
import {
  MOCK_ACTIVITIES,
  MOCK_BENEFITS,
  MOCK_BINNACLE,
  MOCK_COURSES,
  MOCK_MEETINGS,
  MOCK_RISK_FACTORS,
  buildMockAcademicRecord,
  buildPersonalInfoFromSession,
  getSimulatedGradesForCourse,
  mergeRealProfileWithDemoContact,
} from '../mocks/estudianteMocks';
import type {
  AcademicRecord,
  AttendanceStatus,
  ContactUpdatePayload,
  DataResult,
  RiskFactorItem,
  RiskHistoryItem,
  RiskSemaphoreLevel,
  SelfPostulationPayload,
  SessionStudentContext,
  StudentActivityItem,
  StudentApplicationItem,
  StudentBaseProfile,
  StudentBenefit,
  StudentBinnacleItem,
  StudentCourse,
  StudentCourseWithGrades,
  StudentDossier,
  StudentMeetingItem,
  StudentPersonalInfo,
  StudentRiskOverview,
  StudentStatusData,
} from '../types/estudianteTypes';
import {
  buildStudentTimeline,
  isUpcomingDate,
  shouldFallbackToMock,
} from '../utils/estudianteUtils';

interface RawBinnacleEntry {
  id?: string;
  student?: string;
  codigoEstudiante?: string;
  text?: string;
  texto?: string;
  role?: string;
  rol?: string;
  date?: string;
  fechaRegistro?: string;
}

interface RawStudentActivityResponse {
  id: string;
  title: string;
  description?: string;
  date: string;
  time?: string;
  location?: string;
  type?: string;
  tipoRiesgo?: string;
  creatorName?: string;
  asistencia?: string;
  attendance?: Record<string, string>;
}

function normalizeAttendance(raw?: string): AttendanceStatus {
  const upper = (raw ?? '').trim().toUpperCase();
  if (upper === 'ASISTIO') return 'ASISTIO';
  if (upper === 'NO_ASISTIO') return 'NO_ASISTIO';
  return 'PENDIENTE';
}

function normalizeRiskLevel(level?: string): RiskSemaphoreLevel {
  switch ((level ?? '').toUpperCase()) {
    case 'AMARILLO':
      return 'AMARILLO';
    case 'NARANJA':
      return 'NARANJA';
    case 'ROJO':
      return 'ROJO';
    case 'AC012':
      return 'AC012';
    default:
      return 'VERDE';
  }
}

function splitDateTime(iso?: string): { fecha: string; hora: string; fechaIso: string } {
  if (!iso) {
    return { fecha: 'Sin fecha', hora: '--:--', fechaIso: '' };
  }
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return { fecha: iso, hora: '--:--', fechaIso: iso };
  }
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  const hh = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  return {
    fecha: `${yyyy}-${mm}-${dd}`,
    hora: `${hh}:${min}`,
    fechaIso: date.toISOString(),
  };
}

export const estudiantePortalService = {
  async getPersonalInfo(
    codigo: string,
    session?: SessionStudentContext,
  ): Promise<DataResult<StudentPersonalInfo>> {
    try {
      const { data } = await studentApi.get<StudentPersonalInfo>(
        API_ENDPOINTS.students.personalInfo(codigo),
      );
      return { data, isDemo: false };
    } catch (error) {
      if (!shouldFallbackToMock(error)) {
        throw error;
      }
      // Si /personal-info aún no está desplegado, intentar el endpoint existente /v1/students/{codigo}
      try {
        const { data: baseProfile } = await studentApi.get<StudentBaseProfile>(
          API_ENDPOINTS.students.byCode(codigo),
        );
        return { data: mergeRealProfileWithDemoContact(baseProfile), isDemo: true };
      } catch (baseError) {
        if (!shouldFallbackToMock(baseError)) {
          throw baseError;
        }
        return { data: buildPersonalInfoFromSession(codigo, session), isDemo: true };
      }
    }
  },

  async updatePersonalInfo(
    codigo: string,
    payload: ContactUpdatePayload,
  ): Promise<StudentPersonalInfo> {
    const { data } = await studentApi.patch<StudentPersonalInfo>(
      API_ENDPOINTS.students.personalInfo(codigo),
      payload,
    );
    return data;
  },

  async getCourses(codigo: string): Promise<DataResult<StudentCourse[]>> {
    try {
      const { data } = await studentApi.get<StudentCourse[]>(
        API_ENDPOINTS.students.courses(codigo),
      );
      return { data: Array.isArray(data) ? data : [], isDemo: false };
    } catch (error) {
      if (shouldFallbackToMock(error)) {
        return { data: MOCK_COURSES, isDemo: true };
      }
      throw error;
    }
  },

  async getCoursesWithGrades(codigo: string): Promise<DataResult<StudentCourseWithGrades[]>> {
    const coursesRes = await this.getCourses(codigo);
    let usedMockGrades = false;

    const mapped: StudentCourseWithGrades[] = coursesRes.data.map((course, idx) => {
      const hasRealGrades =
        typeof course.corte1 === 'number' ||
        typeof course.corte2 === 'number' ||
        typeof course.corte3 === 'number' ||
        typeof course.examenFinal === 'number' ||
        typeof course.habilitacion === 'number' ||
        typeof course.definitiva === 'number';

      if (hasRealGrades) {
        return {
          ...course,
          cortes: {
            corte1: typeof course.corte1 === 'number' ? course.corte1 : null,
            corte2: typeof course.corte2 === 'number' ? course.corte2 : null,
            corte3: typeof course.corte3 === 'number' ? course.corte3 : null,
            examenFinal: typeof course.examenFinal === 'number' ? course.examenFinal : null,
            habilitacion: typeof course.habilitacion === 'number' ? course.habilitacion : null,
            definitiva: typeof course.definitiva === 'number' ? course.definitiva : null,
          },
        };
      }

      usedMockGrades = true;
      return {
        ...course,
        cortes: getSimulatedGradesForCourse(idx),
      };
    });

    return {
      data: mapped,
      isDemo: coursesRes.isDemo || usedMockGrades,
    };
  },

  async getAcademicRecord(codigo: string): Promise<DataResult<AcademicRecord>> {
    try {
      const { data } = await studentApi.get<AcademicRecord>(
        API_ENDPOINTS.students.academicRecord(codigo),
      );
      return { data, isDemo: false };
    } catch (error) {
      if (shouldFallbackToMock(error)) {
        return { data: buildMockAcademicRecord(codigo), isDemo: true };
      }
      throw error;
    }
  },

  async getDossier(
    codigo: string,
    session?: SessionStudentContext,
  ): Promise<DataResult<StudentDossier>> {
    try {
      const { data } = await studentApi.get<StudentDossier>(
        API_ENDPOINTS.students.dossier(codigo),
      );
      return { data, isDemo: false };
    } catch (error) {
      if (!shouldFallbackToMock(error)) {
        throw error;
      }
      const [personalRes, academicRes, coursesRes] = await Promise.all([
        this.getPersonalInfo(codigo, session),
        this.getAcademicRecord(codigo),
        this.getCourses(codigo),
      ]);
      return {
        data: {
          datosPersonales: personalRes.data,
          academico: academicRes.data,
          materias: coursesRes.data,
        },
        isDemo: personalRes.isDemo || academicRes.isDemo || coursesRes.isDemo,
      };
    }
  },

  async getRiskOverview(codigo: string): Promise<DataResult<StudentRiskOverview>> {
    let academicLevel: RiskSemaphoreLevel | null = null;
    let esAc012 = false;
    let programaCodigo: string | null = null;
    let nombrePrograma: string | null = null;
    let promedioSnapshot: number | null = null;
    let periodoSnapshot: string | null = null;

    try {
      const mine = await riesgoService.porEstudiante(codigo);
      if (mine) {
        academicLevel = normalizeRiskLevel(mine.nivelRiesgo);
        esAc012 = Boolean(mine.esAc012 || mine.nivelRiesgo === 'AC012');
        programaCodigo = mine.programa ?? null;
        nombrePrograma = mine.nombrePrograma ?? null;
        promedioSnapshot = typeof mine.promedio === 'number' ? mine.promedio : null;
        periodoSnapshot = mine.periodo ?? null;
      }
    } catch {
      academicLevel = null;
    }

    const factors = MOCK_RISK_FACTORS.map((factor) => {
      if (factor.id === 'academico') {
        if (academicLevel !== null) {
          return {
            ...factor,
            nivel: academicLevel,
            simulado: false,
            sinDatos: false,
          };
        }
        return {
          ...factor,
          simulado: false,
          sinDatos: true,
        };
      }
      return factor;
    });

    return {
      data: {
        factors,
        esAc012,
        academicLevel,
        programaCodigo,
        nombrePrograma,
        promedioSnapshot,
        periodoSnapshot,
      },
      isDemo: academicLevel === null,
    };
  },

  async getRiskFactors(codigo: string): Promise<DataResult<RiskFactorItem[]>> {
    const overview = await this.getRiskOverview(codigo);
    return {
      data: overview.data.factors,
      isDemo: true,
    };
  },

  async getRiskHistory(codigo: string): Promise<RiskHistoryItem[]> {
    try {
      const { data } = await alertsApi.get<RiskHistoryItem[]>(
        API_ENDPOINTS.alerts.historialEstudiante(codigo),
      );
      return Array.isArray(data)
        ? data.map((item) => ({
            ...item,
            nivelRiesgo: normalizeRiskLevel(item.nivelRiesgo),
          }))
        : [];
    } catch {
      // Si el endpoint de historial aún no está desplegado, degradar sin inventar eventos
      return [];
    }
  },

  async getStudentApplications(codigo: string): Promise<StudentApplicationItem[]> {
    try {
      const { data } = await followupApi.get<StudentApplicationItem[]>(
        API_ENDPOINTS.followup.postulacionesEstudiante(codigo),
      );
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  },

  async createSelfPostulation(payload: SelfPostulationPayload): Promise<StudentApplicationItem> {
    const { data } = await followupApi.post<StudentApplicationItem>(
      API_ENDPOINTS.followup.applications,
      {
        studentCode: payload.studentCode,
        studentName: payload.studentName,
        programCode: payload.programCode || 'N/A',
        applicantCode: payload.studentCode,
        applicantRole: 'ESTUDIANTE',
        servicio: payload.servicio,
        reason: payload.reason.trim(),
        franjasPreferidas: payload.franjasPreferidas,
        studentEmail: payload.studentEmail,
      },
    );
    return data;
  },

  async getBenefits(): Promise<DataResult<StudentBenefit[]>> {
    return {
      data: MOCK_BENEFITS,
      isDemo: true,
    };
  },

  async getActivities(codigo?: string): Promise<DataResult<StudentActivityItem[]>> {
    if (codigo) {
      try {
        const { data } = await followupApi.get<RawStudentActivityResponse[]>(
          API_ENDPOINTS.followup.actividadesEstudiante(codigo),
        );
        if (Array.isArray(data)) {
          const mapped: StudentActivityItem[] = data.map((act) => ({
            id: act.id,
            fecha: act.date,
            hora: act.time,
            nombre: act.title,
            descripcion: act.description,
            riesgo: act.tipoRiesgo ?? 'Bienestar',
            asistencia: normalizeAttendance(act.asistencia ?? act.attendance?.[codigo]),
            proxima: isUpcomingDate(act.date),
            lugar: act.location,
            creador: act.creatorName,
          }));
          return { data: mapped, isDemo: false };
        }
      } catch (error) {
        if (!shouldFallbackToMock(error)) {
          throw error;
        }
      }
    }

    try {
      const list = await actividadService.listar();
      if (!Array.isArray(list) || list.length === 0) {
        return { data: MOCK_ACTIVITIES, isDemo: true };
      }
      const mapped: StudentActivityItem[] = list.map((act) => {
        const rawAttendance = (act as unknown as RawStudentActivityResponse).attendance;
        const marked = codigo && rawAttendance ? rawAttendance[codigo] : undefined;
        return {
          id: act.id,
          fecha: act.date,
          hora: act.time,
          nombre: act.title,
          descripcion: act.description,
          riesgo: act.tipoRiesgo ?? 'ACADEMICO',
          asistencia: normalizeAttendance(marked),
          proxima: isUpcomingDate(act.date),
          lugar: act.location,
          creador: act.creatorName,
        };
      });
      return { data: mapped, isDemo: false };
    } catch (error) {
      if (shouldFallbackToMock(error)) {
        return { data: MOCK_ACTIVITIES, isDemo: true };
      }
      throw error;
    }
  },

  async getMeetings(codigo: string): Promise<DataResult<StudentMeetingItem[]>> {
    try {
      const { data } = await followupApi.get<StudentApplicationItem[]>(
        API_ENDPOINTS.followup.postulacionesEstudiante(codigo),
      );
      const list = Array.isArray(data) ? data : [];
      const appointmentApps = list.filter((app) => {
        const status = (app.status ?? '').toUpperCase();
        return (
          status === 'NOTIFICADO_PARA_CITA' ||
          status === 'APPOINTMENT_SCHEDULED' ||
          status === 'ATENDIDO' ||
          status === 'ATTENDED'
        );
      });

      const mapped: StudentMeetingItem[] = appointmentApps
        .map((app) => {
          const statusUpper = (app.status ?? '').toUpperCase();
          const attended = statusUpper === 'ATENDIDO' || statusUpper === 'ATTENDED';
          const serviceCode = (app.servicio ?? 'PSICOLOGIA').toUpperCase();
          const serviceName = serviceCode === 'MEDICINA' ? 'Medicina' : 'Psicología';
          const dt = splitDateTime(app.updatedAt ?? app.createdAt);
          return {
            id: app.id,
            fecha: dt.fecha,
            hora: dt.hora,
            lugar: `Bienestar Universitario · ${serviceName}`,
            profesional: app.profesionalEmail || `Profesional de ${serviceName}`,
            servicio: serviceName,
            estado: attended ? 'Atendido' : 'Cita agendada',
            observaciones: app.notes || app.reason || undefined,
            asistencia: (attended ? 'ASISTIO' : 'PENDIENTE') as AttendanceStatus,
            proxima: !attended,
          };
        })
        .sort((a, b) => b.fecha.localeCompare(a.fecha));

      return { data: mapped, isDemo: false };
    } catch (error) {
      if (shouldFallbackToMock(error)) {
        try {
          const list = await citaService.listar();
          const mine = (Array.isArray(list) ? list : []).filter(
            (c) => !c.estudianteCode || c.estudianteCode === codigo,
          );
          const mapped: StudentMeetingItem[] = mine.map((cita) => ({
            id: cita.id,
            fecha: cita.date,
            hora: cita.time ?? '--:--',
            lugar: cita.location ?? 'Bienestar Universitario',
            profesional: cita.profesionalName ?? cita.creatorName ?? 'Profesional de Bienestar',
            servicio: cita.profesionalRole === 'MEDICO' ? 'Medicina' : 'Psicología',
            estado: isUpcomingDate(cita.date) ? 'Cita agendada' : 'Registrada',
            observaciones: cita.description,
            asistencia: 'PENDIENTE',
            proxima: isUpcomingDate(cita.date),
          }));
          return { data: mapped, isDemo: false };
        } catch {
          return { data: MOCK_MEETINGS, isDemo: true };
        }
      }
      throw error;
    }
  },

  async getBinnacle(codigo: string): Promise<DataResult<StudentBinnacleItem[]>> {
    try {
      const { data } = await followupApi.get<RawBinnacleEntry[]>(
        API_ENDPOINTS.followup.binnacleByStudent(codigo),
      );
      const list = Array.isArray(data) ? data : [];
      const mapped: StudentBinnacleItem[] = list
        .map((entry, idx) => {
          const dt = splitDateTime(entry.date ?? entry.fechaRegistro);
          return {
            id: entry.id ?? `bit-${idx}`,
            fecha: dt.fecha,
            hora: dt.hora,
            fechaIso: dt.fechaIso,
            descripcion: entry.text ?? entry.texto ?? '',
            rol: (entry.role ?? entry.rol ?? 'DOCENTE').toUpperCase(),
          };
        })
        .sort((a, b) => b.fechaIso.localeCompare(a.fechaIso));
      return { data: mapped, isDemo: false };
    } catch (error) {
      if (shouldFallbackToMock(error)) {
        const sorted = [...MOCK_BINNACLE].sort((a, b) =>
          b.fechaIso.localeCompare(a.fechaIso),
        );
        return { data: sorted, isDemo: true };
      }
      throw error;
    }
  },

  async getMedicalHistory(codigo: string): Promise<HistoriaClinica | null> {
    if (!codigo.trim()) return null;
    try {
      const { data } = await followupApi.get<HistoriaClinica>(
        API_ENDPOINTS.followup.medicoHistoriaClinicaByStudent(codigo),
      );
      if (!data || typeof data !== 'object' || !data.id) return null;
      if (data.studentCode && data.studentCode !== codigo) return null;
      return data;
    } catch {
      return null;
    }
  },

  async getPsychologicalHistory(codigo: string): Promise<HistoriaPsicologica[]> {
    if (!codigo.trim()) return [];
    try {
      const { data } = await followupApi.get<HistoriaPsicologica[]>(
        API_ENDPOINTS.followup.psicologoHistoriaPsicologicaByStudent(codigo),
      );
      if (!Array.isArray(data)) return [];
      return data.filter((item) => !item.studentCode || item.studentCode === codigo);
    } catch {
      return [];
    }
  },

  async getFamilyHistory(codigo: string): Promise<HistoriaFamiliar | null> {
    if (!codigo.trim()) return null;
    try {
      const { data } = await followupApi.get<HistoriaFamiliar>(
        API_ENDPOINTS.followup.psicologoHistoriaFamiliarByStudent(codigo),
      );
      if (!data || typeof data !== 'object' || !data.id) return null;
      if (data.studentCode && data.studentCode !== codigo) return null;
      return data;
    } catch {
      return null;
    }
  },

  async getStudentStatusData(codigo: string): Promise<StudentStatusData> {
    const [
      riskOverviewRes,
      academicRecordRes,
      coursesRes,
      applicationsRes,
      activitiesRes,
      riskHistoryRes,
      binnacleRes,
      benefitsRes,
    ] = await Promise.allSettled([
      this.getRiskOverview(codigo),
      this.getAcademicRecord(codigo),
      this.getCourses(codigo),
      this.getStudentApplications(codigo),
      this.getActivities(codigo),
      this.getRiskHistory(codigo),
      this.getBinnacle(codigo),
      this.getBenefits(),
    ]);

    const riskOverview: StudentRiskOverview =
      riskOverviewRes.status === 'fulfilled'
        ? riskOverviewRes.value.data
        : {
            factors: MOCK_RISK_FACTORS,
            esAc012: false,
            academicLevel: null,
            programaCodigo: null,
            nombrePrograma: null,
            promedioSnapshot: null,
            periodoSnapshot: null,
          };

    const academicRecord =
      academicRecordRes.status === 'fulfilled' ? academicRecordRes.value.data : null;
    const courses = coursesRes.status === 'fulfilled' ? coursesRes.value.data : [];
    const applications = applicationsRes.status === 'fulfilled' ? applicationsRes.value : [];
    const activities = activitiesRes.status === 'fulfilled' ? activitiesRes.value.data : [];
    const riskHistory = riskHistoryRes.status === 'fulfilled' ? riskHistoryRes.value : [];
    const binnacle = binnacleRes.status === 'fulfilled' ? binnacleRes.value.data : [];
    const benefits = benefitsRes.status === 'fulfilled' ? benefitsRes.value.data : [];

    const totalCourseCredits = courses.reduce((sum, c) => sum + (c.creditos || 0), 0);
    const academicSummary = {
      promedio: riskOverview.promedioSnapshot ?? academicRecord?.promedioPonderado ?? null,
      creditos: academicRecord?.creditosAprobados ?? (totalCourseCredits > 0 ? totalCourseCredits : null),
      materias: courses.length,
      periodo: riskOverview.periodoSnapshot,
      nombrePrograma: riskOverview.nombrePrograma,
    };

    const timeline = buildStudentTimeline({
      applications,
      activities,
      riskHistory,
      binnacle,
      benefits,
    });

    return {
      riskOverview,
      academicSummary,
      applications,
      activities,
      riskHistory,
      binnacle,
      benefits,
      timeline,
    };
  },
};
