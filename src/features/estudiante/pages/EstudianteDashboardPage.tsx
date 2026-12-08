import { useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { HeartHandshake, X } from 'lucide-react';
import { RolePageHeader } from '../../../components/layout/RolePageHeader';
import { Button } from '../../../components/ui/Button';
import { LoadingState } from '../../../components/feedback/LoadingState';
import { ErrorState } from '../../../components/feedback/ErrorState';
import { EmptyState } from '../../../components/feedback/EmptyState';
import { useAuthStore } from '../../../store/authStore';
import { useStudentCode } from '../hooks/useStudentCode';
import { estudiantePortalService } from '../services/estudiantePortalService';
import { extractApiErrorMessage } from '../utils/estudianteUtils';
import { AutopostulacionEstudianteForm } from '../components/AutopostulacionEstudianteForm';
import { PostulacionStepper } from '../components/PostulacionStepper';
import { StudentRiskSection } from '../components/StudentRiskSection';
import { StudentHistoryAndBinnacleSection } from '../components/StudentHistoryAndBinnacleSection';

export const EstudianteDashboardPage = () => {
  const user = useAuthStore((s) => s.user);
  const codigo = useStudentCode();
  const queryClient = useQueryClient();

  const [showHelpForm, setShowHelpForm] = useState(false);

  const {
    data: statusData,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['estudiante', 'estado', codigo],
    queryFn: () => estudiantePortalService.getStudentStatusData(codigo),
    enabled: Boolean(codigo),
    retry: false,
  });

  const timelineItems = useMemo(() => statusData?.timeline ?? [], [statusData?.timeline]);
  const binnacleItems = useMemo(() => statusData?.binnacle ?? [], [statusData?.binnacle]);
  const applicationsList = useMemo(
    () => statusData?.applications ?? [],
    [statusData?.applications],
  );

  if (!codigo) {
    return (
      <div className="space-y-6 max-w-5xl mx-auto pb-10">
        <RolePageHeader
          title="Mi estado"
          subtitle="Resumen de tu situación académica, factores de riesgo y seguimiento"
        />
        <EmptyState message="No se encontró un código de estudiante en la sesión actual." />
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-6 max-w-5xl mx-auto pb-10">
        <RolePageHeader
          title={`Hola, ${user?.nombre ?? 'Estudiante'}`}
          subtitle={`Código: ${codigo} · Mi estado y seguimiento personal`}
        />
        <LoadingState message="Cargando tu estado académico e histórico..." />
      </div>
    );
  }

  if (isError || !statusData) {
    return (
      <div className="space-y-6 max-w-5xl mx-auto pb-10">
        <RolePageHeader
          title={`Hola, ${user?.nombre ?? 'Estudiante'}`}
          subtitle={`Código: ${codigo} · Mi estado y seguimiento personal`}
        />
        <ErrorState
          message={extractApiErrorMessage(error, 'No se pudo cargar tu estado actual.')}
          onRetry={() => void refetch()}
        />
      </div>
    );
  }

  const { riskOverview, academicSummary } = statusData;

  const handleSelfPostulationSuccess = () => {
    void queryClient.invalidateQueries({ queryKey: ['estudiante', 'estado', codigo] });
    void queryClient.invalidateQueries({ queryKey: ['estudiante', 'meetings', codigo] });
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-10">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <RolePageHeader
          title={`Hola, ${user?.nombre ?? 'Estudiante'}`}
          subtitle={`Código: ${codigo}${academicSummary.nombrePrograma ? ` · ${academicSummary.nombrePrograma}` : ''}`}
        />
        <div className="shrink-0">
          <Button
            type="button"
            variant="danger"
            size="md"
            onClick={() => setShowHelpForm((prev) => !prev)}
            leftIcon={showHelpForm ? <X size={16} /> : <HeartHandshake size={16} />}
          >
            {showHelpForm ? 'Cerrar solicitud' : 'Solicitar ayuda'}
          </Button>
        </div>
      </div>

      {showHelpForm && (
        <section data-testid="self-postulation-panel">
          <AutopostulacionEstudianteForm
            studentCode={codigo}
            studentName={user?.nombre ?? codigo}
            programCode={riskOverview.programaCodigo}
            studentEmail={user?.email}
            onSuccess={handleSelfPostulationSuccess}
            onCancel={() => setShowHelpForm(false)}
          />
        </section>
      )}

      <StudentRiskSection
        riskOverview={riskOverview}
        academicSummary={academicSummary}
        linkBenefitsToPortal
      />

      {applicationsList.length > 0 && <PostulacionStepper applications={applicationsList} />}

      <StudentHistoryAndBinnacleSection
        timelineItems={timelineItems}
        binnacleItems={binnacleItems}
        emptyHistoricMessage="Aún no hay eventos registrados en tu histórico de seguimiento y riesgo."
        emptyBinnacleMessage="No tienes registros en la bitácora."
      />
    </div>
  );
};

export default EstudianteDashboardPage;
