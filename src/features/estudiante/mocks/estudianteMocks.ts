import type {
  AcademicRecord,
  CourseCutGrades,
  RiskFactorItem,
  SessionStudentContext,
  StudentActivityItem,
  StudentBaseProfile,
  StudentBenefit,
  StudentBinnacleItem,
  StudentCourse,
  StudentMeetingItem,
  StudentPersonalInfo,
} from '../types/estudianteTypes';

export const MOCK_CONTACT_DEFAULTS = {
  telefono: '3151234567',
  direccion: 'Av. Gran Colombia No. 12E-96',
  correoPersonal: 'contacto.personal@ejemplo.com',
  contactoEmergencia: {
    nombre: 'Contacto familiar registrado',
    telefono: '3104567890',
  },
  actualizadoEn: '2026-09-15T14:30:00Z',
  edicionDisponible: false,
} as const;

/**
 * Construye el perfil personal combinando un perfil real de SIA con datos de contacto de demostración.
 */
export function mergeRealProfileWithDemoContact(profile: StudentBaseProfile): StudentPersonalInfo {
  return {
    ...profile,
    telefono: MOCK_CONTACT_DEFAULTS.telefono,
    direccion: MOCK_CONTACT_DEFAULTS.direccion,
    correoPersonal: MOCK_CONTACT_DEFAULTS.correoPersonal,
    contactoEmergencia: { ...MOCK_CONTACT_DEFAULTS.contactoEmergencia },
    actualizadoEn: MOCK_CONTACT_DEFAULTS.actualizadoEn,
    edicionDisponible: MOCK_CONTACT_DEFAULTS.edicionDisponible,
  };
}

/**
 * Construye identidad únicamente a partir de la sesión autenticada (sin inventar nombre ni programa).
 */
export function buildPersonalInfoFromSession(
  codigo: string,
  session?: SessionStudentContext,
): StudentPersonalInfo {
  const tokens = (session?.nombre ?? '').trim().split(/\s+/).filter(Boolean);
  const primerNombre = tokens[0] ?? '';
  const segundoNombre = tokens.length >= 4 ? tokens[1] : null;
  const primerApellido = tokens.length >= 3 ? tokens[tokens.length - 2] : (tokens[1] ?? '');
  const segundoApellido = tokens.length >= 3 ? tokens[tokens.length - 1] : null;

  return {
    codigo,
    documento: '',
    primerNombre,
    segundoNombre,
    primerApellido,
    segundoApellido,
    correo: session?.email ?? (session?.username?.includes('@') ? session.username : ''),
    programa: '',
    semestre: '',
    telefono: MOCK_CONTACT_DEFAULTS.telefono,
    direccion: MOCK_CONTACT_DEFAULTS.direccion,
    correoPersonal: MOCK_CONTACT_DEFAULTS.correoPersonal,
    contactoEmergencia: { ...MOCK_CONTACT_DEFAULTS.contactoEmergencia },
    actualizadoEn: MOCK_CONTACT_DEFAULTS.actualizadoEn,
    edicionDisponible: MOCK_CONTACT_DEFAULTS.edicionDisponible,
  };
}

export const MOCK_COURSES: StudentCourse[] = [
  {
    codigo: '080300',
    nombre: 'ESTRUCTURAS DE DATOS',
    creditos: 4,
    semestre: 3,
    grupo: '1',
    horario: 'MJ 14:00-16:00',
    codigoDocente: '10000002',
  },
  {
    codigo: '090400',
    nombre: 'BASE DE DATOS I',
    creditos: 4,
    semestre: 4,
    grupo: '1',
    horario: 'LMV 11:00-13:00',
    codigoDocente: '10000008',
  },
  {
    codigo: '100500',
    nombre: 'REDES DE COMPUTADORES',
    creditos: 3,
    semestre: 5,
    grupo: '1',
    horario: 'MJ 07:00-09:00',
    codigoDocente: '10000012',
  },
  {
    codigo: '110600',
    nombre: 'INGENIERÍA DE SOFTWARE',
    creditos: 4,
    semestre: 6,
    grupo: '1',
    horario: 'LMV 16:00-18:00',
    codigoDocente: '10000002',
  },
];

