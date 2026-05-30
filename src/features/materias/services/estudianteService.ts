import type {
  EstudianteDetalle, EstudianteMateria, Materia, PeriodoCursado,
  Asignatura, NotaCorte,
  IndicadorRiesgo, FactorRiesgo, Beneficio, BeneficioCatalogo, TipoRiesgo, NivelIndicador, NivelRiesgo,
} from '../types';
import estudiantesData from '../mocks/estudiantes.json';
import materiasData    from '../mocks/materias.json';

const estudiantes = estudiantesData as EstudianteMateria[];
const materias    = materiasData    as Materia[];

/**
 * Busca un EstudianteMateria por id O por codigo.
 * Si no existe en el mock (p. ej. estudiante real del SIA), devuelve un objeto
 * sintético que permite generar datos deterministas a partir del código.
 */
function findOrSynth(id: string): EstudianteMateria {
  return (
    estudiantes.find((e) => e.id === id || e.codigo === id) ?? {
      id,
      codigo: id,
      nombres: 'Estudiante',
      apellidos: 'SAT',
      nivelRiesgo: null,
      materiaId: '',
    }
  );
}

function det(seed: number, index: number): number {
  return ((seed * 1664525 + 1013904223 + index * 214013) & 0x7fffffff) / 0x7fffffff;
}

function generatePeriodos(count: number, seed: number): PeriodoCursado[] {
  const result: PeriodoCursado[] = [];
  let year = 2026;
  let half = 1;

  for (let i = 0; i < count; i++) {
    const r = det(seed, i);
    const cancelado = r < 0.06;
    let promedio: number | null = null;

    if (!cancelado) {
      const rp = det(seed + 1, i);
      if (rp < 0.12)      promedio = null;
      else if (rp < 0.30) promedio = parseFloat((2.0 + rp * 3).toFixed(1));  // ≤ 2.9
      else if (rp < 0.70) promedio = parseFloat((3.0 + rp * 1.3).toFixed(1)); // 3.0–3.9
      else                promedio = parseFloat((4.0 + rp * 0.5).toFixed(1)); // ≥ 4.0
      if (promedio !== null) promedio = Math.min(5.0, Math.max(1.5, promedio));
    }

    result.push({ periodo: `${year}-${half}`, promedio, estado: cancelado ? 'Cancelado' : 'Matriculado' });

    if (half === 2) { half = 1; year--; }
    else              half = 2;
  }

  return result;
}

const CARRERAS: Record<string, string> = {
  '2116': 'Administración de Empresas',
  '2117': 'Contaduría Pública',
  '2118': 'Ingeniería de Sistemas',
  '2119': 'Ingeniería Civil',
  '2120': 'Ingeniería Electrónica',
  '2121': 'Ingeniería Industrial',
  '1': 'Ingeniería de Sistemas',
  '2': 'Ingeniería de Sistemas',
  '3': 'Ingeniería Civil',
  '4': 'Ingeniería Electrónica',
  '5': 'Administración de Empresas',
  '6': 'Contaduría Pública',
};

const DIRECCIONES = [
  'Av. Gran Colombia No. 12E-96',
  'Calle 13 No. 8-45 Barrio Comuneros',
  'Cra. 19 No. 22-31 Los Patios',
  'Av. Libertadores No. 5-40',
  'Calle 7 No. 14-22 El Centro',
  'Cra. 11 No. 16-58 La Playa',
];

const MESES = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
];

// ─── Catálogos para mock ──────────────────────────────────────────────────────

// ─── Catálogos de asignaturas por programa ────────────────────────────────────

type AsignaturaCat = { codigo: string; nombre: string; creditos: number };

