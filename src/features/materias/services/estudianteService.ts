import type { EstudianteDetalle, EstudianteMateria, Materia, PeriodoCursado } from '../types';
import estudiantesData from '../mocks/estudiantes.json';
import materiasData    from '../mocks/materias.json';

const estudiantes = estudiantesData as EstudianteMateria[];
const materias    = materiasData    as Materia[];

// ---------- helpers deterministas (sin random) ----------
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
      // clamp
      if (promedio !== null) promedio = Math.min(5.0, Math.max(1.5, promedio));
    }

    result.push({ periodo: `${year}-${half}`, promedio, estado: cancelado ? 'Cancelado' : 'Matriculado' });

    if (half === 2) { half = 1; year--; }
    else              half = 2;
  }

  return result;
}

const CARRERAS: Record<string, string> = {
  '1': 'Ingeniería de Sistemas',
  '2': 'Ingeniería Industrial',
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

export function getEstudianteDetalle(id: string): EstudianteDetalle | null {
  const base = estudiantes.find((e) => e.id === id);
  if (!base) return null;

  const materia  = materias.find((m) => m.id === base.materiaId);
  const numCod   = parseInt(base.codigo.replace(/\D/g, '')) || 1152000;
  const semestres = (numCod % 8) + 2;

  const primerNombre  = base.nombres.split(' ')[0].toLowerCase();
  const primerApellido = base.apellidos.split(' ')[0].toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  const docNum = `${Math.floor(numCod * 0.93)}`.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const tel1 = 300 + (numCod % 20);
  const tel2 = String(numCod).slice(-3);
  const tel3 = String(numCod + 1234).slice(-4);

  const ingresoYear  = 2026 - semestres;
  const ingresoMonth = MESES[(numCod % 12)];
  const ingresoDay   = 1 + (numCod % 27);

  const carreraIdx = materia?.id ?? String((numCod % 6) + 1);
  const carrera    = CARRERAS[carreraIdx] ?? materia?.programa ?? 'Ingeniería de Sistemas';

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
