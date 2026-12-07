import { useQuery } from '@tanstack/react-query';
import { Users, Calendar, Clock, MapPin, History, UserCheck, Stethoscope, FileText } from 'lucide-react';
import { RolePageHeader } from '../../../components/layout/RolePageHeader';
import { Card } from '../../../components/ui/Card';
import { Badge, type BadgeColor } from '../../../components/ui/Badge';
import { LoadingState } from '../../../components/feedback/LoadingState';
import { ErrorState } from '../../../components/feedback/ErrorState';
import { EmptyState } from '../../../components/feedback/EmptyState';
import { useAuthStore } from '../../../store/authStore';
import { estudiantePortalService } from '../services/estudiantePortalService';
import type { AttendanceStatus, StudentMeetingItem } from '../types/estudianteTypes';
import { extractApiErrorMessage } from '../utils/estudianteUtils';
import { EstudianteNavBar } from '../components/EstudianteNavBar';

const ATTENDANCE_META: Record<AttendanceStatus, { label: string; color: BadgeColor }> = {
  ASISTIO: { label: 'Atendido', color: 'green' },
  PENDIENTE: { label: 'Cita agendada', color: 'amber' },
  NO_ASISTIO: { label: 'No asistió', color: 'red' },
};

export const ReunionesEstudiantePage = () => {
  const user = useAuthStore((s) => s.user);
  const codigo = user?.username ?? '';

  const {
    data: result,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['estudiante', 'meetings', codigo],
    queryFn: () => estudiantePortalService.getMeetings(codigo),
    enabled: Boolean(codigo),
    retry: false,
  });

  const meetings = result?.data ?? [];

  if (!codigo) {
    return (
      <div className="space-y-6 max-w-5xl mx-auto pb-10">
        <RolePageHeader
          title="Mis reuniones de acompañamiento"
          subtitle="Consulta de citas programadas e historial de atención"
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
          title="Mis reuniones de acompañamiento"
          subtitle={`Código: ${codigo} · Citas próximas e históricas`}
          backTo="/estudiante"
          backLabel="Volver a mi estado"
        />
        <EstudianteNavBar />
        <LoadingState message="Cargando tus reuniones de acompañamiento..." />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="space-y-6 max-w-5xl mx-auto pb-10">
        <RolePageHeader
          title="Mis reuniones de acompañamiento"
          subtitle={`Código: ${codigo} · Citas próximas e históricas`}
          backTo="/estudiante"
          backLabel="Volver a mi estado"
        />
        <EstudianteNavBar />
        <ErrorState
          message={extractApiErrorMessage(error, 'No se pudieron cargar tus reuniones.')}
          onRetry={() => void refetch()}
        />
      </div>
    );
  }

  const upcoming = meetings.filter((m) => m.proxima);
  const past = meetings.filter((m) => !m.proxima);

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-10">
      <RolePageHeader
        title="Mis reuniones de acompañamiento"
        subtitle={`Código: ${codigo} · Postulaciones con cita agendada o atendida en Bienestar Universitario`}
        backTo="/estudiante"
        backLabel="Volver a mi estado"
      />

      <EstudianteNavBar />

      {meetings.length === 0 ? (
        <EmptyState message="No tienes reuniones o citas registradas actualmente." />
      ) : (
        <>
          <section data-testid="meetings-upcoming">
            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3 flex items-center gap-2">
              <Users size={15} />
              Próximas reuniones ({upcoming.length})
            </h2>
            {upcoming.length === 0 ? (
              <Card className="p-5 border border-gray-100 shadow-sm">
                <p className="text-sm text-gray-400">No tienes reuniones próximas programadas.</p>
              </Card>
            ) : (
              <div className="space-y-3">
                {upcoming.map((item) => (
                  <MeetingCard key={item.id} meeting={item} />
                ))}
              </div>
            )}
          </section>

          <section data-testid="meetings-history">
            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3 flex items-center gap-2">
              <History size={15} />
              Reuniones atendidas ({past.length})
            </h2>
            {past.length === 0 ? (
              <Card className="p-5 border border-gray-100 shadow-sm">
                <p className="text-sm text-gray-400">
                  Aún no hay registro histórico de reuniones anteriores.
                </p>
              </Card>
            ) : (
              <div className="space-y-3">
                {past.map((item) => (
                  <MeetingCard key={item.id} meeting={item} />
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
};

const MeetingCard = ({ meeting }: { meeting: StudentMeetingItem }) => {
  const attendance = ATTENDANCE_META[meeting.asistencia] ?? {
    label: meeting.estado ?? meeting.asistencia,
    color: 'gray' as BadgeColor,
  };
  const statusLabel = meeting.estado ?? attendance.label;

  return (
    <Card className="p-5 border border-gray-100 shadow-sm space-y-2.5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <UserCheck size={15} className="text-red-500 shrink-0" />
            <p className="text-sm font-bold text-gray-800">{meeting.profesional}</p>
            {meeting.servicio && (
              <Badge color="blue">
                <Stethoscope size={11} className="mr-1" />
                {meeting.servicio}
              </Badge>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500">
            <span className="inline-flex items-center gap-1">
              <Calendar size={12} className="text-gray-400" />
              {meeting.fecha}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock size={12} className="text-gray-400" />
              {meeting.hora}
            </span>
            <span className="inline-flex items-center gap-1">
              <MapPin size={12} className="text-gray-400" />
              {meeting.lugar}
            </span>
          </div>
        </div>
        <div className="shrink-0">
          <Badge color={attendance.color}>{statusLabel}</Badge>
        </div>
      </div>

      {meeting.observaciones && (
        <div className="pt-2.5 border-t border-gray-100 text-xs text-gray-600 flex items-start gap-2">
          <FileText size={13} className="text-gray-400 mt-0.5 shrink-0" />
          <p className="leading-relaxed">{meeting.observaciones}</p>
        </div>
      )}
    </Card>
  );
};

export default ReunionesEstudiantePage;
