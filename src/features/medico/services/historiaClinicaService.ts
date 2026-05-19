/**
 * Servicio de historia clínica del médico.
 * Usa el endpoint /api/medical-history del backend (followup-service).
 * Colección MongoDB: medical_history (separada de family_history del psicólogo).
 */
import { followupApi } from '../../../lib/axios';
import { API_ENDPOINTS } from '../../../config/apiEndpoints';

// ── Tipos ─────────────────────────────────────────────────────────────────────

export interface HistoriaClinica {
  id: string;
  studentCode: string;
  antecedentesPatologicos: string;    // enfermedades crónicas, diagnósticos
  antecedentesFarmacologicos: string; // medicamentos, tratamientos actuales
  antecedentesQuirurgicos: string;    // cirugías previas
  antecedentesAlergicos: string;      // alergias
  antecedentesTraumaticos: string;    // accidentes, lesiones
  observaciones?: string;
  medicoCode: string;
  createdAt: string;
  updatedAt: string;
}

export interface CrearHistoriaClinicaPayload {
  studentCode: string;
  antecedentesPatologicos: string;
  antecedentesFarmacologicos: string;
  antecedentesQuirurgicos: string;
  antecedentesAlergicos: string;
  antecedentesTraumaticos: string;
  observaciones?: string;
  medicoCode: string;
}

export type ActualizarHistoriaClinicaPayload = Omit<
  CrearHistoriaClinicaPayload,
  'studentCode' | 'medicoCode'
>;

// ── Servicio ──────────────────────────────────────────────────────────────────

export const historiaClinicaService = {
  obtenerPorEstudiante: async (
    studentCode: string,
  ): Promise<HistoriaClinica | null> => {
    try {
      const { data } = await followupApi.get<HistoriaClinica>(
        API_ENDPOINTS.followup.medicoHistoriaClinicaByStudent(studentCode),
      );
      return data;
    } catch {
      return null;
    }
  },

  crear: async (
    payload: CrearHistoriaClinicaPayload,
  ): Promise<HistoriaClinica> => {
    const { data } = await followupApi.post<HistoriaClinica>(
      API_ENDPOINTS.followup.medicoHistoriaClinica,
      payload,
    );
    return data;
  },

  actualizar: async (
    id: string,
    payload: ActualizarHistoriaClinicaPayload,
  ): Promise<HistoriaClinica> => {
    const { data } = await followupApi.put<HistoriaClinica>(
      API_ENDPOINTS.followup.medicoHistoriaClinicaById(id),
      payload,
    );
    return data;
  },
};