const ASIG_SISTEMAS: AsignaturaCat[] = [
  { codigo: 'MAT101', nombre: 'Cálculo Diferencial',           creditos: 4 },
  { codigo: 'MAT201', nombre: 'Cálculo Integral',              creditos: 4 },
  { codigo: 'ALG101', nombre: 'Álgebra Lineal',                creditos: 3 },
  { codigo: 'FIS101', nombre: 'Física I',                      creditos: 4 },
  { codigo: 'FIS201', nombre: 'Física II',                     creditos: 4 },
  { codigo: 'PRG101', nombre: 'Fundamentos de Programación',   creditos: 3 },
  { codigo: 'PRG201', nombre: 'Programación Orientada a Obj.', creditos: 3 },
  { codigo: 'SIS301', nombre: 'Bases de Datos',                creditos: 3 },
  { codigo: 'SIS302', nombre: 'Sistemas Operativos',           creditos: 3 },
  { codigo: 'SIS303', nombre: 'Redes de Computadores',         creditos: 3 },
  { codigo: 'SIS304', nombre: 'Ingeniería de Software',        creditos: 3 },
  { codigo: 'SIS305', nombre: 'Arquitectura de Computadores',  creditos: 3 },
  { codigo: 'EST101', nombre: 'Estadística I',                 creditos: 3 },
  { codigo: 'HUM101', nombre: 'Humanidades I',                 creditos: 2 },
  { codigo: 'INV101', nombre: 'Metodología de Investigación',  creditos: 2 },
];

const ASIG_INDUSTRIAL: AsignaturaCat[] = [
  { codigo: 'MAT101', nombre: 'Cálculo Diferencial',           creditos: 4 },
  { codigo: 'EST101', nombre: 'Estadística Industrial',        creditos: 3 },
  { codigo: 'IND201', nombre: 'Investigación de Operaciones',  creditos: 3 },
  { codigo: 'IND202', nombre: 'Gestión de la Producción',      creditos: 3 },
  { codigo: 'IND203', nombre: 'Diseño de Planta',              creditos: 3 },
  { codigo: 'IND204', nombre: 'Higiene y Seg. Industrial',     creditos: 2 },
  { codigo: 'IND205', nombre: 'Gestión de la Calidad',         creditos: 3 },
  { codigo: 'IND206', nombre: 'Logística y Cadena de Abasto',  creditos: 3 },
  { codigo: 'IND207', nombre: 'Costos Industriales',           creditos: 3 },
  { codigo: 'HUM101', nombre: 'Humanidades I',                 creditos: 2 },
  { codigo: 'ADM101', nombre: 'Administración General',        creditos: 2 },
  { codigo: 'FIS101', nombre: 'Física I',                      creditos: 4 },
  { codigo: 'INV101', nombre: 'Metodología de Investigación',  creditos: 2 },
];

const ASIG_CIVIL: AsignaturaCat[] = [
  { codigo: 'MAT101', nombre: 'Cálculo Diferencial',           creditos: 4 },
  { codigo: 'MAT201', nombre: 'Cálculo Integral',              creditos: 4 },
  { codigo: 'FIS101', nombre: 'Física I',                      creditos: 4 },
  { codigo: 'CIV201', nombre: 'Resistencia de Materiales',     creditos: 4 },
  { codigo: 'CIV202', nombre: 'Mecánica de Fluidos',           creditos: 3 },
  { codigo: 'CIV203', nombre: 'Geotecnia I',                   creditos: 3 },
  { codigo: 'CIV204', nombre: 'Concreto Estructural I',        creditos: 3 },
  { codigo: 'CIV205', nombre: 'Hidráulica',                    creditos: 3 },
  { codigo: 'CIV206', nombre: 'Topografía',                    creditos: 3 },
  { codigo: 'CIV207', nombre: 'Diseño Estructural',            creditos: 3 },
  { codigo: 'HUM101', nombre: 'Humanidades I',                 creditos: 2 },
  { codigo: 'INV101', nombre: 'Metodología de Investigación',  creditos: 2 },
];

