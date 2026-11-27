import { useQuery } from '@tanstack/react-query';
import { FileText, Clock, Calendar } from 'lucide-react';
import { RolePageHeader } from '../../../components/layout/RolePageHeader';
import { Card } from '../../../components/ui/Card';
import { Badge, type BadgeColor } from '../../../components/ui/Badge';
import { LoadingState } from '../../../components/feedback/LoadingState';
import { ErrorState } from '../../../components/feedback/ErrorState';
import { EmptyState } from '../../../components/feedback/EmptyState';
import { useAuthStore } from '../../../store/authStore';
import { estudiantePortalService } from '../services/estudiantePortalService';
import { extractApiErrorMessage } from '../utils/estudianteUtils';
import { EstudianteNavBar } from '../components/EstudianteNavBar';

const ROLE_META: Record<string, { label: string; color: BadgeColor }> = {
  DOCENTE: { label: 'Docente', color: 'amber' },
  PSICOLOGO: { label: 'Psicólogo', color: 'purple' },
  JEFE_DE_PLAN: { label: 'Jefe de Plan', color: 'blue' },
  MEDICO: { label: 'Médico', color: 'green' },
  VICERRECTOR: { label: 'Vicerrector', color: 'blue' },
  ESTUDIANTE: { label: 'Estudiante', color: 'gray' },
};

export const BitacoraEstudiantePage = () => {
  const user = useAuthStore((s) => s.user);
  const codigo = user?.username ?? '';

  const {
    data: result,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['estudiante', 'binnacle', codigo],
    queryFn: () => estudiantePortalService.getBinnacle(codigo),
    enabled: Boolean(codigo),
    retry: false,
  });

  const entries = result?.data ?? [];

  if (!codigo) {
    return (
      <div className="space-y-6 max-w-4xl mx-auto pb-10">
        <RolePageHeader
          title="Mi bitácora de seguimiento"
          subtitle="Historial cronológico de anotaciones de acompañamiento"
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
      <div className="space-y-6 max-w-4xl mx-auto pb-10">
        <RolePageHeader
          title="Mi bitácora de seguimiento"
          subtitle={`Código: ${codigo} · Registro cronológico de seguimiento`}
          backTo="/estudiante"
          backLabel="Volver a mi estado"
        />
        <EstudianteNavBar />
        <LoadingState message="Cargando registros de bitácora..." />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="space-y-6 max-w-4xl mx-auto pb-10">
        <RolePageHeader
          title="Mi bitácora de seguimiento"
          subtitle={`Código: ${codigo} · Registro cronológico de seguimiento`}
          backTo="/estudiante"
          backLabel="Volver a mi estado"
        />
        <EstudianteNavBar />
        <ErrorState
          message={extractApiErrorMessage(error, 'No se pudo cargar tu bitácora de seguimiento.')}
          onRetry={() => void refetch()}
        />
      </div>
    );
  }

  const orderedEntries = [...entries].sort((a, b) => b.fechaIso.localeCompare(a.fechaIso));

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-10">
      <RolePageHeader
        title="Mi bitácora de seguimiento"
        subtitle={`Código: ${codigo} · Anotaciones ordenadas de la más reciente a la más antigua`}
        backTo="/estudiante"
        backLabel="Volver a mi estado"
      />

      <EstudianteNavBar />

      <section>
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3 flex items-center gap-2">
          <FileText size={15} />
          Registros de acompañamiento ({orderedEntries.length})
        </h2>

        {orderedEntries.length === 0 ? (
          <EmptyState message="Aún no tienes anotaciones registradas en tu bitácora." />
        ) : (
          <Card className="p-6 border border-gray-100 shadow-sm">
            <ol className="space-y-4">
              {orderedEntries.map((item) => {
                const roleInfo = ROLE_META[item.rol.toUpperCase()] ?? {
                  label: item.rol,
                  color: 'gray' as BadgeColor,
                };
                return (
                  <li
                    key={item.id}
                    data-testid="binnacle-entry"
                    className="border-l-2 border-red-200 pl-4 py-1"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                      <Badge color={roleInfo.color}>{roleInfo.label}</Badge>
                      <div className="flex items-center gap-3 text-xs text-gray-400">
                        <span className="inline-flex items-center gap-1">
                          <Calendar size={12} />
                          {item.fecha}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock size={12} />
                          {item.hora}
                        </span>
                      </div>
                    </div>
                    <p className="text-sm text-gray-700 leading-relaxed">{item.descripcion}</p>
                  </li>
                );
              })}
            </ol>
          </Card>
        )}
      </section>
    </div>
  );
};

export default BitacoraEstudiantePage;
