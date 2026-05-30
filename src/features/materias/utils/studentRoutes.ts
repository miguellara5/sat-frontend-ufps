/** Rutas del perfil de estudiante según el contexto (vicerrector, director, docente). */
export function getStudentRouteContext(pathname: string) {
  const isDashboard = pathname.startsWith('/dashboard/');
  const isDirector = pathname.startsWith('/director/');
  const isFacultades = pathname.startsWith('/facultades/');
  return { isDashboard, isDirector, isFacultades };
}

export function studentDetailPath(
  estudianteId: string,
  ctx: { isDashboard: boolean; isDirector: boolean; isFacultades?: boolean; materiaId?: string },
): string {
  if (ctx.isFacultades) return `/facultades/estudiante/${estudianteId}`;
  if (ctx.isDashboard) return `/dashboard/estudiante/${estudianteId}`;
  if (ctx.isDirector) return `/director/materias/${ctx.materiaId}/estudiante/${estudianteId}`;
  return `/materias/${ctx.materiaId}/estudiante/${estudianteId}`;
}

export function studentListPath(
  ctx: { isDashboard: boolean; isDirector: boolean; isFacultades?: boolean; materiaId?: string },
  from?: string,
): string {
  if (from) return from;
  if (ctx.isFacultades) return '/facultades';
  if (ctx.isDashboard) return '/dashboard';
  if (ctx.isDirector) return ctx.materiaId ? `/director/materias/${ctx.materiaId}` : '/director/inicio';
  return ctx.materiaId ? `/materias/${ctx.materiaId}` : '/materias';
}