const ASIG_ELECTRONICA: AsignaturaCat[] = [
  { codigo: 'MAT101', nombre: 'Cálculo Diferencial',           creditos: 4 },
  { codigo: 'FIS101', nombre: 'Física I',                      creditos: 4 },
  { codigo: 'ELC201', nombre: 'Circuitos Eléctricos I',        creditos: 4 },
  { codigo: 'ELC202', nombre: 'Electrónica Analógica',         creditos: 3 },
  { codigo: 'ELC203', nombre: 'Señales y Sistemas',            creditos: 3 },
  { codigo: 'ELC204', nombre: 'Microcontroladores',            creditos: 3 },
  { codigo: 'ELC205', nombre: 'Telecomunicaciones',            creditos: 3 },
  { codigo: 'ELC206', nombre: 'Electrónica Digital',           creditos: 3 },
  { codigo: 'ELC207', nombre: 'Instrumentación Industrial',    creditos: 3 },
  { codigo: 'HUM101', nombre: 'Humanidades I',                 creditos: 2 },
  { codigo: 'INV101', nombre: 'Metodología de Investigación',  creditos: 2 },
];

const ASIG_ADMÓN: AsignaturaCat[] = [
  { codigo: 'ADM101', nombre: 'Fundamentos de Administración', creditos: 3 },
  { codigo: 'ADM201', nombre: 'Teoría Organizacional',         creditos: 3 },
  { codigo: 'MKT101', nombre: 'Fundamentos de Marketing',      creditos: 3 },
  { codigo: 'FIN101', nombre: 'Contabilidad General',          creditos: 3 },
  { codigo: 'DRE101', nombre: 'Derecho Comercial',             creditos: 2 },
  { codigo: 'ADM202', nombre: 'Gestión del Talento Humano',    creditos: 3 },
  { codigo: 'FIN201', nombre: 'Fundamentos de Finanzas',       creditos: 3 },
  { codigo: 'EST101', nombre: 'Estadística para Negocios',     creditos: 3 },
  { codigo: 'MKT201', nombre: 'Comportamiento del Consumidor', creditos: 2 },
  { codigo: 'HUM101', nombre: 'Humanidades I',                 creditos: 2 },
  { codigo: 'INV101', nombre: 'Metodología de Investigación',  creditos: 2 },
];

const ASIG_CONTADURÍA: AsignaturaCat[] = [
  { codigo: 'CON101', nombre: 'Contabilidad General',          creditos: 3 },
  { codigo: 'CON201', nombre: 'Contabilidad de Costos',        creditos: 3 },
  { codigo: 'CON202', nombre: 'Contabilidad Avanzada',         creditos: 3 },
  { codigo: 'FIN101', nombre: 'Fundamentos de Finanzas',       creditos: 3 },
  { codigo: 'TRI101', nombre: 'Tributaria I',                  creditos: 3 },
  { codigo: 'AUD101', nombre: 'Auditoría I',                   creditos: 3 },
  { codigo: 'DRE101', nombre: 'Derecho Comercial',             creditos: 2 },
  { codigo: 'EST101', nombre: 'Estadística Aplicada',          creditos: 3 },
  { codigo: 'CON203', nombre: 'Análisis Financiero',           creditos: 3 },
  { codigo: 'HUM101', nombre: 'Humanidades I',                 creditos: 2 },
  { codigo: 'INV101', nombre: 'Metodología de Investigación',  creditos: 2 },
];

/** Selecciona el catálogo de asignaturas según el código de programa. */
function catalogoParaPrograma(codPrograma?: string): AsignaturaCat[] {
  switch (codPrograma) {
    case '2118': return ASIG_SISTEMAS;
    case '2119': return ASIG_CIVIL;
    case '2120': return ASIG_ELECTRONICA;
    case '2121': return ASIG_INDUSTRIAL;
    case '2116': return ASIG_ADMÓN;
    case '2117': return ASIG_CONTADURÍA;
    default:     return ASIG_SISTEMAS; // fallback
  }
}

