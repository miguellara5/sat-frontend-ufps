/**
 * Rutas alineadas con SAT_Postman_Collection.json (AWS EC2).
 * Prefijo base en axios: /api → el gateway reenvía a cada microservicio.
 */
export const API_ENDPOINTS = {
  auth: {
    loginStudent:        '/v1/auth/login/student',
    loginStaff:        '/v1/auth/login/staff',
    refresh:      '/v1/auth/refresh',
    logout:       '/v1/auth/logout',
    validate:     '/v1/auth/validate',
    google:       '/auth/google',
    adminUsuarios:'/auth/admin/usuarios',
    adminRoles:   '/auth/admin/roles',
    mePassword:   '/auth/me/password',
    me:           '/auth/me',
    forgotPassword: '/auth/forgot-password',
    resetPassword:  '/auth/reset-password',
  },
  alerts: {
    ac012Legacy: '/alertas/riesgo/estudiantes/ac012',
    ac012V1: '/v1/alerts/risk/students/ac012',
    sync: '/alertas/riesgo/sync',
    porPrograma: (programa: string) => `/alertas/riesgo/programa/${programa}`,
    porDocente: (codigo: string) => `/alertas/riesgo/docente/${codigo}`,
    porEstudiante: (codigo: string) => `/alertas/riesgo/estudiante/${codigo}`,
    todos: '/alertas/riesgo/todos',
    historialEstudiante: (codigo: string) => `/alertas/riesgo/estudiante/${codigo}/historial`,
  },
  students: {
    byCode: (codigo: string) => `/v1/students/${codigo}`,
    courses: (codigo: string) => `/v1/students/${codigo}/courses`,
    personalInfo: (codigo: string) => `/v1/students/${codigo}/personal-info`,
    academicRecord: (codigo: string) => `/v1/students/${codigo}/academic-record`,
    dossier: (codigo: string) => `/v1/students/${codigo}/dossier`,
  },
  followup: {
    postulaciones: '/postulaciones/all',
    postulacionEstado: (id: string) => `/postulaciones/${id}/estado`,
    postulacionesEstudiante: (codigo: string) => `/postulaciones/estudiante/${codigo}`,
    postulacionesAc012Auto: '/postulaciones/ac012/auto',
    binnacle: '/v1/binnacle',
    binnacleByStudent: (codigo: string) => `/v1/binnacle/${codigo}`,
    sugerencias: '/suggestions',
    sugerenciaEstado: (id: string) => `/suggestions/${id}/status`,
    actividades: '/activities',
    actividadById:         (id: string) => `/activities/${id}`,
    actividadActivar:      (id: string) => `/activities/${id}/activate`,
    actividadDesactivar:   (id: string) => `/activities/${id}/deactivate`,
    actividadReprogramar:  (id: string) => `/activities/${id}/reschedule`,
    actividadAsistentes:   (id: string) => `/activities/${id}/attendees`,
    actividadAsistencia:   (id: string) => `/activities/${id}/attendance`,
    actividadesEstudiante: (codigo: string) => `/activities/student/${codigo}`,
    // Citas (colección separada "citas")
    citas: '/citas',
    citaById:        (id: string) => `/citas/${id}`,
    citaActivar:     (id: string) => `/citas/${id}/activate`,
    citaDesactivar:  (id: string) => `/citas/${id}/deactivate`,
    citaReprogramar: (id: string) => `/citas/${id}/reschedule`,
    citaAsistentes:  (id: string) => `/citas/${id}/attendees`,
    // aliases en inglés apuntando a rutas en español (compatibilidad)
    applications: '/postulaciones',             // POST crear
    applicationsGet: '/postulaciones/all',       // GET listar (sub-ruta explícita)
    applicationStatus: (id: string) => `/postulaciones/${id}/estado`,
    applicationsByStudent: (codigo: string) => `/postulaciones/estudiante/${codigo}`,
    // Historia psicológica
    psicologoHistoriaPsicologica:              '/psychological-history',
    psicologoHistoriaPsicologicaByStudent:     (code: string) => `/psychological-history/student/${code}`,
    psicologoHistoriaPsicologicaById:          (id: string)   => `/psychological-history/${id}`,
    psicologoHistoriaPsicologicaObservaciones: (id: string)   => `/psychological-history/${id}/observations`,
    // Historia familiar (psicólogo)
    psicologoHistoriaFamiliar:                 '/family-history',
    psicologoHistoriaFamiliarByStudent:        (code: string) => `/family-history/student/${code}`,
    psicologoHistoriaFamiliarById:             (id: string)   => `/family-history/${id}`,
    // Historia clínica (médico)
    medicoHistoriaClinica:                     '/medical-history',
    medicoHistoriaClinicaByStudent:            (code: string) => `/medical-history/student/${code}`,
    medicoHistoriaClinicaById:                 (id: string)   => `/medical-history/${id}`,
  },
  sia: {
    programas: '/sia/programas',
    facultades: '/sia/facultades',
    periodos: '/sia/periodos',
    estudianteByCode: (codigo: string) => `/sia/estudiantes/${encodeURIComponent(codigo)}`,
    estudianteCursosAc012: (codigo: string) =>
      `/sia/estudiantes/${encodeURIComponent(codigo)}/cursos/ac012`,
    materiasRiesgo: (programa: string) => `/sia/programas/${programa}/materias/riesgo`,
    cursoEstudiantes: (programa: string, curso: string, grupo: string) =>
      `/sia/programas/${programa}/cursos/${curso}/grupos/${grupo}/estudiantes`,
    docenteByEmail: (email: string) => `/sia/docentes/email/${encodeURIComponent(email)}`,
    docenteCursos: (codigo: string) => `/sia/docentes/${codigo}/cursos`,
    estudiantesGrupo: (codCar: string, codMat: string, grupo: string) =>
      `/sia/docentes/${codCar}/cursos/${codMat}/grupo/${grupo}/estudiantes`,
    programaSemestres: (programa: string) =>
      `/sia/programas/${programa}/semestres`,
    programaSemestreCursos: (programa: string, semestre: string) =>
      `/sia/programas/${programa}/semestres/${semestre}/cursos`,
  },
  reports: {
    catalog: '/v1/reports/catalog',
    byType: (type: string) => `/v1/reports/${type}`,
    export: (type: string) => `/v1/reports/${type}/export`,
  },
} as const;
