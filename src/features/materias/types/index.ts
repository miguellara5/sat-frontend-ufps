export interface Materia {
  id: string;
  codigo: string;
  nombre: string;
  grupo: string;
  programa: string;
  totalEstudiantes: number;
  semestre: string;
  docenteId: string;
}

export type NivelRiesgo = 'Crítico' | 'Moderado' | 'Leve' | 'AC012' | null;

export interface EstudianteMateria {
  id: string;
  codigo: string;
  apellidos: string;
  nombres: string;
  nivelRiesgo: NivelRiesgo;
  materiaId: string;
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
