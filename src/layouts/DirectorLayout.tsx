import { Outlet } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useAuthStore } from '../store/authStore';
import { AppTopNav } from '../components/layout/AppTopNav';
import { NotificationSidebar } from '../components/layout/NotificationSidebar';
import { useUnreadCount } from '../store/postulacionesStore';

export const DirectorLayout = () => {
  const refreshActivity = useAuthStore((s) => s.refreshActivity);
  const [notifOpen, setNotifOpen] = useState(false);
  const unreadCount = useUnreadCount('DIRECTOR');

  useEffect(() => {
    const events = ['click', 'keydown', 'mousemove'] as const;
    events.forEach((e) => window.addEventListener(e, refreshActivity));
    return () => events.forEach((e) => window.removeEventListener(e, refreshActivity));
  }, [refreshActivity]);

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <AppTopNav onOpenNotif={() => setNotifOpen(true)} unreadCount={unreadCount} />
      <main className="flex-1 px-8 py-8 max-w-screen-2xl mx-auto w-full">
        <Outlet />
      </main>
      {notifOpen && <NotificationSidebar onClose={() => setNotifOpen(false)} />}
    </div>
  );
};

export default DirectorLayout;
