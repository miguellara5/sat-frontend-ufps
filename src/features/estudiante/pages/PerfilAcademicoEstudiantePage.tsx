import { useQuery } from '@tanstack/react-query';
import { BookOpen, Clock, GraduationCap, Users, Layers } from 'lucide-react';
import { RolePageHeader } from '../../../components/layout/RolePageHeader';
import { Card } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import { LoadingState } from '../../../components/feedback/LoadingState';
import { ErrorState } from '../../../components/feedback/ErrorState';
import { EmptyState } from '../../../components/feedback/EmptyState';
import { useAuthStore } from '../../../store/authStore';
import { estudiantePortalService } from '../services/estudiantePortalService';
import type { CourseCutGrades, StudentCourseWithGrades } from '../types/estudianteTypes';
import { extractApiErrorMessage, getGradeStyle } from '../utils/estudianteUtils';
import { EstudianteNavBar } from '../components/EstudianteNavBar';

const CUT_COLUMNS: Array<{ key: keyof CourseCutGrades; shortLabel: string; fullLabel: string }> = [
  { key: 'corte1', shortLabel: '1P', fullLabel: 'Primer corte' },
  { key: 'corte2', shortLabel: '2P', fullLabel: 'Segundo corte' },
  { key: 'corte3', shortLabel: '3P', fullLabel: 'Tercer corte' },
  { key: 'examenFinal', shortLabel: 'EX', fullLabel: 'Examen final' },
  { key: 'definitiva', shortLabel: 'DEF', fullLabel: 'Definitiva' },
];

