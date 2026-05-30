export type RolSeguimiento = 'docente' | 'psicologo' | 'coordinador';

export interface Seguimiento {
  id?: string;
  codigoEstudiante: string;
  texto: string;
  rol: RolSeguimiento;
  fechaRegistro?: string;
}

export interface RegistrarSeguimientoRequest {
  codigoEstudiante: string;
  texto: string;
  rol: RolSeguimiento;
}
