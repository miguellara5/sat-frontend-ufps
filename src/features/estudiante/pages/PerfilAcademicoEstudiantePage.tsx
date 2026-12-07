import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  BookOpen,
  Clock,
  GraduationCap,
  Users,
  Layers,
  ChevronRight,
  ChevronDown,
  Mail,
  IdCard,
  X,
} from 'lucide-react';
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
  { key: 'habilitacion', shortLabel: 'EH', fullLabel: 'Habilitación' },
  { key: 'definitiva', shortLabel: 'DEF', fullLabel: 'Definitiva' },
];

export const PerfilAcademicoEstudiantePage = () => {
  const user = useAuthStore((s) => s.user);
  const codigo = user?.username ?? '';
  const [selectedKey, setSelectedKey] = useState<string | null>(null);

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
        subtitle={`Código: ${codigo} · Asignaturas matriculadas, horarios y calificaciones (1P, 2P, 3P, EX, EH, DEF)`}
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
              <div className="flex items-center justify-between flex-wrap gap-2 mb-5">
                <h2 className="flex items-center gap-2 text-base font-semibold text-gray-800">
                  <BookOpen size={18} className="text-red-500" />
                  Asignaturas en curso
                </h2>
                <span className="text-xs text-gray-400">
                  Haz clic en una materia para desplegar su detalle
                </span>
              </div>

              <div className="space-y-3">
                {courses.map((course) => {
                  const key = `${course.codigo}-${course.grupo}`;
                  const isSelected = selectedKey === key;
                  return (
                    <div key={key} data-testid={`course-item-${course.codigo}`} className="space-y-2">
                      <CourseCard
                        course={course}
                        isSelected={isSelected}
                        onSelect={() => setSelectedKey((prev) => (prev === key ? null : key))}
                      />
                      {isSelected && (
                        <InlineCourseDetail
                          course={course}
                          onClose={() => setSelectedKey(null)}
                        />
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs text-gray-600 pt-4 mt-5 border-t border-gray-100">
                <span className="font-medium text-gray-500">Convención de colores:</span>
                <LegendChip cls="bg-green-100 text-green-800 border-green-300" label="≥ 4.0" />
                <LegendChip cls="bg-yellow-100 text-yellow-800 border-yellow-300" label="3.0 – 3.9" />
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

const InlineCourseDetail = ({
  course,
  onClose,
}: {
  course: StudentCourseWithGrades;
  onClose: () => void;
}) => (
  <div
    data-testid="course-detail-panel"
    className="rounded-xl border border-red-200 bg-white p-5 shadow-sm space-y-4"
  >
    <div className="flex items-start justify-between gap-3 pb-3 border-b border-gray-100">
      <div>
        <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500 mb-1">
          <span className="font-mono font-semibold text-gray-600">{course.codigo}</span>
          <Badge color="gray">{course.creditos} créditos</Badge>
          <span>Grupo {course.grupo}</span>
          <span>· Semestre {course.semestre}</span>
        </div>
        <h3 className="text-base font-bold text-gray-800">{course.nombre}</h3>
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label="Cerrar detalle de materia"
        className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
      >
        <X size={16} />
      </button>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
      <div className="rounded-xl bg-gray-50 border border-gray-100 p-4 space-y-2">
        <p className="text-xs text-gray-400 uppercase font-semibold">Docente asignado</p>
        <div className="space-y-1.5 text-xs text-gray-700">
          <p className="flex items-center gap-2">
            <Users size={13} className="text-gray-400 shrink-0" />
            <span>
              <strong className="text-gray-600">Nombre:</strong>{' '}
              {course.nombreDocente || 'No disponible'}
            </span>
          </p>
          <p className="flex items-center gap-2">
            <IdCard size={13} className="text-gray-400 shrink-0" />
            <span>
              <strong className="text-gray-600">Código:</strong>{' '}
              <span className="font-mono">{course.codigoDocente || 'No disponible'}</span>
            </span>
          </p>
          <p className="flex items-center gap-2">
            <Mail size={13} className="text-gray-400 shrink-0" />
            <span>
              <strong className="text-gray-600">Correo:</strong>{' '}
              {course.correoDocente ? (
                <a
                  href={`mailto:${course.correoDocente}`}
                  className="text-red-700 hover:underline break-all"
                >
                  {course.correoDocente}
                </a>
              ) : (
                'No disponible'
              )}
            </span>
          </p>
        </div>
      </div>

      <div className="rounded-xl bg-gray-50 border border-gray-100 p-4 space-y-2">
        <p className="text-xs text-gray-400 uppercase font-semibold">Horario y grupo</p>
        <div className="space-y-1.5 text-xs text-gray-700">
          <p className="flex items-center gap-2">
            <Clock size={13} className="text-gray-400 shrink-0" />
            <span>
              <strong className="text-gray-600">Horario:</strong>{' '}
              {course.horario || 'Horario por definir'}
            </span>
          </p>
          <p className="flex items-center gap-2">
            <Layers size={13} className="text-gray-400 shrink-0" />
            <span>
              <strong className="text-gray-600">Grupo:</strong> Grupo {course.grupo}
            </span>
          </p>
          <p className="flex items-center gap-2">
            <GraduationCap size={13} className="text-gray-400 shrink-0" />
            <span>
              <strong className="text-gray-600">Semestre del plan:</strong> Semestre{' '}
              {course.semestre}
            </span>
          </p>
        </div>
      </div>
    </div>

    <div>
      <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2.5">
        Calificaciones detalladas
      </h4>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {CUT_COLUMNS.map(({ key, shortLabel, fullLabel }) => {
          const grade = course.cortes[key];
          const style = getGradeStyle(grade);
          return (
            <div key={key} className={`rounded-xl border p-3 text-center ${style.badgeClass}`}>
              <span className="block text-[10px] font-semibold uppercase opacity-80">
                {shortLabel} · {fullLabel}
              </span>
              <span className="block text-base font-bold mt-1">
                {grade !== null && grade !== undefined ? grade.toFixed(1) : '--'}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  </div>
);

const CourseCard = ({
  course,
  isSelected,
  onSelect,
}: {
  course: StudentCourseWithGrades;
  isSelected: boolean;
  onSelect: () => void;
}) => (
  <button
    type="button"
    onClick={onSelect}
    aria-expanded={isSelected}
    data-testid={`course-row-${course.codigo}`}
    className={`w-full text-left rounded-xl border px-5 py-4 transition-all ${
      isSelected
        ? 'border-red-300 bg-red-50/40 ring-1 ring-red-200'
        : 'border-gray-100 bg-gray-50 hover:border-gray-200 hover:bg-gray-100/60'
    }`}
  >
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

        <p className="text-sm font-semibold text-gray-800 flex items-center gap-1.5">
          <span>{course.nombre}</span>
          {isSelected ? (
            <ChevronDown size={14} className="text-red-500 shrink-0" />
          ) : (
            <ChevronRight size={14} className="text-gray-400 shrink-0" />
          )}
        </p>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500">
          <span className="inline-flex items-center gap-1">
            <Clock size={12} className="text-gray-400" />
            {course.horario || 'Horario por definir'}
          </span>
          <span className="inline-flex items-center gap-1">
            <Users size={12} className="text-gray-400" />
            Docente: {course.nombreDocente || course.codigoDocente || 'Por asignar'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-6 gap-1.5 shrink-0">
        {CUT_COLUMNS.map(({ key, shortLabel, fullLabel }) => {
          const grade = course.cortes[key];
          const style = getGradeStyle(grade);
          return (
            <div
              key={key}
              title={`${fullLabel}: ${style.label}`}
              data-grade-category={style.category}
              className={`rounded-lg border px-2 py-1.5 text-center min-w-[2.9rem] ${style.badgeClass}`}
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
  </button>
);

const LegendChip = ({ cls, label }: { cls: string; label: string }) => (
  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-lg border font-semibold ${cls}`}>
    {label}
  </span>
);

export default PerfilAcademicoEstudiantePage;
