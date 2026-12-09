import axios from 'axios';
import { siaApi, studentApi } from '../../../lib/axios';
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

export interface Ac012CourseItem {
  codigo: string;
  nombre: string;
  creditos: number | null;
  grupo: string | null;
  semestre: number | null;
  fuenteDatos: 'SIA' | 'MOCK' | string | null;
}

export interface SiaStudentLookupResult {
  codigo: string;
  primerNombre?: string | null;
  segundoNombre?: string | null;
  primerApellido?: string | null;
  segundoApellido?: string | null;
  nombre?: string | null;
  apellido?: string | null;
  codPrograma?: string | null;
  programa?: string | null;
  correo?: string | null;
  ac012?: boolean;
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

  async getAc012Courses(codigo: string): Promise<Ac012CourseItem[]> {
    const { data } = await siaApi.get<Array<Record<string, unknown>>>(
      API_ENDPOINTS.sia.estudianteCursosAc012(codigo),
    );
    if (!Array.isArray(data)) return [];
    return data.map((raw) => ({
      codigo: String(raw.codigo ?? raw.codCarMat ?? '').trim(),
      nombre: String(raw.nombre ?? 'Sin nombre').trim(),
      creditos: typeof raw.creditos === 'number' ? raw.creditos : null,
      grupo: raw.grupo != null && String(raw.grupo).trim() !== '' ? String(raw.grupo).trim() : null,
      semestre: typeof raw.semestre === 'number' ? raw.semestre : null,
      fuenteDatos:
        raw.fuenteDatos != null && String(raw.fuenteDatos).trim() !== ''
          ? String(raw.fuenteDatos).trim().toUpperCase()
          : null,
    }));
  },

  async lookupStudentByCode(codigo: string): Promise<SiaStudentLookupResult> {
    const { data } = await siaApi.get<SiaStudentLookupResult>(
      API_ENDPOINTS.sia.estudianteByCode(codigo.trim()),
    );
    return data;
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
