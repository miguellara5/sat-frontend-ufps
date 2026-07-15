import { Outlet } from 'react-router-dom';
import { BookOpen } from 'lucide-react';
import logoUFPS from '../assets/Logo-vertical.png';

export const AuthLayout = () => (
  <div
    className="relative flex-1 flex flex-col items-center justify-center px-4 py-10 overflow-hidden"
    style={{ backgroundColor: '#FDF0EF' }}
  >
    {/* Formas decorativas sutiles - solo CSS, no compiten con el contenido */}
    <div
      className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full opacity-40 blur-3xl"
      style={{ backgroundColor: '#F8D7D3' }}
      aria-hidden="true"
    />
    <div
      className="pointer-events-none absolute -bottom-32 -left-24 w-96 h-96 rounded-full opacity-30 blur-3xl"
      style={{ backgroundColor: '#F3C6C0' }}
      aria-hidden="true"
    />

    <img
      src={logoUFPS}
      alt="Universidad Francisco de Paula Santander"
      className="relative h-28 object-contain mb-6"
    />
    <h1 className="relative text-2xl font-bold text-center mb-8" style={{ color: '#C0392B' }}>
      Sistema de Alertas Tempranas<br />(SAT)
    </h1>
    <div className="relative w-full flex flex-col items-center">
      <Outlet />
    </div>

    <a
      href="/manual-usuario.pdf"
      target="_blank"
      rel="noopener noreferrer"
      className="relative mt-6 flex items-center gap-1.5 text-xs font-medium text-gray-500 hover:text-red-700 transition-colors"
    >
      <BookOpen size={14} />
      Manual de usuario
    </a>
  </div>
);

export default AuthLayout;
