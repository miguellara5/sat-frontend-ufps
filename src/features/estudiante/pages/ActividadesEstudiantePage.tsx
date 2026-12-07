import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { CalendarDays, Clock, MapPin, ShieldAlert, History, ChevronDown, ChevronUp, User } from 'lucide-react';
import { RolePageHeader } from '../../../components/layout/RolePageHeader';
import { Card } from '../../../components/ui/Card';
import { Badge, type BadgeColor } from '../../../components/ui/Badge';
import { LoadingState } from '../../../components/feedback/LoadingState';
import { ErrorState } from '../../../components/feedback/ErrorState';
import { EmptyState } from '../../../components/feedback/EmptyState';
import { useAuthStore } from '../../../store/authStore';
import { estudiantePortalService } from '../services/estudiantePortalService';
import type { AttendanceStatus, StudentActivityItem } from '../types/estudianteTypes';
import { extractApiErrorMessage } from '../utils/estudianteUtils';
import { EstudianteNavBar } from '../components/EstudianteNavBar';

const ATTENDANCE_META: Record<AttendanceStatus, { label: string; color: BadgeColor }> = {
  ASISTIO: { label: 'Asistió', color: 'green' },
  PENDIENTE: { label: 'Pendiente', color: 'amber' },
  NO_ASISTIO: { label: 'No asistió', color: 'red' },
};

export const ActividadesEstudiantePage = () => {
  const user = useAuthStore((s) => s.user);
  const codigo = user?.username ?? '';
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const {
    data: result,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['estudiante', 'activities', codigo],
    queryFn: () => estudiantePortalService.getActivities(codigo || undefined),
    retry: false,
  });

  const activities = result?.data ?? [];

  if (isLoading) {
    return (
      <div className="space-y-6 max-w-5xl mx-auto pb-10">
        <RolePageHeader
          title="Mis actividades de bienestar"
          subtitle="Talleres, jornadas y espacios de acompañamiento próximos e históricos"
          backTo="/estudiante"
          backLabel="Volver a mi estado"
        />
        <EstudianteNavBar />
        <LoadingState message="Cargando actividades programadas..." />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="space-y-6 max-w-5xl mx-auto pb-10">
        <RolePageHeader
          title="Mis actividades de bienestar"
          subtitle="Talleres, jornadas y espacios de acompañamiento próximos e históricos"
          backTo="/estudiante"
          backLabel="Volver a mi estado"
        />
        <EstudianteNavBar />
        <ErrorState
          message={extractApiErrorMessage(error, 'No se pudieron cargar las actividades.')}
          onRetry={() => void refetch()}
        />
      </div>
    );
  }

  const upcoming = activities.filter((a) => a.proxima);
  const past = activities.filter((a) => !a.proxima);

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-10">
      <RolePageHeader
        title="Mis actividades de bienestar"
        subtitle="Consulta tus talleres y actividades próximas e históricas con estado real de asistencia"
        backTo="/estudiante"
        backLabel="Volver a mi estado"
      />

      <EstudianteNavBar />

      {activities.length === 0 ? (
        <EmptyState message="No tienes actividades de acompañamiento registradas." />
      ) : (
        <>
          <section data-testid="activities-upcoming">
            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3 flex items-center gap-2">
              <CalendarDays size={15} />
              Próximas actividades ({upcoming.length})
            </h2>
            {upcoming.length === 0 ? (
              <Card className="p-5 border border-gray-100 shadow-sm">
                <p className="text-sm text-gray-400">No tienes actividades próximas programadas.</p>
              </Card>
            ) : (
              <div className="space-y-3">
                {upcoming.map((item) => (
                  <ActivityRow
                    key={item.id}
                    activity={item}
                    expanded={expandedId === item.id}
                    onToggle={() => setExpandedId((prev) => (prev === item.id ? null : item.id))}
                  />
                ))}
              </div>
            )}
          </section>

          <section data-testid="activities-history">
            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3 flex items-center gap-2">
              <History size={15} />
              Actividades históricas ({past.length})
            </h2>
            {past.length === 0 ? (
              <Card className="p-5 border border-gray-100 shadow-sm">
                <p className="text-sm text-gray-400">
                  Aún no hay registro histórico de actividades anteriores.
                </p>
              </Card>
            ) : (
              <div className="space-y-3">
                {past.map((item) => (
                  <ActivityRow
                    key={item.id}
                    activity={item}
                    expanded={expandedId === item.id}
                    onToggle={() => setExpandedId((prev) => (prev === item.id ? null : item.id))}
                  />
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
};

const ActivityRow = ({
  activity,
  expanded,
  onToggle,
}: {
  activity: StudentActivityItem;
  expanded: boolean;
  onToggle: () => void;
}) => {
  const attendance = ATTENDANCE_META[activity.asistencia] ?? {
    label: 'Pendiente',
    color: 'amber' as BadgeColor,
  };
  return (
    <Card className="p-5 border border-gray-100 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <p className="text-sm font-bold text-gray-800">{activity.nombre}</p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500">
            <span className="inline-flex items-center gap-1">
              <CalendarDays size={12} className="text-gray-400" />
              {activity.fecha}
            </span>
            {activity.hora && (
              <span className="inline-flex items-center gap-1">
                <Clock size={12} className="text-gray-400" />
                {activity.hora}
              </span>
            )}
            {activity.lugar && (
              <span className="inline-flex items-center gap-1">
                <MapPin size={12} className="text-gray-400" />
                {activity.lugar}
              </span>
            )}
            <span className="inline-flex items-center gap-1">
              <ShieldAlert size={12} className="text-gray-400" />
              Riesgo: {activity.riesgo}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Badge color={attendance.color}>{attendance.label}</Badge>
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={expanded}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-gray-500 hover:bg-gray-100 hover:text-gray-800 transition-colors"
          >
            <span>{expanded ? 'Ocultar' : 'Detalle'}</span>
            {expanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
          </button>
        </div>
      </div>

      {expanded && (
        <div
          data-testid={`activity-detail-${activity.id}`}
          className="mt-4 pt-3 border-t border-gray-100 space-y-2 text-xs text-gray-600"
        >
          <p className="leading-relaxed">
            {activity.descripcion || 'Actividad programada por Bienestar Universitario.'}
          </p>
          {activity.creador && (
            <p className="inline-flex items-center gap-1.5 text-gray-500">
              <User size={12} className="text-gray-400" />
              Organiza: <strong className="text-gray-700">{activity.creador}</strong>
            </p>
          )}
        </div>
      )}
    </Card>
  );
};

export default ActividadesEstudiantePage;
