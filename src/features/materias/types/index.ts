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
