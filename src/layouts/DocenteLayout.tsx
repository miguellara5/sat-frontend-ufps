import { Outlet } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useAuthStore } from '../store/authStore';
import { AppTopNav } from '../components/layout/AppTopNav';
import { NotificationSidebar } from '../components/layout/NotificationSidebar';

const UNREAD_COUNT = 2;

export const DocenteLayout = () => {
  const refreshActivity = useAuthStore((state) => state.refreshActivity);
  const [notifOpen, setNotifOpen] = useState(false);

  useEffect(() => {
    const events = ['click', 'keydown', 'mousemove'] as const;
    events.forEach((e) => window.addEventListener(e, refreshActivity));
    return () => events.forEach((e) => window.removeEventListener(e, refreshActivity));
  }, [refreshActivity]);

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: '#FDF0EF' }}>
      <AppTopNav
        onOpenNotif={() => setNotifOpen(true)}
        unreadCount={UNREAD_COUNT}
      />

      <main className="flex-1 px-8 py-8">
        <Outlet />
      </main>

      {notifOpen && <NotificationSidebar onClose={() => setNotifOpen(false)} />}
    </div>
  );
};

export default DocenteLayout;
