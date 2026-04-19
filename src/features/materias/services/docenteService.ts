import { siaApi } from '../../../lib/axios';

export interface DocentePerfil {
  codigo: string;
  documento: string;
  nombre: string;
  apellido: string;
  correo: string;
  esActivo: boolean;
}

export interface CursoDocente {
  codigo: string;
  nombre: string;
  grupo: string;
  carrera: string;
  semestre?: number;
}

export interface EstudianteGrupo {
  codigo: string;
  nombre: string;
  apellido: string;
  correo?: string;
  ac012?: boolean;
}

export interface EstudiantesGrupoPaginado {
  totalPaginas: number;
  estudiantes: EstudianteGrupo[];
}

export const docenteService = {
  getPerfil: (codigo: string) =>
    siaApi.get<DocentePerfil>(`/api/sia/docentes/${codigo}`),

  getPerfilByEmail: (email: string) =>
    siaApi.get<DocentePerfil>(`/api/sia/docentes/email/${encodeURIComponent(email)}`),

  getCursos: (codigo: string) =>
    siaApi.get<CursoDocente[]>(`/api/sia/docentes/${codigo}/cursos`),

  getEstudiantesGrupo: (
    carrera: string,
    materia: string,
    grupo: string,
    pagina = 0,
    tamano = 50,
  ) =>
    siaApi.get<EstudiantesGrupoPaginado>(
      `/api/sia/docentes/${carrera}/cursos/${materia}/grupo/${grupo}/estudiantes`,
      { params: { pagina, tamano } },
    ),

  getEstudiantesAc012Grupo: (carrera: string, materia: string, grupo: string) =>
    siaApi.get<EstudianteGrupo[]>(
      `/api/sia/docentes/${carrera}/cursos/${materia}/grupo/${grupo}/estudiantes/ac012`,
    ),

  getTodosEstudiantes: (codigo: string) =>
    siaApi.get<EstudianteGrupo[]>(`/api/sia/docentes/${codigo}/estudiantes`),
};
