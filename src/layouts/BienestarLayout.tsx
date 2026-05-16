import { Outlet } from 'react-router-dom';
import { useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import { AppTopNav } from '../components/layout/AppTopNav';

export const BienestarLayout = () => {
  const refreshActivity = useAuthStore((state) => state.refreshActivity);

  useEffect(() => {
    const events = ['click', 'keydown', 'mousemove'] as const;
    events.forEach((e) => window.addEventListener(e, refreshActivity));
    return () => events.forEach((e) => window.removeEventListener(e, refreshActivity));
  }, [refreshActivity]);

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <AppTopNav showNotifications={false} />
      <main className="flex-1 px-8 py-8 max-w-screen-2xl mx-auto w-full">
        <Outlet />
      </main>
    </div>
  );
};

export default BienestarLayout;