const SIMULATED_GRADES_BY_INDEX: CourseCutGrades[] = [
  { corte1: 4.3, corte2: 4.1, corte3: 4.5, examenFinal: 4.2, habilitacion: null, definitiva: 4.3 },
  { corte1: 3.4, corte2: 3.6, corte3: 3.2, examenFinal: 3.5, habilitacion: null, definitiva: 3.4 },
  { corte1: 2.5, corte2: 2.8, corte3: 2.4, examenFinal: 2.7, habilitacion: 3.3, definitiva: 3.3 },
  { corte1: 4.0, corte2: null, corte3: null, examenFinal: null, habilitacion: null, definitiva: null },
];

export function getSimulatedGradesForCourse(index: number): CourseCutGrades {
  return SIMULATED_GRADES_BY_INDEX[index % SIMULATED_GRADES_BY_INDEX.length];
}

export function buildMockAcademicRecord(codigo: string): AcademicRecord {
  return {
    codigo,
    fechaIngreso: '2024-1',
    estadoMatricula: 'MATRICULADO',
    semestresCursados: 4,
    promedioPonderado: 3.68,
    creditosAprobados: 64,
    periodos: [
      { periodo: '2024-1', estado: 'CURSADO', promedio: 3.85, creditos: 16 },
      { periodo: '2024-2', estado: 'CURSADO', promedio: 3.62, creditos: 16 },
      { periodo: '2025-1', estado: 'CANCELADO', promedio: null, creditos: 0 },
      { periodo: '2025-2', estado: 'CURSADO', promedio: 3.55, creditos: 16 },
      { periodo: '2026-1', estado: 'CURSADO', promedio: 3.70, creditos: 16 },
    ],
  };
}

export const MOCK_RISK_FACTORS: RiskFactorItem[] = [
  {
    id: 'academico',
    titulo: 'Factor Académico',
    nivel: 'AMARILLO',
    resumen: 'Seguimiento preventivo del rendimiento y hábitos de estudio.',
    variables: [
      'Orientación socio-ocupacional',
      'Tipo de colegio',
      'Rendimiento académico',
      'Calidad del programa',
      'Métodos de estudio',
      'Pruebas Saber',
      'Examen de ingreso',
      'Cualificación docente',
      'Satisfacción con el programa',
    ],
    explicacion:
      'Evalúa el desempeño en asignaturas matriculadas, repitencia, cancelaciones y estrategias de aprendizaje en el programa.',
    mitigacion:
      'Participar en tutorías de Amigos Académicos, talleres de métodos de estudio y asesorías con docentes del departamento.',
    beneficiosSugeridos: ['Amigos académicos', 'Grupos representativos'],
    simulado: true,
  },
  {
    id: 'individual',
    titulo: 'Factor Individual',
    nivel: 'VERDE',
    resumen: 'Aspectos personales, de adaptación y manejo del tiempo.',
    variables: [
      'Edad',
      'Sexo y estado civil',
      'Posición entre hermanos',
      'Entorno familiar',
      'Calamidad o salud',
      'Integración social',
      'Incompatibilidad horaria',
      'Expectativas',
      'Embarazo',
    ],
    explicacion:
      'Agrupa variables personales y de adaptación a la vida universitaria que pueden incidir en la continuidad académica.',
    mitigacion:
      'Acudir oportunamente a orientación psicológica, servicio médico de Bienestar y espacios de integración estudiantil.',
    beneficiosSugeridos: ['Grupos representativos'],
    simulado: true,
  },
  {
    id: 'socioeconomico',
    titulo: 'Factor Socioeconómico',
    nivel: 'NARANJA',
    resumen: 'Condiciones económicas y de sostenimiento durante la carrera.',
    variables: [
      'Estrato',
      'Situación laboral',
      'Situación e ingreso de los padres',
      'Dependencia económica',
      'Personas a cargo',
      'Nivel educativo de los padres',
      'Entorno macroeconómico',
    ],
    explicacion:
      'Analiza las condiciones de apoyo financiero y laboral que influyen en la dedicación y permanencia estudiantil.',
    mitigacion:
      'Postularse a convocatorias de Bienestar Universitario como servicio de almuerzo y beca trabajo.',
    beneficiosSugeridos: ['Servicio de almuerzo', 'Beca trabajo'],
    simulado: true,
  },
  {
    id: 'institucional',
    titulo: 'Factor Institucional',
    nivel: 'VERDE',
    resumen: 'Relación con recursos, apoyos y servicios universitarios.',
    variables: [
      'Normalidad académica',
      'Financiamiento',
      'Recursos universitarios',
      'Orden público',
      'Entorno político',
      'Interacción estudiante-docente',
      'Apoyo académico',
      'Apoyo psicológico',
    ],
    explicacion:
      'Considera el acceso a infraestructura, canales de apoyo académico y acompañamiento psicosocial de la universidad.',
    mitigacion:
      'Aprovechar los programas de acompañamiento de Bienestar Universitario, biblioteca y laboratorios institucionales.',
    beneficiosSugeridos: ['Amigos académicos', 'Beca trabajo'],
    simulado: true,
  },
];

