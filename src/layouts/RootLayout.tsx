import { Outlet } from 'react-router-dom';
import { AppFooter } from '../components/layout/AppFooter';

export const RootLayout = () => (
  <div className="min-h-screen flex flex-col">
    <div className="flex-1 flex flex-col">
      <Outlet />
    </div>
    <AppFooter />
  </div>
);

export default RootLayout;
