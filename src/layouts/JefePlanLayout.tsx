import { Outlet } from 'react-router-dom';
import { useState } from 'react';
import { AppTopNav } from '../components/layout/AppTopNav';
import { NotificationSidebar } from '../components/layout/NotificationSidebar';
import { useUnreadCount } from '../store/postulacionesStore';

export const JefePlanLayout = () => {
  const [notifOpen, setNotifOpen] = useState(false);
  const unreadCount = useUnreadCount('JEFE_DE_PLAN');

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

export default JefePlanLayout;