export const MOCK_BENEFITS: StudentBenefit[] = [
  {
    id: 'ben-1',
    nombre: 'Servicio de almuerzo',
    descripcion: 'Subsidio de alimentación diaria en el restaurante universitario durante el periodo académico.',
    categoria: 'ACTUAL',
    fechaInicio: '2026-02-01',
    fechaFin: '2026-06-30',
    riesgoMitigado: 'Socioeconómico',
  },
  {
    id: 'ben-2',
    nombre: 'Amigos académicos',
    descripcion: 'Acompañamiento por pares y tutorías guiadas en asignaturas de alta complejidad.',
    categoria: 'ACTUAL',
    fechaInicio: '2026-02-15',
    fechaFin: '2026-06-15',
    riesgoMitigado: 'Académico',
  },
  {
    id: 'ben-3',
    nombre: 'Grupos representativos',
    descripcion: 'Participación en agrupaciones culturales y deportivas de Bienestar Universitario con estímulo institucional.',
    categoria: 'ANTERIOR',
    fechaInicio: '2025-08-01',
    fechaFin: '2025-12-10',
    riesgoMitigado: 'Individual',
  },
  {
    id: 'ben-4',
    nombre: 'Beca trabajo',
    descripcion: 'Apoyo económico mediante horas de colaboración en dependencias académicas o administrativas.',
    categoria: 'DISPONIBLE',
    fechaInicio: '2026-08-01',
    fechaFin: '2026-12-15',
    riesgoMitigado: 'Socioeconómico e Institucional',
  },
];

export const MOCK_ACTIVITIES: StudentActivityItem[] = [
  {
    id: 'act-1',
    fecha: '2026-12-05',
    hora: '10:00',
    nombre: 'Taller de técnicas de estudio y manejo del tiempo',
    riesgo: 'Académico',
    asistencia: 'PENDIENTE',
    proxima: true,
    lugar: 'Auditorio Eustorgio Colmenares',
  },
  {
    id: 'act-2',
    fecha: '2026-12-12',
    hora: '14:00',
    nombre: 'Jornada informativa de apoyos socioeconómicos UFPS',
    riesgo: 'Socioeconómico',
    asistencia: 'PENDIENTE',
    proxima: true,
    lugar: 'Edificio Bienestar Universitario',
  },
  {
    id: 'act-3',
    fecha: '2026-09-18',
    hora: '09:00',
    nombre: 'Sesión de orientación socio-ocupacional',
    riesgo: 'Académico',
    asistencia: 'ASISTIO',
    proxima: false,
    lugar: 'Sala 204 - Edificio Fundadores',
  },
];

export const MOCK_MEETINGS: StudentMeetingItem[] = [
  {
    id: 'cit-1',
    fecha: '2026-12-08',
    hora: '15:00',
    lugar: 'Consultorio 2 - Bienestar Universitario',
    profesional: 'Psicóloga de Bienestar',
    asistencia: 'PENDIENTE',
    proxima: true,
  },
  {
    id: 'cit-2',
    fecha: '2026-10-14',
    hora: '10:30',
    lugar: 'Consultorio Médico - Bienestar Universitario',
    profesional: 'Médico de Bienestar',
    asistencia: 'ASISTIO',
    proxima: false,
  },
];

export const MOCK_BINNACLE: StudentBinnacleItem[] = [
  {
    id: 'bit-1',
    fecha: '2026-11-15',
    hora: '10:30',
    fechaIso: '2026-11-15T10:30:00',
    descripcion: 'Seguimiento preventivo de rendimiento en segundo corte; se recomienda reforzar tutorías de Amigos Académicos.',
    rol: 'DOCENTE',
  },
  {
    id: 'bit-2',
    fecha: '2026-10-14',
    hora: '11:15',
    fechaIso: '2026-10-14T11:15:00',
    descripcion: 'Valoración inicial de bienestar completada sin novedades de urgencia.',
    rol: 'PSICOLOGO',
  },
];
