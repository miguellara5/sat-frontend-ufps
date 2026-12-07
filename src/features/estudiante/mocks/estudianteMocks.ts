import type { RiskFactorItem, StudentBenefit } from '../types/estudianteTypes';

/**
 * Catálogo de factores de riesgo.
 * El factor académico toma su nivel y estado AC012 del snapshot oficial de alerts-service
 * (y muestra "Sin datos" si el servicio no responde o retorna 404).
 * Los factores individual, socioeconómico e institucional no cuentan con fuente backend
 * y se mantienen simulados según la especificación vigente.
 */
export const MOCK_RISK_FACTORS: RiskFactorItem[] = [
  {
    id: 'academico',
    titulo: 'Factor Académico',
    nivel: 'VERDE',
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
    simulado: false,
    sinDatos: true,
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

/**
 * Catálogo simulado de beneficios de Bienestar Universitario
 * (sin microservicio backend disponible; documentado como SIMULADO).
 */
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
