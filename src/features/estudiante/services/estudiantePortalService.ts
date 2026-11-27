import { studentApi, followupApi } from '../../../lib/axios';
import { API_ENDPOINTS } from '../../../config/apiEndpoints';
import { riesgoService } from '../../alerts/services/riesgoService';
import { actividadService, citaService } from '../../institucional/services/actividadService';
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
  ContactUpdatePayload,
  DataResult,
  RiskFactorItem,
  RiskSemaphoreLevel,
  SessionStudentContext,
  StudentActivityItem,
  StudentBaseProfile,
  StudentBenefit,
  StudentBinnacleItem,
  StudentCourse,
  StudentCourseWithGrades,
  StudentDossier,
  StudentMeetingItem,
  StudentPersonalInfo,
} from '../types/estudianteTypes';
import { isUpcomingDate, shouldFallbackToMock } from '../utils/estudianteUtils';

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
    return {
      data: coursesRes.data.map((course, idx) => ({
        ...course,
        cortes: getSimulatedGradesForCourse(idx),
      })),
      // Las notas por corte son simuladas aun cuando las materias provienen de /courses
      isDemo: true,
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

  async getRiskFactors(codigo: string): Promise<DataResult<RiskFactorItem[]>> {
    let academicLevel: RiskSemaphoreLevel | null = null;
    try {
      const resp = await riesgoService.todos();
      const mine = (resp.estudiantes ?? []).find(
        (e) => e.codigoEstudiante === codigo || e.documento === codigo,
      );
      if (mine) {
        academicLevel = normalizeRiskLevel(mine.nivelRiesgo);
      }
    } catch {
      academicLevel = null;
    }

    const factors = MOCK_RISK_FACTORS.map((factor) => {
      if (factor.id === 'academico' && academicLevel !== null) {
        return {
          ...factor,
          nivel: academicLevel,
          simulado: false,
        };
      }
      return factor;
    });

    return {
      data: factors,
      isDemo: true,
    };
  },

  async getBenefits(): Promise<DataResult<StudentBenefit[]>> {
    return {
      data: MOCK_BENEFITS,
      isDemo: true,
    };
  },

  async getActivities(): Promise<DataResult<StudentActivityItem[]>> {
    try {
      const list = await actividadService.listar();
      if (!Array.isArray(list) || list.length === 0) {
        return { data: MOCK_ACTIVITIES, isDemo: true };
      }
      const mapped: StudentActivityItem[] = list.map((act) => {
        const upcoming = isUpcomingDate(act.date);
        return {
          id: act.id,
          fecha: act.date,
          hora: act.time,
          nombre: act.title,
          riesgo: act.tipoRiesgo ?? 'ACADEMICO',
          asistencia: upcoming ? 'PENDIENTE' : 'ASISTIO',
          proxima: upcoming,
          lugar: act.location,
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
      const list = await citaService.listar();
      const mine = (Array.isArray(list) ? list : []).filter(
        (c) => !c.estudianteCode || c.estudianteCode === codigo,
      );
      const mapped: StudentMeetingItem[] = mine.map((cita) => {
        const upcoming = isUpcomingDate(cita.date);
        return {
          id: cita.id,
          fecha: cita.date,
          hora: cita.time ?? '--:--',
          lugar: cita.location ?? 'Bienestar Universitario',
          profesional: cita.profesionalName ?? cita.creatorName ?? 'Profesional de Bienestar',
          asistencia: upcoming ? 'PENDIENTE' : 'ASISTIO',
          proxima: upcoming,
        };
      });
      return { data: mapped, isDemo: false };
    } catch (error) {
      if (shouldFallbackToMock(error)) {
        return { data: MOCK_MEETINGS, isDemo: true };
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
};