const DOCENTES_CATALOG = [
  'Dr. Carlos Mendoza',   'Dra. Patricia López',  'Mg. Hernando Rueda',
  'Dr. Jorge Castellano', 'Dra. Liliana Morales', 'Mg. Ricardo Pinto',
  'Dra. Sandra Quintero', 'Mg. Fabio Hernández',
];

const HORARIOS_CATALOG = [
  'Lun. y Mié. 7:00–9:00',   'Mar. y Jue. 9:00–11:00',
  'Lun. y Mié. 11:00–13:00', 'Mar. y Jue. 14:00–16:00',
  'Vie. 7:00–11:00',          'Lun./Mié./Vie. 7:00–8:00',
  'Mar. y Jue. 7:00–9:00',   'Lun. y Mié. 14:00–16:00',
];

const FACTORES_CATALOG: Record<TipoRiesgo, Array<{ nombre: string; descripcion: string }>> = {
  Académico: [
    { nombre: 'Rendimiento Académico', descripcion: 'Promedio acumulado por debajo de 3.5' },
    { nombre: 'Materias Reprobadas',   descripcion: 'Reprobó más de 2 materias en los últimos 2 semestres' },
    { nombre: 'Pruebas Saber',         descripcion: 'Puntaje en Saber 11 por debajo del promedio institucional' },
    { nombre: 'Tipo de Colegio',       descripcion: 'Proviene de colegio público con recursos limitados' },
  ],
  Económico: [
    { nombre: 'Deuda Académica',        descripcion: 'Tiene deudas pendientes con la institución' },
    { nombre: 'Nivel Socioeconómico',   descripcion: 'Estrato 1 o 2, sin acceso a créditos o becas' },
    { nombre: 'Trabajo y Estudio',      descripcion: 'Trabaja más de 20 horas semanales mientras estudia' },
  ],
  Individual: [
    { nombre: 'Orientación Vocacional', descripcion: 'Dudas sobre su elección de carrera' },
    { nombre: 'Problemas de Salud',     descripcion: 'Condiciones de salud que afectan su desempeño' },
    { nombre: 'Dificultades Personales',descripcion: 'Situaciones personales que afectan su concentración' },
  ],
  Institucional: [
    { nombre: 'Adaptación Institucional', descripcion: 'Dificultad para integrarse a la vida universitaria' },
    { nombre: 'Uso de Servicios',         descripcion: 'No utiliza los servicios de bienestar institucional' },
    { nombre: 'Participación Académica',  descripcion: 'Baja participación en actividades complementarias' },
  ],
};

// Beneficios posibles por tipo de riesgo (catálogo institucional)
const CATALOGO_POR_RIESGO: Record<TipoRiesgo, Array<{ nombre: string; descripcion: string }>> = {
  Académico: [
    { nombre: 'Tutoría de Pares',       descripcion: 'Acompañamiento académico intensivo con pares tutores seleccionados' },
    { nombre: 'Monitoría Académica',    descripcion: 'Apoyo en asignaturas específicas por estudiantes de semestres avanzados' },
    { nombre: 'Taller de Habilidades',  descripcion: 'Estrategias de aprendizaje, gestión del tiempo y técnicas de estudio' },
    { nombre: 'Asesoría Psicológica',   descripcion: 'Orientación psicológica para manejo del estrés académico' },
  ],
  Económico: [
    { nombre: 'Auxilio de Alimentación',descripcion: 'Subsidio de alimentación en el comedor universitario' },
    { nombre: 'Beca Emergencia',        descripcion: 'Apoyo económico de emergencia para estudiantes en situación crítica' },
    { nombre: 'Crédito Educativo',      descripcion: 'Gestión de crédito con ICETEX u otras entidades' },
  ],
  Individual: [
    { nombre: 'Consejería Psicológica', descripcion: 'Atención individual por psicólogo del bienestar universitario' },
    { nombre: 'Grupo de Apoyo',         descripcion: 'Grupos de apoyo emocional y orientación vocacional' },
  ],
  Institucional: [
    { nombre: 'Inducción Universitaria',descripcion: 'Programa de adaptación a la vida universitaria' },
    { nombre: 'Actividades Culturales', descripcion: 'Participación en grupos culturales y deportivos institucionales' },
  ],
};

