import { useQuery, useQueryClient } from '@tanstack/react-query';
import { RolePageHeader } from '../../../components/layout/RolePageHeader';
import { EmptyState } from '../../../components/feedback/EmptyState';
import { useAuthStore } from '../../../store/authStore';
import { useStudentCode } from '../hooks/useStudentCode';
import { estudiantePortalService } from '../services/estudiantePortalService';
import { EstudianteNavBar } from '../components/EstudianteNavBar';
import { SolicitarAyudaForm } from '../components/SolicitarAyudaForm';

export const SolicitarCitaPage = () => {
  const user = useAuthStore((s) => s.user);
  const codigo = useStudentCode();
  const queryClient = useQueryClient();

  const { data: riskOverview } = useQuery({
    queryKey: ['estudiante', 'risk-overview', codigo],
    queryFn: () => estudiantePortalService.getRiskOverview(codigo),
    enabled: Boolean(codigo),
    retry: false,
  });

  if (!codigo) {
    return (
      <div className="space-y-6 max-w-4xl mx-auto pb-10">
        <RolePageHeader
          title="Solicitar cita"
          subtitle="Solicita acompañamiento con Psicología o Medicina de Bienestar Universitario"
          backTo="/estudiante"
          backLabel="Volver a mi estado"
        />
        <EstudianteNavBar />
        <EmptyState message="No se encontró un código de estudiante en la sesión actual." />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-10">
      <RolePageHeader
        title="Solicitar cita"
        subtitle={`Código: ${codigo} · Crea una solicitud de acompañamiento en Bienestar Universitario`}
        backTo="/estudiante"
        backLabel="Volver a mi estado"
      />

      <EstudianteNavBar />

      <SolicitarAyudaForm
        studentCode={codigo}
        studentName={user?.nombre ?? codigo}
        programCode={riskOverview?.data.programaCodigo}
        studentEmail={user?.email}
        title="Nueva solicitud de cita"
        onSuccess={() => {
          void queryClient.invalidateQueries({ queryKey: ['estudiante', 'estado', codigo] });
          void queryClient.invalidateQueries({ queryKey: ['estudiante', 'meetings', codigo] });
        }}
      />
    </div>
  );
};

export default SolicitarCitaPage;
