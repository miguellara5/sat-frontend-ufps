import { Outlet } from 'react-router-dom';
import logoUFPS from '../assets/Logo-vertical.png';

export const AuthLayout = () => (
  <div className="flex-1 flex flex-col items-center justify-center px-4 py-10" style={{ backgroundColor: '#FDF0EF' }}>
    <img
      src={logoUFPS}
      alt="Universidad Francisco de Paula Santander"
      className="h-28 object-contain mb-6"
    />
    <h1 className="text-2xl font-bold text-center mb-8" style={{ color: '#C0392B' }}>
      Sistema de Alertas Tempranas<br />(SAT)
    </h1>
    <Outlet />
  </div>
);

export default AuthLayout;
