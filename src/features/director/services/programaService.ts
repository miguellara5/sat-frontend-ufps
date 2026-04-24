import { siaApi } from '../../../lib/axios';

export interface CursoPrograma {
  codigo: string;
  nombre: string;
  semestre: number;
  grupo?: string;
  docenteNombre?: string;
}

export interface GrupoAc012 {
  grupo: string;
  totalEstudiantes: number;
  ac012: number;
}

/** Perfil de estudiante tal como lo retorna el SIA (con campo riesgo 1-5) */
export interface EstudianteProgramaSIA {
  codigo: string;
  nombre: string;
  apellido: string;
  correo: string;
  programa: string;
  ac012: boolean;
  /** Nivel de riesgo calculado por el SIA: 1 (sin riesgo) – 5 (crítico) */
  riesgo: number;
  estado: string;
}

export const programaService = {
  getSemestres: (programa: string) =>
    siaApi.get<{ semestres: number }>(`/api/sia/programas/${programa}/semestres`),

  getCursosSemestre: (programa: string, semestre: number) =>
    siaApi.get<CursoPrograma[]>(
      `/api/sia/programas/${programa}/semestres/${semestre}/cursos`,
    ),

  getGruposAc012: (programa: string) =>
    siaApi.get<GrupoAc012[]>(`/api/sia/programas/${programa}/cursos/AC012/grupos`),

  getTotalEstudiantes: (programa: string) =>
    siaApi.get<{ programa: string; total: number }>(
      `/api/sia/programas/${programa}/total/estudiantes`,
    ),

  getTotalAc012: (programa: string) =>
    siaApi.get<{ type: string; programa: string; total: number }>(
      `/api/sia/programas/${programa}/total/estudiantes/ac012`,
    ),

  /**
   * Lista todos los estudiantes activos del programa con su nivel de riesgo.
   * Endpoint SIA: GET /api/sia/estudiantes/programa/{programa}
   */
  getEstudiantesPrograma: (programa: string) =>
    siaApi.get<EstudianteProgramaSIA[]>(
      `/api/sia/estudiantes/programa/${programa}`,
    ),

  /**
   * Busca un estudiante por código dentro del programa.
   * Endpoint SIA: GET /api/sia/estudiantes/{codigo}
   */
  getEstudiantePorCodigo: (codigo: string) =>
    siaApi.get<EstudianteProgramaSIA>(`/api/sia/estudiantes/${codigo}`),
};
