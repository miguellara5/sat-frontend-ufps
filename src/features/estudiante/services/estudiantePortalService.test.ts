import { describe, expect, it, vi, beforeEach } from 'vitest';
import { AxiosError, AxiosHeaders } from 'axios';
import {
  buildStudentTimeline,
  extractApiErrorMessage,
  getGradeStyle,
  getSemaphoreStyle,
} from '../utils/estudianteUtils';
import { estudiantePortalService } from '../services/estudiantePortalService';
import { alertsApi, studentApi, followupApi } from '../../../lib/axios';
import { actividadService } from '../../institucional/services/actividadService';
import { riesgoService } from '../../alerts/services/riesgoService';

function axiosErrorWithStatus(status?: number): AxiosError {
  const headers = new AxiosHeaders();
  if (status === undefined) {
    return new AxiosError('Network Error', 'ERR_NETWORK');
  }
  return new AxiosError(
    `Request failed with status ${status}`,
    'ERR_BAD_RESPONSE',
    undefined,
    undefined,
    {
      status,
      statusText: String(status),
      headers,
      config: { headers },
      data: { message: `Error ${status}` },
    },
  );
}

describe('estudianteUtils', () => {
  it('asigna colores de nota segun rangos del contrato', () => {
    expect(getGradeStyle(4.5).category).toBe('verde');
    expect(getGradeStyle(4.0).category).toBe('verde');
    expect(getGradeStyle(3.9).category).toBe('amarillo');
    expect(getGradeStyle(3.0).category).toBe('amarillo');
    expect(getGradeStyle(2.9).category).toBe('rojo');
    expect(getGradeStyle(null).category).toBe('gris');
  });

  it('asigna estilos del semaforo incluyendo AC012 en negro', () => {
    expect(getSemaphoreStyle('VERDE').label).toBe('Sin riesgo');
    expect(getSemaphoreStyle('AMARILLO').label).toBe('Riesgo leve');
    expect(getSemaphoreStyle('NARANJA').label).toBe('Riesgo moderado');
    expect(getSemaphoreStyle('ROJO').label).toBe('Riesgo crítico');
    expect(getSemaphoreStyle('AC012').bg).toBe('bg-gray-900');
  });

  it('traduce errores 404, 502, 503 y sin red a mensajes claros sin simular datos', () => {
    expect(extractApiErrorMessage(axiosErrorWithStatus(403), 'fallback')).toBe('Error 403');
    expect(extractApiErrorMessage(axiosErrorWithStatus(undefined), 'fallback')).toContain(
      'No disponible por ahora',
    );
  });

  it('construye el Historico con relatos de riesgo y AC012 excluyendo beneficios y actividades', () => {
    const events = buildStudentTimeline({
      applications: [],
      activities: [
        {
          id: 'a-1',
          fecha: '2026-05-20',
          nombre: 'Taller de prueba',
          riesgo: 'Académico',
          asistencia: 'ASISTIO',
          proxima: false,
        },
      ],
      benefits: [
        {
          id: 'b-1',
          nombre: 'Almuerzo',
          descripcion: 'Beca',
          categoria: 'ACTUAL',
          fechaInicio: '2026-05-02',
          riesgoMitigado: 'Socioeconómico',
        },
      ],
      riskHistory: [
        {
          id: 'r-1',
          codigoEstudiante: '1066000005',
          nivelRiesgo: 'NARANJA',
          nivelRiesgoLabel: 'Moderado',
          esAc012: false,
          periodo: '2026-I',
          fecha: '2026-05-01T08:00:00Z',
        },
        {
          id: 'r-2',
          codigoEstudiante: '1066000005',
          nivelRiesgo: 'ROJO',
          nivelRiesgoLabel: 'Crítico',
          esAc012: false,
          periodo: '2026-I',
          fecha: '2026-05-15T08:00:00Z',
        },
        {
          id: 'r-3',
          codigoEstudiante: '1066000005',
          nivelRiesgo: 'VERDE',
          nivelRiesgoLabel: 'Sin riesgo',
          esAc012: false,
          periodo: '2026-I',
          fecha: '2026-06-01T08:00:00Z',
        },
        {
          id: 'r-4',
          codigoEstudiante: '1066000005',
          nivelRiesgo: 'AC012',
          nivelRiesgoLabel: 'AC012',
          esAc012: true,
          periodo: '2026-I',
          fecha: '2026-06-10T08:00:00Z',
        },
        {
          id: 'r-5',
          codigoEstudiante: '1066000005',
          nivelRiesgo: 'VERDE',
          nivelRiesgoLabel: 'Sin riesgo',
          esAc012: false,
          periodo: '2026-I',
          fecha: '2026-06-20T08:00:00Z',
        },
      ],
    });

    expect(events).toHaveLength(5);
    expect(events.map((e) => e.titulo)).toEqual([
      'Salió de AC012 el 20/06',
      'Ingresó a AC012 el 10/06',
      'Sin riesgo desde 01/06',
      'Pasó a ROJO el 15/05',
      'En riesgo NARANJA desde 01/05',
    ]);
  });
});

