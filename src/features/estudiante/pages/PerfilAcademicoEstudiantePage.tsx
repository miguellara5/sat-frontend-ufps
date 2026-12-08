import { useQuery } from '@tanstack/react-query';
import { RolePageHeader } from '../../../components/layout/RolePageHeader';
import { LoadingState } from '../../../components/feedback/LoadingState';
import { ErrorState } from '../../../components/feedback/ErrorState';
import { EmptyState } from '../../../components/feedback/EmptyState';
import { useStudentCode } from '../hooks/useStudentCode';
import { estudiantePortalService } from '../services/estudiantePortalService';
import { extractApiErrorMessage } from '../utils/estudianteUtils';
import { EstudianteNavBar } from '../components/EstudianteNavBar';
import { StudentCoursesSection } from '../components/StudentCoursesSection';

export const PerfilAcademicoEstudiantePage = () => {
  const codigo = useStudentCode();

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

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-10">
      <RolePageHeader
        title="Materias y notas por corte"
        subtitle={`Código: ${codigo} · Asignaturas matriculadas, horarios y calificaciones (1P, 2P, 3P, EX, EH, DEF)`}
        backTo="/estudiante"
        backLabel="Volver a mi estado"
      />

      <EstudianteNavBar />

      <StudentCoursesSection
        courses={courses}
        emptyMessage="No tienes materias matriculadas registradas en este periodo."
      />
    </div>
  );
};

export default PerfilAcademicoEstudiantePage;