export const PerfilAcademicoEstudiantePage = () => {
  const user = useAuthStore((s) => s.user);
  const codigo = user?.username ?? '';

  const {
    data: result,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['estudiante', 'courses-grades', codigo],
    queryFn: () => estudiantePortalService.getCoursesWithGrades(codigo),
    enabled: Boolean(codigo),
    retry: false,
  });

  const courses = result?.data ?? [];

  if (!codigo) {
    return (
      <div className="space-y-6 max-w-5xl mx-auto pb-10">
        <RolePageHeader
          title="Materias y notas por corte"
          subtitle="Consulta tus asignaturas matriculadas y seguimiento de calificaciones"
          backTo="/estudiante"
          backLabel="Volver a mi estado"
        />
        <EstudianteNavBar />
        <EmptyState message="No se encontró un código de estudiante en la sesión actual." />
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-6 max-w-5xl mx-auto pb-10">
        <RolePageHeader
          title="Materias y notas por corte"
          subtitle={`Código: ${codigo} · Asignaturas matriculadas del periodo`}
          backTo="/estudiante"
          backLabel="Volver a mi estado"
        />
        <EstudianteNavBar />
        <LoadingState message="Cargando tus asignaturas matriculadas..." />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="space-y-6 max-w-5xl mx-auto pb-10">
        <RolePageHeader
          title="Materias y notas por corte"
          subtitle={`Código: ${codigo} · Asignaturas matriculadas del periodo`}
          backTo="/estudiante"
          backLabel="Volver a mi estado"
        />
        <EstudianteNavBar />
        <ErrorState
          message={extractApiErrorMessage(error, 'No se pudieron cargar tus asignaturas.')}
          onRetry={() => void refetch()}
        />
      </div>
    );
  }

  const totalCredits = courses.reduce((sum, c) => sum + (c.creditos || 0), 0);
  const gradedCourses = courses.filter((c) => c.cortes.definitiva !== null);
  const averageDef =
    gradedCourses.length > 0
      ? gradedCourses.reduce((sum, c) => sum + (c.cortes.definitiva ?? 0), 0) / gradedCourses.length
      : null;

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-10">
      <RolePageHeader
        title="Materias y notas por corte"
        subtitle={`Código: ${codigo} · Asignaturas matriculadas, horarios y calificaciones por corte`}
        backTo="/estudiante"
        backLabel="Volver a mi estado"
      />

      <EstudianteNavBar />

      {courses.length === 0 ? (
        <EmptyState message="No tienes materias matriculadas registradas en este periodo." />
      ) : (
        <>
          <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Card className="p-5 border border-gray-100 shadow-sm">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">
                Materias inscritas
              </p>
              <p className="text-2xl font-bold text-gray-800 mt-1">{courses.length}</p>
            </Card>
            <Card className="p-5 border border-gray-100 shadow-sm">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">
                Créditos matriculados
              </p>
              <p className="text-2xl font-bold text-gray-800 mt-1">{totalCredits}</p>
            </Card>
            <Card className="p-5 border border-gray-100 shadow-sm">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">
                Promedio parcial del periodo
              </p>
              <p className="text-2xl font-bold text-gray-800 mt-1">
                {averageDef !== null ? averageDef.toFixed(2) : 'Sin definitivas'}
              </p>
            </Card>
          </section>

          <section>
            <Card className="p-6 border border-gray-100 shadow-sm">
              <h2 className="flex items-center gap-2 text-base font-semibold text-gray-800 mb-5">
                <BookOpen size={18} className="text-red-500" />
                Asignaturas en curso
              </h2>

              <div className="space-y-3">
                {courses.map((course) => (
                  <CourseCard key={`${course.codigo}-${course.grupo}`} course={course} />
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs text-gray-600 pt-4 mt-5 border-t border-gray-100">
                <span className="font-medium text-gray-500">Convención de colores:</span>
                <LegendChip cls="bg-green-100 text-green-800 border-green-300" label="≥ 4.0" />
                <LegendChip cls="bg-orange-100 text-orange-800 border-orange-300" label="3.0 – 3.9" />
                <LegendChip cls="bg-red-100 text-red-800 border-red-300" label="< 3.0" />
                <LegendChip cls="bg-gray-100 text-gray-600 border-gray-200" label="Sin nota" />
              </div>
            </Card>
          </section>
        </>
      )}
    </div>
  );
};

const CourseCard = ({ course }: { course: StudentCourseWithGrades }) => (
  <div className="rounded-xl border border-gray-100 bg-gray-50 px-5 py-4">
    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
      <div className="min-w-0 space-y-1">
        <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500">
          <span className="font-mono font-semibold text-gray-600">{course.codigo}</span>
          <Badge color="gray">{course.creditos} créditos</Badge>
          <span className="inline-flex items-center gap-1">
            <Layers size={12} className="text-gray-400" />
            Grupo {course.grupo}
          </span>
          <span className="inline-flex items-center gap-1">
            <GraduationCap size={12} className="text-gray-400" />
            Semestre {course.semestre}
          </span>
        </div>

        <p className="text-sm font-semibold text-gray-800">{course.nombre}</p>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500">
          <span className="inline-flex items-center gap-1">
            <Clock size={12} className="text-gray-400" />
            {course.horario || 'Horario por definir'}
          </span>
          <span className="inline-flex items-center gap-1">
            <Users size={12} className="text-gray-400" />
            Docente: {course.codigoDocente || 'Por asignar'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-5 gap-2 shrink-0">
        {CUT_COLUMNS.map(({ key, shortLabel, fullLabel }) => {
          const grade = course.cortes[key];
          const style = getGradeStyle(grade);
          return (
            <div
              key={key}
              title={`${fullLabel}: ${style.label}`}
              data-grade-category={style.category}
              className={`rounded-lg border px-2 py-1.5 text-center min-w-[3.2rem] ${style.badgeClass}`}
            >
              <span className="block text-[10px] font-semibold uppercase opacity-80">
                {shortLabel}
              </span>
              <span className="block text-xs font-bold mt-0.5">
                {grade !== null && grade !== undefined ? grade.toFixed(1) : '--'}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  </div>
);

const LegendChip = ({ cls, label }: { cls: string; label: string }) => (
  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-lg border font-semibold ${cls}`}>
    {label}
  </span>
);

export default PerfilAcademicoEstudiantePage;
