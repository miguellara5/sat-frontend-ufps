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
};