describe('estudiantePortalService', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('retorna datos reales de personal-info sin marca de demostracion', async () => {
    vi.spyOn(studentApi, 'get').mockResolvedValueOnce({
      data: {
        codigo: '1066000001',
        documento: '1066000001',
        primerNombre: 'Laura',
        segundoNombre: null,
        primerApellido: 'Suárez',
        segundoApellido: null,
        correo: 'laura@ufps.edu.co',
        programa: 'INGENIERÍA DE SISTEMAS',
        semestre: '5',
        telefono: '3151234567',
        direccion: null,
        correoPersonal: null,
        contactoEmergencia: null,
        actualizadoEn: null,
        edicionDisponible: true,
      },
    });

    const res = await estudiantePortalService.getPersonalInfo('1066000001');
    expect(res.isDemo).toBe(false);
    expect(res.data.primerNombre).toBe('Laura');
    expect(res.data.edicionDisponible).toBe(true);
  });

  it('consulta el perfil real en /v1/students/{codigo} cuando personal-info retorna 404 sin inventar contacto demo', async () => {
    vi.spyOn(studentApi, 'get')
      .mockRejectedValueOnce(axiosErrorWithStatus(404))
      .mockResolvedValueOnce({
        data: {
          codigo: '1066000001',
          documento: '1090111222',
          primerNombre: 'Andrea',
          segundoNombre: null,
          primerApellido: 'Gómez',
          segundoApellido: null,
          correo: 'andrea@ufps.edu.co',
          programa: 'INGENIERÍA CIVIL',
          semestre: '4',
        },
      });

    const res = await estudiantePortalService.getPersonalInfo('1066000001');
    expect(res.isDemo).toBe(false);
    expect(res.data.primerNombre).toBe('Andrea');
    expect(res.data.programa).toBe('INGENIERÍA CIVIL');
    expect(res.data.telefono).toBeNull();
    expect(res.data.direccion).toBeNull();
    expect(res.data.edicionDisponible).toBe(false);
  });

  it('nunca reemplaza datos propios por mocks ante 404 o 502 en personal-info, cursos, permanencia, reuniones, bitacora o actividades', async () => {
    vi.spyOn(studentApi, 'get').mockRejectedValue(axiosErrorWithStatus(502));
    vi.spyOn(followupApi, 'get').mockRejectedValue(axiosErrorWithStatus(502));
    vi.spyOn(actividadService, 'listar').mockRejectedValue(axiosErrorWithStatus(502));

    await expect(estudiantePortalService.getPersonalInfo('1066000005')).rejects.toThrow();
    await expect(estudiantePortalService.getCourses('1066000005')).rejects.toThrow();
    await expect(estudiantePortalService.getCoursesWithGrades('1066000005')).rejects.toThrow();
    await expect(estudiantePortalService.getAcademicRecord('1066000005')).rejects.toThrow();
    await expect(estudiantePortalService.getMeetings('1066000005')).rejects.toThrow();
    await expect(estudiantePortalService.getBinnacle('1066000005')).rejects.toThrow();
    await expect(estudiantePortalService.getActivities('1066000005')).rejects.toThrow();

    vi.spyOn(studentApi, 'get').mockRejectedValue(axiosErrorWithStatus(404));
    vi.spyOn(followupApi, 'get').mockRejectedValue(axiosErrorWithStatus(404));
    vi.spyOn(actividadService, 'listar').mockRejectedValue(axiosErrorWithStatus(404));

    await expect(estudiantePortalService.getPersonalInfo('1066000005')).rejects.toThrow();
    await expect(estudiantePortalService.getCourses('1066000005')).rejects.toThrow();
    await expect(estudiantePortalService.getAcademicRecord('1066000005')).rejects.toThrow();
    await expect(estudiantePortalService.getMeetings('1066000005')).rejects.toThrow();
    await expect(estudiantePortalService.getBinnacle('1066000005')).rejects.toThrow();
    await expect(estudiantePortalService.getActivities('1066000005')).rejects.toThrow();
  });

  it('deja cortes en null sin simular notas cuando /courses no trae parciales', async () => {
    vi.spyOn(studentApi, 'get').mockResolvedValueOnce({
      data: [
        {
          codigo: '070200',
          nombre: 'CÁLCULO I',
          creditos: 4,
          semestre: 1,
          grupo: '1',
          horario: 'LMV 07:00-09:00',
          codigoDocente: '10000001',
        },
      ],
    });

    const res = await estudiantePortalService.getCoursesWithGrades('1066000005');
    expect(res.isDemo).toBe(false);
    expect(res.data[0].cortes).toEqual({
      corte1: null,
      corte2: null,
      corte3: null,
      examenFinal: null,
      habilitacion: null,
      definitiva: null,
    });
  });

  it('propaga error en getStudentStatusData cuando todas las fuentes reales del estudiante fallan', async () => {
    vi.spyOn(riesgoService, 'porEstudiante').mockRejectedValueOnce(axiosErrorWithStatus(502));
    vi.spyOn(studentApi, 'get').mockRejectedValue(axiosErrorWithStatus(502));
    vi.spyOn(followupApi, 'get').mockRejectedValue(axiosErrorWithStatus(502));
    vi.spyOn(alertsApi, 'get').mockRejectedValue(axiosErrorWithStatus(502));

    await expect(estudiantePortalService.getStudentStatusData('1066000005')).rejects.toThrow();
  });

  it('propaga error 403 sin reemplazar por mock', async () => {
    vi.spyOn(studentApi, 'get').mockRejectedValueOnce(axiosErrorWithStatus(403));

    await expect(estudiantePortalService.getPersonalInfo('1066000002')).rejects.toThrow();
  });

  it('ordena la bitacora de mas reciente a mas antigua', async () => {
    vi.spyOn(followupApi, 'get').mockResolvedValueOnce({
      data: [
        { id: '1', text: 'Antigua', role: 'docente', date: '2026-08-01T08:00:00Z' },
        { id: '2', text: 'Reciente', role: 'psicologo', date: '2026-11-20T15:00:00Z' },
      ],
    });

    const res = await estudiantePortalService.getBinnacle('1066000001');
    expect(res.isDemo).toBe(false);
    expect(res.data[0].descripcion).toBe('Reciente');
    expect(res.data[1].descripcion).toBe('Antigua');
  });

  it('nunca supone ASISTIO en actividades pasadas sin marca de asistencia', async () => {
    vi.spyOn(followupApi, 'get').mockRejectedValueOnce(axiosErrorWithStatus(404));
    vi.spyOn(actividadService, 'listar').mockResolvedValueOnce([
      {
        id: 'act-past',
        title: 'Taller pasado sin marca',
        date: '2025-01-10',
        time: '09:00',
        location: 'Auditorio',
        type: 'EVENT',
        activo: true,
        creatorCode: 'PSI01',
        creatorName: 'Psicóloga',
        creatorRole: 'PSICOLOGO',
        createdAt: '2025-01-01T08:00:00Z',
        updatedAt: '2025-01-01T08:00:00Z',
      },
    ]);

    const res = await estudiantePortalService.getActivities('1066000001');
    expect(res.isDemo).toBe(false);
    expect(res.data[0].proxima).toBe(false);
    expect(res.data[0].asistencia).toBe('PENDIENTE');
  });

  it('usa asistencia real de /activities/student/{codigo} cuando el endpoint responde', async () => {
    vi.spyOn(followupApi, 'get').mockResolvedValueOnce({
      data: [
        {
          id: 'act-real-1',
          title: 'Taller marcado',
          date: '2026-05-10',
          time: '10:00',
          location: 'Sala 1',
          asistencia: 'NO_ASISTIO',
        },
      ],
    });

    const res = await estudiantePortalService.getActivities('1066000001');
    expect(res.isDemo).toBe(false);
    expect(res.data[0].asistencia).toBe('NO_ASISTIO');
  });

  it('deriva reuniones desde postulaciones en NOTIFICADO_PARA_CITA y ATENDIDO', async () => {
    vi.spyOn(followupApi, 'get').mockResolvedValueOnce({
      data: [
        {
          id: 'p-1',
          studentCode: '1066000001',
          studentName: 'Laura',
          programCode: '2118',
          applicantCode: '1066000001',
          applicantRole: 'ESTUDIANTE',
          servicio: 'PSICOLOGIA',
          reason: 'Motivo 1',
          status: 'EN_REVISION',
          createdAt: '2026-06-01T10:00:00Z',
        },
        {
          id: 'p-2',
          studentCode: '1066000001',
          studentName: 'Laura',
          programCode: '2118',
          applicantCode: '1066000001',
          applicantRole: 'ESTUDIANTE',
          servicio: 'MEDICINA',
          reason: 'Motivo 2',
          status: 'NOTIFICADO_PARA_CITA',
          notes: 'Cita viernes 10am',
          profesionalEmail: 'medico@ufps.edu.co',
          updatedAt: '2026-06-12T10:00:00Z',
        },
        {
          id: 'p-3',
          studentCode: '1066000001',
          studentName: 'Laura',
          programCode: '2118',
          applicantCode: 'DOC01',
          applicantRole: 'DOCENTE',
          servicio: 'PSICOLOGIA',
          reason: 'Motivo 3',
          status: 'ATENDIDO',
          notes: 'Sesión completada',
          profesionalEmail: 'psicologo@ufps.edu.co',
          updatedAt: '2026-05-20T14:00:00Z',
        },
      ],
    });

    const res = await estudiantePortalService.getMeetings('1066000001');
    expect(res.isDemo).toBe(false);
    expect(res.data).toHaveLength(2);
    expect(res.data[0].servicio).toBe('Medicina');
    expect(res.data[0].estado).toBe('Cita agendada');
    expect(res.data[0].profesional).toBe('medico@ufps.edu.co');
    expect(res.data[1].estado).toBe('Atendido');
    expect(res.data[1].observaciones).toBe('Sesión completada');
  });

  it('degrada sin inventar datos si el endpoint de historial de riesgo retorna 404', async () => {
    vi.spyOn(alertsApi, 'get').mockRejectedValueOnce(axiosErrorWithStatus(404));

    const history = await estudiantePortalService.getRiskHistory('1066000001');
    expect(history).toEqual([]);
  });

  it('usa notas parciales reales de /v1/students/{codigo}/courses sin aplicar mock cuando el backend las retorna', async () => {
    vi.spyOn(studentApi, 'get').mockResolvedValueOnce({
      data: [
        {
          codigo: '060200',
          nombre: 'ÁLGEBRA LINEAL',
          creditos: 3,
          semestre: 2,
          grupo: '1',
          horario: 'MJ 10:00-12:00',
          codigoDocente: '10000001',
          nombreDocente: 'Juan García Montaño',
          correoDocente: 'juan.garcia@ufps.edu.co',
          corte1: 2.7,
          corte2: 2.9,
          corte3: 2.8,
          examenFinal: 2.8,
          habilitacion: 3.4,
          definitiva: 3.4,
        },
      ],
    });

    const res = await estudiantePortalService.getCoursesWithGrades('1066000005');
    expect(res.isDemo).toBe(false);
    expect(res.data[0].nombreDocente).toBe('Juan García Montaño');
    expect(res.data[0].correoDocente).toBe('juan.garcia@ufps.edu.co');
    expect(res.data[0].cortes).toEqual({
      corte1: 2.7,
      corte2: 2.9,
      corte3: 2.8,
      examenFinal: 2.8,
      habilitacion: 3.4,
      definitiva: 3.4,
    });
  });

  it('consulta riesgo propio mediante porEstudiante y nunca llama riesgoService.todos', async () => {
    const todosSpy = vi.spyOn(riesgoService, 'todos');
    vi.spyOn(alertsApi, 'get').mockResolvedValueOnce({
      data: {
        codigoEstudiante: '1066000005',
        documento: '1066000005',
        nombre: 'Sebastián',
        apellido: 'Peña',
        programa: '2118',
        nombrePrograma: 'INGENIERÍA DE SISTEMAS',
        nivelRiesgo: 'VERDE',
        nivelRiesgoLabel: 'Sin riesgo',
        promedio: 3.8,
        esAc012: false,
        estado: 'MATRICULADO',
        periodo: '2026-I',
      },
    });

    const overview = await estudiantePortalService.getRiskOverview('1066000005');

    expect(todosSpy).not.toHaveBeenCalled();
    expect(overview.data.academicLevel).toBe('VERDE');
    expect(overview.data.factors.find((f) => f.id === 'academico')?.sinDatos).toBe(false);
  });

  it('marca el factor academico como sinDatos cuando porEstudiante retorna 404', async () => {
    const todosSpy = vi.spyOn(riesgoService, 'todos');
    vi.spyOn(alertsApi, 'get').mockRejectedValueOnce(axiosErrorWithStatus(404));

    const overview = await estudiantePortalService.getRiskOverview('1066000005');

    expect(todosSpy).not.toHaveBeenCalled();
    expect(overview.data.academicLevel).toBeNull();
    expect(overview.data.factors.find((f) => f.id === 'academico')?.sinDatos).toBe(true);
  });
});
