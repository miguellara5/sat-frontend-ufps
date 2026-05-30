import { followupApi } from '../../../lib/axios';
import { API_ENDPOINTS } from '../../../config/apiEndpoints';

// ── Tipos ─────────────────────────────────────────────────────────────────────

export type MotivoConsulta =
  | 'SPA'
  | 'EMOCIONAL'
  | 'DUELO'
  | 'ACADEMICO'
  | 'VOCACIONAL'
  | 'PSICOLOGICA'
  | 'ORIENTACION_SEXUAL'
  | 'OTRA';

export const MOTIVO_LABELS: Record<MotivoConsulta, string> = {
  SPA:                'Consumo de SPA',
  EMOCIONAL:          'Emocional',
  DUELO:              'Proceso de duelo',
  ACADEMICO:          'Académico',
  VOCACIONAL:         'Orientación vocacional',
  PSICOLOGICA:        'Psicológica',
  ORIENTACION_SEXUAL: 'Orientación sexual',
  OTRA:               'Otra',
};

export const MOTIVOS: MotivoConsulta[] = [
  'SPA', 'EMOCIONAL', 'DUELO', 'ACADEMICO',
  'VOCACIONAL', 'PSICOLOGICA', 'ORIENTACION_SEXUAL', 'OTRA',
];

export interface HistoriaPsicologica {
  id: string;
  studentCode: string;
  studentName?: string;
  motivoConsulta: MotivoConsulta;
  motivoPersonalizado?: string;
  fecha: string;
  problematicaActual: string;
  diagnostico: string;
  abordajePsicoterapeutico: string;
  pronostico: string;
  planTrabajo: string;
  observaciones?: string;
  psicologoCode: string;
  psicologoName?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CrearHistoriaPsicologicaPayload {
  studentCode: string;
  motivoConsulta: MotivoConsulta;
  motivoPersonalizado?: string;
  fecha: string;
  problematicaActual: string;
  diagnostico: string;
  abordajePsicoterapeutico: string;
  pronostico: string;
  planTrabajo: string;
  observaciones?: string;
  psicologoCode: string;
}

// ── Servicio ─────────────────────────────────────────────────────────────────

export const historiaPsicologicaService = {
  listarPorEstudiante: async (studentCode: string): Promise<HistoriaPsicologica[]> => {
    const { data } = await followupApi.get<HistoriaPsicologica[]>(
      API_ENDPOINTS.followup.psicologoHistoriaPsicologicaByStudent(studentCode),
    );
    return data;
  },

  crear: async (payload: CrearHistoriaPsicologicaPayload): Promise<HistoriaPsicologica> => {
    const { data } = await followupApi.post<HistoriaPsicologica>(
      API_ENDPOINTS.followup.psicologoHistoriaPsicologica,
      payload,
    );
    return data;
  },

  actualizarObservaciones: async (id: string, observaciones: string): Promise<void> => {
    await followupApi.patch(
      API_ENDPOINTS.followup.psicologoHistoriaPsicologicaObservaciones(id),
      { observaciones },
    );
  },
};
