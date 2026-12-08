import { useQuery } from '@tanstack/react-query';
import { RolePageHeader } from '../../../components/layout/RolePageHeader';
import { LoadingState } from '../../../components/feedback/LoadingState';
import { ErrorState } from '../../../components/feedback/ErrorState';
import { EmptyState } from '../../../components/feedback/EmptyState';
import { useStudentCode } from '../hooks/useStudentCode';
import { estudiantePortalService } from '../services/estudiantePortalService';
import { extractApiErrorMessage } from '../utils/estudianteUtils';
import { EstudianteNavBar } from '../components/EstudianteNavBar';
import { StudentPermanenciaSection } from '../components/StudentPermanenciaSection';

export const PermanenciaPage = () => {
  const codigo = useStudentCode();

  const {
    data: result,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['estudiante', 'academic-record', codigo],
    queryFn: () => estudiantePortalService.getAcademicRecord(codigo),
    enabled: Boolean(codigo),
    retry: false,
  });

  const record = result?.data;

  if (!codigo) {
    return (
      <div className="space-y-6 max-w-5xl mx-auto pb-10">
        <RolePageHeader
          title="Permanencia académica"
          subtitle="Resumen de tu trayectoria y periodos cursados"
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
          title="Permanencia académica"
          subtitle={`Código: ${codigo} · Historial académico por periodo`}
          backTo="/estudiante"
          backLabel="Volver a mi estado"
        />
        <EstudianteNavBar />
        <LoadingState message="Cargando registro de permanencia académica..." />
      </div>
    );
  }

  if (isError || !record) {
    return (
      <div className="space-y-6 max-w-5xl mx-auto pb-10">
        <RolePageHeader
          title="Permanencia académica"
          subtitle={`Código: ${codigo} · Historial académico por periodo`}
          backTo="/estudiante"
          backLabel="Volver a mi estado"
        />
        <EstudianteNavBar />
        <ErrorState
          message={extractApiErrorMessage(error, 'No se pudo cargar tu registro de permanencia.')}
          onRetry={() => void refetch()}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-10">
      <RolePageHeader
        title="Permanencia académica"
        subtitle={`Código: ${record.codigo} · Trayectoria universitaria, promedio y estado por periodo`}
        backTo="/estudiante"
        backLabel="Volver a mi estado"
      />

      <EstudianteNavBar />

      <StudentPermanenciaSection
        record={record}
        emptyPeriodsMessage="Aún no hay periodos académicos registrados en tu historial."
      />
    </div>
  );
};

export default PermanenciaPage;
