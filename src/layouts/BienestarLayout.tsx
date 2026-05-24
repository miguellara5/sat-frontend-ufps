import { Outlet } from 'react-router-dom';
import { AppTopNav } from '../components/layout/AppTopNav';

export const BienestarLayout = () => (
  <div className="min-h-screen flex flex-col bg-gray-50">
    <AppTopNav showNotifications={false} />
    <main className="flex-1 px-8 py-8 max-w-screen-2xl mx-auto w-full">
      <Outlet />
    </main>
  </div>
);

export default BienestarLayout;
