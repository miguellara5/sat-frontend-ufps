import { siaApi, followupApi } from '../../../lib/axios';

export interface EstudianteSIAPerfil {
  codigo: string;
  nombre: string;
  apellido: string;
  correo: string;
  programa: string;
  ac012: boolean;
  riesgo: number;
  estado: string;
}

export interface CursoEstudiante {
  codigo: string;
  nombre: string;
  grupo: string;
  carrera?: string;
  semestre?: number;
  docenteNombre?: string;
}

export interface EntradaBitacoraAPI {
  id: string;
  student: string;
  text: string;
  role: string;
  createdAt?: string;
  fecha?: string;
}

export const estudiantePropioService = {
  getPerfil: (codigo: string) =>
    siaApi.get<EstudianteSIAPerfil>(`/api/sia/estudiantes/${codigo}`),

  getPerfilByEmail: (email: string) =>
    siaApi.get<EstudianteSIAPerfil>(
      `/api/sia/estudiantes/email/${encodeURIComponent(email)}`,
    ),

  getCursos: (codigo: string) =>
    siaApi.get<CursoEstudiante[]>(`/api/sia/estudiantes/${codigo}/cursos`),

  getCursosAc012: (codigo: string) =>
    siaApi.get<CursoEstudiante[]>(`/api/sia/estudiantes/${codigo}/cursos/ac012`),

  getBitacora: (codigo: string) =>
    followupApi.get<EntradaBitacoraAPI[]>(`/api/v1/binnacle/${codigo}`),
};
