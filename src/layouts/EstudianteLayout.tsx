import { Outlet } from 'react-router-dom';
import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '../store/authStore';
import { AppTopNav } from '../components/layout/AppTopNav';
import { estudiantePortalService } from '../features/estudiante/services/estudiantePortalService';
import { EstudianteNotificationSidebar } from '../features/estudiante/components/EstudianteNotificationSidebar';
import {
  isNotifiableTimelineEvent,
  readStudentReadNotificationIds,
  saveStudentReadNotificationIds,
} from '../features/estudiante/utils/studentNotificationsStorage';

export const EstudianteLayout = () => {
  const codigo = useAuthStore((s) => s.user?.username ?? '');
  const [notifOpen, setNotifOpen] = useState(false);
  const [readIdsList, setReadIdsList] = useState<string[]>(() =>
    readStudentReadNotificationIds(codigo),
  );

  const { data: statusData } = useQuery({
    queryKey: ['estudiante', 'estado', codigo],
    queryFn: () => estudiantePortalService.getStudentStatusData(codigo),
    enabled: Boolean(codigo),
    retry: false,
  });

  const notifiableEvents = useMemo(
    () => (statusData?.timeline ?? []).filter(isNotifiableTimelineEvent),
    [statusData?.timeline],
  );

  const readIds = useMemo(() => new Set(readIdsList), [readIdsList]);
  const unreadCount = useMemo(
    () => notifiableEvents.filter((e) => !readIds.has(e.id)).length,
    [notifiableEvents, readIds],
  );

  const handleMarkRead = (id: string) => {
    setReadIdsList((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      saveStudentReadNotificationIds(codigo, next);
      return next;
    });
  };

  const handleMarkAllRead = () => {
    const allIds = Array.from(new Set([...readIdsList, ...notifiableEvents.map((e) => e.id)]));
    setReadIdsList(allIds);
    saveStudentReadNotificationIds(codigo, allIds);
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <AppTopNav
        onOpenNotif={() => setNotifOpen(true)}
        unreadCount={unreadCount}
        showNotifications
      />
      <main className="flex-1 px-8 py-8 max-w-screen-2xl mx-auto w-full">
        <Outlet />
      </main>
      {notifOpen && (
        <EstudianteNotificationSidebar
          events={notifiableEvents}
          readIds={readIds}
          onMarkRead={handleMarkRead}
          onMarkAllRead={handleMarkAllRead}
          onClose={() => setNotifOpen(false)}
        />
      )}
    </div>
  );
};

export default EstudianteLayout;
