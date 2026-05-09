export interface Materia {
  id: string;
  codigo: string;
  nombre: string;
  grupo: string;
  programa: string;
  totalEstudiantes: number;
  semestre: string;
  docenteId: string;
  docenteNombre?: string;
}

export type EstadoPostulacion = 'PENDIENTE' | 'APROBADA' | 'RECHAZADA';

export interface Postulacion {
  id: string;
  estudianteId: string;
  estudianteNombres: string;
  estudianteApellidos: string;
  estudianteCodigo: string;
  materiaId: string;
  materiaNombre: string;
  materiaGrupo: string;
  docenteUsername: string;
  docenteNombre: string;
  carrera: string;
  categoria: CategoriaRiesgo;
  justificacion: string;
  estado: EstadoPostulacion;
  fechaPostulacion: number;
  fechaResolucion?: number;
  observacion?: string;
}

export type NivelRiesgo = 'Crítico' | 'Moderado' | 'Leve' | 'AC012' | null;

export interface EstudianteMateria {
  id: string;
  codigo: string;
  apellidos: string;
  nombres: string;
  nivelRiesgo: NivelRiesgo;
  esAc012?: boolean;
  materiaId: string;
  estadoMatricula?: string;
  /** Código del programa académico (e.g. '2118' = Ing. Sistemas) */
  codPrograma?: string;
}

export interface PeriodoCursado {
  periodo: string;
  promedio: number | null;
  estado: 'Matriculado' | 'Cancelado';
}

export interface EstudianteDetalle extends EstudianteMateria {
  carrera: string;
  semestre: number;
  email: string;
  documento: string;
  telefono: string;
  direccion: string;
  fechaIngreso: string;
  estadoMatricula: 'Matriculado' | 'Cancelado';
  semestresCursados: number;
  periodosCursados: PeriodoCursado[];
}

export type CategoriaRiesgo = 'Académico' | 'Económico' | 'Individual' | 'Institucional';

// ─── Perfil Académico ────────────────────────────────────────────────────────

export interface NotaCorte {
  parcial1:   number | null;
  parcial2:   number | null;
  parcial3:   number | null;
  examen:     number | null;
  definitiva: number | null;
}

export interface Asignatura {
  id:       string;
  codigo:   string;
  nombre:   string;
  creditos: number;
  semestre: number;
  docente:  string;
  horario:  string;
  notas:    NotaCorte;
}

// ─── Riesgos ─────────────────────────────────────────────────────────────────

export type TipoRiesgo      = 'Académico' | 'Económico' | 'Individual' | 'Institucional';
export type NivelIndicador  = 'Crítico' | 'Moderado' | 'Leve' | 'Sin riesgo';

export interface FactorRiesgo {
  nombre:      string;
  descripcion: string;
  nivel:       NivelIndicador;
}

export interface IndicadorRiesgo {
  tipo:        TipoRiesgo;
  nivel:       NivelIndicador;
  descripcion: string;
  factores:    FactorRiesgo[];
}

export interface Beneficio {
  id:          string;
  nombre:      string;
  descripcion: string;
  fecha:       string;
  activo:      boolean;
  tipoRiesgo?: TipoRiesgo;
}

export interface BeneficioCatalogo {
  nombre:      string;
  descripcion: string;
  disponible:  boolean; // el estudiante ya tiene este beneficio activo en el semestre actual
}