// Beneficios que se asignan como historial al estudiante
const BENEFICIOS_CATALOG: Array<{ nombre: string; descripcion: string; tipoRiesgo: TipoRiesgo }> = [
  { nombre: 'Tutoría de Pares',      descripcion: 'Acompañamiento académico intensivo con pares tutores seleccionados', tipoRiesgo: 'Académico' },
  { nombre: 'Consejería Psicológica',descripcion: 'Atención individual por psicólogo del bienestar universitario',       tipoRiesgo: 'Individual' },
  { nombre: 'Auxilio de Alimentación',descripcion: 'Subsidio de alimentación en el comedor universitario',              tipoRiesgo: 'Económico' },
  { nombre: 'Beca Rendimiento',      descripcion: 'Beca por rendimiento académico excepcional',                        tipoRiesgo: 'Académico' },
  { nombre: 'Taller de Habilidades', descripcion: 'Estrategias de aprendizaje, gestión del tiempo y técnicas de estudio', tipoRiesgo: 'Académico' },
];

function nivelFromNR(nr: string | null): NivelIndicador {
  if (nr === 'Crítico')  return 'Crítico';
  if (nr === 'Moderado') return 'Moderado';
  if (nr === 'Leve')     return 'Leve';
  return 'Sin riesgo';
}

/** Restringe una nota al rango [1.5, 5.0] con 1 decimal. */
function clampN(v: number): number {
  return Math.min(5.0, Math.max(1.5, parseFloat(v.toFixed(1))));
}

/**
 * Genera una nota determinista calibrada al nivel de riesgo del estudiante.
 * - Crítico  (< 2.5):  notas concentradas en [1.5, 2.5]
 * - Moderado (2.5–3.0):notas repartidas en [2.0, 3.2], mayoría bajo 3.0
 * - Leve     (3.0–3.5):notas mayormente en [2.8, 3.6]
 * - null/AC012 (≥ 3.5):notas mayormente en [3.5, 5.0]
 */
function gradeForRisk(r: number, nivelRiesgo: NivelRiesgo): number {
  switch (nivelRiesgo) {
    case 'Crítico':
      if (r < 0.65) return clampN(1.5 + r * 1.54);              // 1.5–2.5
      return                clampN(2.5 + (r - 0.65) * 1.43);    // 2.5–3.0
    case 'Moderado':
      if (r < 0.20) return clampN(1.9 + r * 3.0);               // 1.9–2.5
      if (r < 0.75) return clampN(2.5 + (r - 0.20) * 0.91);     // 2.5–3.0
      return                clampN(3.0 + (r - 0.75) * 0.80);    // 3.0–3.2
    case 'Leve':
      if (r < 0.10) return clampN(2.5 + r * 3.0);               // 2.5–2.8
      if (r < 0.70) return clampN(3.0 + (r - 0.10) * 1.0);      // 3.0–3.6
      return                clampN(3.6 + (r - 0.70) * 4.67);    // 3.6–5.0
    default: // null = sin riesgo, AC012
      if (r < 0.10) return clampN(3.0 + r * 5.0);               // 3.0–3.5
      if (r < 0.45) return clampN(3.5 + (r - 0.10) * 1.43);     // 3.5–4.0
      return                clampN(4.0 + (r - 0.45) * 1.82);    // 4.0–5.0
  }
}

