export interface Alerta {
  codigo: string;
  documento: string;
  primerNombre: string;
  segundoNombre: string;
  primerApellido: string;
  segundoApellido: string;
  correo: string;
  programa: string;
  moduloAcu012: 'S' | 'N';
}

export interface FiltrosAlertas {
  programa?: string;
  nivelRiesgo?: string; // El backend no parece tener esto en el endpoint ac012, pero lo mantendremos por si acaso
  busqueda?: string;
}

// El backend retorna un array simple para /api/alertas/riesgo/estudiantes/ac012
// Pero para otros servicios como sia o followup puede haber paginación.
export interface PaginatedResponse<T> {
  content: T[];
  totalPages: number;
  totalElements: number;
  size: number;
  number: number;
}
