/**
 * Rutas alineadas con SAT_Postman_Collection.json (AWS EC2).
 * Prefijo base en axios: /api → el gateway reenvía a cada microservicio.
 */
export const API_ENDPOINTS = {
  auth: {
    login: '/v1/auth/login',
    refresh: '/v1/auth/refresh',
    validate: '/v1/auth/validate',
    google: '/auth/google',
    adminUsuarios: '/auth/admin/usuarios',
    adminRoles: '/auth/admin/roles',
    mePassword: '/auth/me/password',
    me: '/auth/me',
  },
  alerts: {
    ac012Legacy: '/alertas/riesgo/estudiantes/ac012',
    ac012V1: '/v1/alerts/risk/students/ac012',
    sync: '/alertas/riesgo/sync',
    porPrograma: (programa: string) => `/alertas/riesgo/programa/${programa}`,
    porDocente: (codigo: string) => `/alertas/riesgo/docente/${codigo}`,
    todos: '/alertas/riesgo/todos',
  },
  followup: {
    postulaciones: '/postulaciones',
    postulacionEstado: (id: string) => `/postulaciones/${id}/estado`,
    postulacionesEstudiante: (codigo: string) => `/postulaciones/estudiante/${codigo}`,
    binnacle: '/v1/binnacle',
    binnacleByStudent: (codigo: string) => `/v1/binnacle/${codigo}`,
    sugerencias: '/sugerencias',
    sugerenciaEstado: (id: string) => `/sugerencias/${id}/estado`,
    actividades: '/actividades',
    actividadById: (id: string) => `/actividades/${id}`,
  },
  sia: {
    programas: '/sia/programas',
    facultades: '/sia/facultades',
    materiasRiesgo: (programa: string) => `/sia/programas/${programa}/materias/riesgo`,
    cursoEstudiantes: (programa: string, curso: string, grupo: string) =>
      `/sia/programas/${programa}/cursos/${curso}/grupos/${grupo}/estudiantes`,
    docenteByEmail: (email: string) => `/sia/docentes/email/${encodeURIComponent(email)}`,
    docenteCursos: (codigo: string) => `/sia/docentes/${codigo}/cursos`,
    estudiantesGrupo: (codCar: string, codMat: string, grupo: string) =>
      `/sia/docentes/${codCar}/cursos/${codMat}/grupo/${grupo}/estudiantes`,
    programaSemestreCursos: (programa: string, semestre: string) =>
      `/sia/programas/${programa}/semestres/${semestre}/cursos`,
  },
} as const