export function getAsignaturas(
  estudianteId: string,
  nivelRiesgo?: NivelRiesgo,
  codPrograma?: string,
): Asignatura[] {
  const base     = findOrSynth(estudianteId);
  const riesgo   = nivelRiesgo ?? base.nivelRiesgo;
  const programa = codPrograma ?? base.codPrograma;
  const catalog  = catalogoParaPrograma(programa);

  const numCod = parseInt(base.codigo.replace(/\D/g, '')) || 1152000;
  const count  = 5 + (numCod % 3); // 5–7 asignaturas

  // Selección sin duplicados: tomar índices únicos del catálogo
  const startIdx  = numCod % catalog.length;
  const indices   = Array.from({ length: catalog.length }, (_, i) => (startIdx + i * 3) % catalog.length);
  const uniqueIdx = [...new Set(indices)].slice(0, count);

  return uniqueIdx.map((catIdx, i) => {
    const cat     = catalog[catIdx];
    const docente = DOCENTES_CATALOG[(numCod + i * 7)  % DOCENTES_CATALOG.length];
    const horario = HORARIOS_CATALOG[(numCod + i * 5)  % HORARIOS_CATALOG.length];

    // Usar un seed por asignatura con step grande (997) para evitar clustering
    // con seeds de 10 dígitos donde det(seed, idx) produce valores casi idénticos.
    const asigSeed = numCod + i * 997;
    const rp1 = det(asigSeed,     1);
    const rp2 = det(asigSeed + 1, 1);
    const rp3 = det(asigSeed + 2, 1);
    const rex = det(asigSeed + 3, 1);
    const rCond = det(asigSeed + 4, 1);

    // Parciales ya realizados (la mayoría) - con nota acorde al riesgo
    const notas: NotaCorte = {
      parcial1:   gradeForRisk(rp1, riesgo),
      parcial2:   rCond > 0.15 ? gradeForRisk(rp2, riesgo) : null,
      parcial3:   rCond > 0.40 ? gradeForRisk(rp3, riesgo) : null,
      examen:     rCond > 0.80 ? gradeForRisk(rex, riesgo) : null,
      definitiva: null,
    };

    return {
      id:       `asig-${estudianteId}-${i}`,
      ...cat,
      semestre: (i % 8) + 1, // semestre razonable (1–8)
      docente,
      horario,
      notas,
    };
  });
}

export function getRiesgos(
  estudianteId: string,
): { indicadores: IndicadorRiesgo[]; beneficios: Beneficio[]; catalogoPorRiesgo: Record<TipoRiesgo, BeneficioCatalogo[]> } {
  const base = findOrSynth(estudianteId);

  const numCod = parseInt(base.codigo.replace(/\D/g, '')) || 1152000;

  const tipos: TipoRiesgo[] = ['Académico', 'Económico', 'Individual', 'Institucional'];

  const indicadores: IndicadorRiesgo[] = tipos.map((tipo, i) => {
    const r = det(numCod, i + 50);
    let nivel: NivelIndicador;

    if (tipo === 'Académico') {
      nivel = nivelFromNR(base.nivelRiesgo);
    } else {
      if      (r < 0.30) nivel = 'Crítico';
      else if (r < 0.60) nivel = 'Moderado';
      else if (r < 0.85) nivel = 'Leve';
      else               nivel = 'Sin riesgo';
    }

    const numFactores = nivel === 'Sin riesgo' ? 0 : nivel === 'Leve' ? 1 : nivel === 'Moderado' ? 2 : 3;
    const factores: FactorRiesgo[] = FACTORES_CATALOG[tipo].slice(0, numFactores).map((f) => ({
      ...f, nivel,
    }));

    const descMap: Record<NivelIndicador, string> = {
      'Crítico':   'El estudiante presenta múltiples factores de riesgo que requieren intervención inmediata.',
      'Moderado':  'Se han identificado factores de riesgo que requieren seguimiento y apoyo.',
      'Leve':      'Presenta indicadores de riesgo leve. Se recomienda monitoreo preventivo.',
      'Sin riesgo':'No se identifican factores de riesgo significativos en esta categoría.',
    };

    return { tipo, nivel, descripcion: descMap[nivel], factores };
  });

  const numBeneficios = 1 + (numCod % 3);
  const beneficios: Beneficio[] = Array.from({ length: numBeneficios }, (_, i) => {
    const cat  = BENEFICIOS_CATALOG[(numCod + i * 2) % BENEFICIOS_CATALOG.length];
    const year = i === 0 ? 2026 : 2025 - Math.floor((i - 1) / 2);
    const sem  = i === 0 ? 1 : ((i % 2 === 0) ? 1 : 2);
    return {
      id:         `ben-${estudianteId}-${i}`,
      nombre:     cat.nombre,
      descripcion:cat.descripcion,
      tipoRiesgo: cat.tipoRiesgo,
      fecha:      i === 0 ? 'Mar 2026 – Actual' : `${sem === 1 ? 'Feb' : 'Ago'} ${year}`,
      activo:     i === 0,
    };
  });

  // Catálogo por tipo de riesgo: indica si el estudiante ya tiene cada beneficio activo
  const nombresActivos = new Set(beneficios.filter((b) => b.activo).map((b) => b.nombre));
  const catalogoPorRiesgo: Record<TipoRiesgo, BeneficioCatalogo[]> = Object.fromEntries(
    (Object.entries(CATALOGO_POR_RIESGO) as [TipoRiesgo, Array<{ nombre: string; descripcion: string }>][]).map(
      ([tipo, items]) => [
        tipo,
        items.map((item) => ({ ...item, disponible: nombresActivos.has(item.nombre) })),
      ],
    ),
  ) as Record<TipoRiesgo, BeneficioCatalogo[]>;

  return { indicadores, beneficios, catalogoPorRiesgo };
}

