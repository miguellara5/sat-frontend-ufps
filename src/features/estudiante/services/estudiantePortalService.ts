import axios from 'axios';
import { alertsApi, studentApi, followupApi } from '../../../lib/axios';
import { API_ENDPOINTS } from '../../../config/apiEndpoints';
import { riesgoService } from '../../alerts/services/riesgoService';
import { actividadService } from '../../institucional/services/actividadService';
import type { HistoriaClinica } from '../../medico/services/historiaClinicaService';
import type { HistoriaPsicologica } from '../../psicologo/services/historiaPsicologicaService';
import type { HistoriaFamiliar } from '../../psicologo/services/historiaFamiliarService';
import { MOCK_BENEFITS, MOCK_RISK_FACTORS } from '../mocks/estudianteMocks';
import type {
  AcademicRecord,
  AttendanceStatus,
  ContactUpdatePayload,
  DataResult,
  RiskFactorItem,
  RiskHistoryItem,
  RiskSemaphoreLevel,
  SelfPostulationPayload,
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
import { buildStudentTimeline, isUpcomingDate } from '../utils/estudianteUtils';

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

function isNotFoundError(error: unknown): boolean {
  return axios.isAxiosError(error) && error.response?.status === 404;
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

function mapBaseProfileToPersonalInfo(profile: StudentBaseProfile): StudentPersonalInfo {
  return {
    ...profile,
    telefono: null,
    direccion: null,
    correoPersonal: null,
    contactoEmergencia: null,
    actualizadoEn: null,
    edicionDisponible: false,
  };
}

export const estudiantePortalService = {
  async getPersonalInfo(codigo: string): Promise<DataResult<StudentPersonalInfo>> {
    try {
      const { data } = await studentApi.get<StudentPersonalInfo>(
        API_ENDPOINTS.students.personalInfo(codigo),
      );
      return { data, isDemo: false };
    } catch (error) {
      // Si /personal-info aún no está desplegado (404), consultar únicamente el perfil real del SIA
      // sin completar con teléfonos, direcciones ni contactos simulados.
      if (!isNotFoundError(error)) {
        throw error;
      }
      const { data: baseProfile } = await studentApi.get<StudentBaseProfile>(
        API_ENDPOINTS.students.byCode(codigo),
      );
      return { data: mapBaseProfileToPersonalInfo(baseProfile), isDemo: false };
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
    const { data } = await studentApi.get<StudentCourse[]>(
      API_ENDPOINTS.students.courses(codigo),
    );
    return { data: Array.isArray(data) ? data : [], isDemo: false };
  },

  async getCoursesWithGrades(codigo: string): Promise<DataResult<StudentCourseWithGrades[]>> {
    const coursesRes = await this.getCourses(codigo);
    const mapped: StudentCourseWithGrades[] = coursesRes.data.map((course) => ({
      ...course,
      cortes: {
        corte1: typeof course.corte1 === 'number' ? course.corte1 : null,
        corte2: typeof course.corte2 === 'number' ? course.corte2 : null,
        corte3: typeof course.corte3 === 'number' ? course.corte3 : null,
        examenFinal: typeof course.examenFinal === 'number' ? course.examenFinal : null,
        habilitacion: typeof course.habilitacion === 'number' ? course.habilitacion : null,
        definitiva: typeof course.definitiva === 'number' ? course.definitiva : null,
      },
    }));

    return {
      data: mapped,
      isDemo: false,
    };
  },

  async getAcademicRecord(codigo: string): Promise<DataResult<AcademicRecord>> {
    const { data } = await studentApi.get<AcademicRecord>(
      API_ENDPOINTS.students.academicRecord(codigo),
    );
    return { data, isDemo: false };
  },

  async getDossier(codigo: string): Promise<DataResult<StudentDossier>> {
    try {
      const { data } = await studentApi.get<StudentDossier>(
        API_ENDPOINTS.students.dossier(codigo),
      );
      return { data, isDemo: false };
    } catch (error) {
      if (!isNotFoundError(error)) {
        throw error;
      }
      const personalRes = await this.getPersonalInfo(codigo);
      const [academicRes, coursesRes] = await Promise.allSettled([
        this.getAcademicRecord(codigo),
        this.getCourses(codigo),
      ]);
      const emptyAcademic: AcademicRecord = {
        codigo,
        fechaIngreso: null,
        estadoMatricula: null,
        semestresCursados: null,
        promedioPonderado: null,
        creditosAprobados: null,
        periodos: [],
      };
      return {
        data: {
          datosPersonales: personalRes.data,
          academico: academicRes.status === 'fulfilled' ? academicRes.value.data : emptyAcademic,
          materias: coursesRes.status === 'fulfilled' ? coursesRes.value.data : [],
        },
        isDemo: false,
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
    let fuenteDatos: 'SIA' | 'MOCK' | null = null;
    let fuenteNotas: 'SIA' | 'SIMULADA' | null = null;

    try {
      const mine = await riesgoService.porEstudiante(codigo);
      if (mine) {
        academicLevel = normalizeRiskLevel(mine.nivelRiesgo);
        esAc012 = Boolean(mine.esAc012 || mine.nivelRiesgo === 'AC012');
        programaCodigo = mine.programa ?? null;
        nombrePrograma = mine.nombrePrograma ?? null;
        promedioSnapshot = typeof mine.promedio === 'number' ? mine.promedio : null;
        periodoSnapshot = mine.periodo ?? null;
        fuenteDatos = mine.fuenteDatos ?? null;
        fuenteNotas = mine.fuenteNotas ?? null;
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
        fuenteDatos,
        fuenteNotas,
      },
      isDemo: false,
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
      return [];
    }
  },

  async getStudentApplications(codigo: string): Promise<StudentApplicationItem[]> {
    const { data } = await followupApi.get<StudentApplicationItem[]>(
      API_ENDPOINTS.followup.postulacionesEstudiante(codigo),
    );
    return Array.isArray(data) ? data : [];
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
        if (!isNotFoundError(error)) {
          throw error;
        }
      }
    }

    const list = await actividadService.listar();
    const mapped: StudentActivityItem[] = (Array.isArray(list) ? list : []).map((act) => {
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
  },

  async getMeetings(codigo: string): Promise<DataResult<StudentMeetingItem[]>> {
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
  },

  async getBinnacle(codigo: string): Promise<DataResult<StudentBinnacleItem[]>> {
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

    // Si todas las fuentes reales del estudiante fallaron, propagar error para mostrar Reintentar
    const anyRealSucceeded =
      (riskOverviewRes.status === 'fulfilled' && riskOverviewRes.value.data.academicLevel !== null) ||
      academicRecordRes.status === 'fulfilled' ||
      coursesRes.status === 'fulfilled' ||
      applicationsRes.status === 'fulfilled' ||
      binnacleRes.status === 'fulfilled';

    if (!anyRealSucceeded) {
      const firstError =
        (coursesRes.status === 'rejected' && coursesRes.reason) ||
        (applicationsRes.status === 'rejected' && applicationsRes.reason) ||
        (binnacleRes.status === 'rejected' && binnacleRes.reason) ||
        new Error('No disponible por ahora');
      throw firstError;
    }

    const riskOverview: StudentRiskOverview =
      riskOverviewRes.status === 'fulfilled'
        ? riskOverviewRes.value.data
        : {
            factors: MOCK_RISK_FACTORS.map((f) =>
              f.id === 'academico' ? { ...f, simulado: false, sinDatos: true } : f,
            ),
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
      materias: coursesRes.status === 'fulfilled' ? courses.length : null,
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
