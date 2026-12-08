import axios from 'axios';
import { studentApi } from '../../../lib/axios';
import { API_ENDPOINTS } from '../../../config/apiEndpoints';
import { estudiantePortalService } from '../../estudiante/services/estudiantePortalService';
import { buildStudentTimeline } from '../../estudiante/utils/estudianteUtils';
import type {
  AcademicRecord,
  RiskHistoryItem,
  StudentApplicationItem,
  StudentBaseProfile,
  StudentBinnacleItem,
  StudentCourseWithGrades,
  StudentPersonalInfo,
  StudentRiskOverview,
  TimelineEvent,
} from '../../estudiante/types/estudianteTypes';
import type { HistoriaPsicologica } from '../../psicologo/services/historiaPsicologicaService';
import type { HistoriaFamiliar } from '../../psicologo/services/historiaFamiliarService';

export interface StaffPersonalInfoResult {
  personalInfo: StudentPersonalInfo;
  contactUnavailable: boolean;
  contactErrorStatus?: number;
}

export interface StaffRiskData {
  overview: StudentRiskOverview;
  history: RiskHistoryItem[];
}

export interface StaffFollowupData {
  applications: StudentApplicationItem[];
  binnacle: StudentBinnacleItem[];
  timeline: TimelineEvent[];
}

export interface PsychologistHistoriesData {
  psychological: HistoriaPsicologica[];
  family: HistoriaFamiliar | null;
}

function getHttpStatus(error: unknown): number | undefined {
  return axios.isAxiosError(error) ? error.response?.status : undefined;
}

function mapBaseProfile(profile: StudentBaseProfile): StudentPersonalInfo {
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

export const perfilEstudianteService = {
  async getPersonalInfo(codigo: string): Promise<StaffPersonalInfoResult> {
    try {
      const { data } = await studentApi.get<StudentPersonalInfo>(
        API_ENDPOINTS.students.personalInfo(codigo),
      );
      return { personalInfo: data, contactUnavailable: false };
    } catch (error) {
      const status = getHttpStatus(error);
      if (status === 403 || status === 404) {
        // Si /personal-info aún no está desplegado o no autorizado para contacto,
        // consultamos únicamente el perfil institucional real del SIA sin inventar teléfono/dirección.
        const { data: baseProfile } = await studentApi.get<StudentBaseProfile>(
          API_ENDPOINTS.students.byCode(codigo),
        );
        return {
          personalInfo: mapBaseProfile(baseProfile),
          contactUnavailable: true,
          contactErrorStatus: status,
        };
      }
      throw error;
    }
  },

  async getCourses(codigo: string): Promise<StudentCourseWithGrades[]> {
    const res = await estudiantePortalService.getCoursesWithGrades(codigo);
    return res.data;
  },

  async getAcademicRecord(codigo: string): Promise<AcademicRecord> {
    const res = await estudiantePortalService.getAcademicRecord(codigo);
    return res.data;
  },

  async getRiskData(codigo: string): Promise<StaffRiskData> {
    const [overviewRes, history] = await Promise.all([
      estudiantePortalService.getRiskOverview(codigo),
      estudiantePortalService.getRiskHistory(codigo),
    ]);
    return {
      overview: overviewRes.data,
      history,
    };
  },

  async getFollowupData(codigo: string): Promise<StaffFollowupData> {
    const [appsRes, binnacleRes, historyRes] = await Promise.allSettled([
      estudiantePortalService.getStudentApplications(codigo),
      estudiantePortalService.getBinnacle(codigo),
      estudiantePortalService.getRiskHistory(codigo),
    ]);

    if (appsRes.status === 'rejected' && binnacleRes.status === 'rejected') {
      throw appsRes.reason;
    }

    const applications = appsRes.status === 'fulfilled' ? appsRes.value : [];
    const binnacle = binnacleRes.status === 'fulfilled' ? binnacleRes.value.data : [];
    const riskHistory = historyRes.status === 'fulfilled' ? historyRes.value : [];

    const timeline = buildStudentTimeline({
      applications,
      riskHistory,
    });

    return { applications, binnacle, timeline };
  },

  async getPsychologistHistories(codigo: string): Promise<PsychologistHistoriesData> {
    const [psychological, family] = await Promise.all([
      estudiantePortalService.getPsychologicalHistory(codigo),
      estudiantePortalService.getFamilyHistory(codigo),
    ]);
    return { psychological, family };
  },
};