export function getEstudianteDetalle(
  id: string,
  overrides?: { nombres?: string; apellidos?: string; codigo?: string; nivelRiesgo?: NivelRiesgo; codPrograma?: string },
): EstudianteDetalle | null {
  const synth = findOrSynth(id);
  // Ignorar campos undefined del override para no pisar los fallbacks de findOrSynth
  const cleanOverrides = overrides
    ? Object.fromEntries(Object.entries(overrides).filter(([, v]) => v !== undefined))
    : {};
  const base = { ...synth, ...cleanOverrides };

  const materia  = materias.find((m) => m.id === base.materiaId);
  const numCod   = parseInt(base.codigo.replace(/\D/g, '')) || 1152000;
  const semestres = (numCod % 8) + 2;

  const primerNombre  = (base.nombres  ?? 'Estudiante').split(' ')[0].toLowerCase();
  const primerApellido = (base.apellidos ?? 'SAT').split(' ')[0].toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  const docNum = `${Math.floor(numCod * 0.93)}`.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const tel1 = 300 + (numCod % 20);
  const tel2 = String(numCod).slice(-3);
  const tel3 = String(numCod + 1234).slice(-4);

  const ingresoYear  = 2026 - semestres;
  const ingresoMonth = MESES[(numCod % 12)];
  const ingresoDay   = 1 + (numCod % 27);

  // Prioridad: codPrograma del override/estudiante > programa del mock local
  const carrera = CARRERAS[base.codPrograma ?? '']
    ?? materia?.programa
    ?? 'Ingeniería de Sistemas';

  return {
    ...base,
    carrera,
    semestre: semestres,
    email:    `${primerNombre}.${primerApellido}@ufps.edu.co`,
    documento: `C.C. ${docNum}`,
    telefono:  `${tel1} ${tel2} ${tel3}`,
    direccion: DIRECCIONES[numCod % DIRECCIONES.length],
    fechaIngreso: `${ingresoDay} de ${ingresoMonth} del ${ingresoYear}`,
    estadoMatricula: 'Matriculado',
    semestresCursados: semestres,
    periodosCursados: generatePeriodos(semestres, numCod),
  };
}
