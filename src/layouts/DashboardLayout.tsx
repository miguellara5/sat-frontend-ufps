import { Outlet } from 'react-router-dom';
import { useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import { AppSidebar } from '../components/layout/AppSidebar';

export const DashboardLayout = () => {
  const refreshActivity = useAuthStore((state) => state.refreshActivity);
  const user = useAuthStore((state) => state.user);

  useEffect(() => {
    const events = ['click', 'keydown', 'mousemove'] as const;
    events.forEach((e) => window.addEventListener(e, refreshActivity));
    return () => events.forEach((e) => window.removeEventListener(e, refreshActivity));
  }, [refreshActivity]);

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden">
      <AppSidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white shadow-sm px-6 py-4 flex items-center justify-between shrink-0">
          <h2 className="text-lg font-semibold text-gray-800">Panel de Control</h2>
          {user && (
            <span className="text-sm text-gray-500">
              {user.nombre ?? user.username}
            </span>
          )}
        </header>
        <main className="flex-1 overflow-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
