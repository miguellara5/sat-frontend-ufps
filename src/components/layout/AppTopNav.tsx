import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Bell, UserCircle } from 'lucide-react';
import { ProfileDropdown } from './ProfileDropdown';
import { useAuthStore } from '../../store/authStore';

interface NavItem {
  to: string;
  label: string;
}

const NAV_POR_ROL: Record<string, NavItem[]> = {
  DOCENTE:     [{ to: '/materias',             label: 'Materias' }],
  DIRECTOR:    [
    { to: '/director/inicio',         label: 'Inicio' },
    { to: '/director/materias',       label: 'Materias' },
    { to: '/director/postulaciones',  label: 'Postulados' },
    { to: '/director/reportes',       label: 'Reportes' },
  ],
  ADMIN:       [],
  PSICOLOGO:   [],
  COORDINADOR: [],
  VICERRECTOR: [],
};

const HOME_POR_ROL: Record<string, string> = {
  DOCENTE:     '/materias',
  DIRECTOR:    '/director/inicio',
  ADMIN:       '/dashboard',
  PSICOLOGO:   '/dashboard',
  MEDICO:      '/dashboard',
  COORDINADOR: '/dashboard',
  VICERRECTOR: '/dashboard',
};

interface AppTopNavProps {
  onOpenNotif: () => void;
  unreadCount?: number;
}

export const AppTopNav = ({ onOpenNotif, unreadCount = 0 }: AppTopNavProps) => {
  const { pathname } = useLocation();
  const [profileOpen, setProfileOpen] = useState(false);
  const rol = useAuthStore((s) => s.user?.rol ?? 'DOCENTE');

  const navItems = NAV_POR_ROL[rol] ?? NAV_POR_ROL.DOCENTE;
  const homeHref = HOME_POR_ROL[rol] ?? '/materias';

  return (
    <header className="bg-white border-b border-gray-100 px-8 py-0 flex items-center justify-between shrink-0 h-14 relative">
      <div className="flex items-center gap-8">
        <Link to={homeHref} className="text-lg font-bold tracking-tight" style={{ color: '#C0392B' }}>
          SAT UFPS
        </Link>

        <nav className="flex items-center gap-1">
          {navItems.map(({ to, label }) => {
            const isActive = pathname.startsWith(to);
            return (
              <Link key={to} to={to}
                className={`px-1 py-4 text-sm font-medium border-b-2 transition-colors ${
                  isActive
                    ? 'border-red-600 text-red-600'
                    : 'border-transparent text-gray-500 hover:text-gray-800 hover:border-gray-300'
                }`}
                style={isActive ? { borderColor: '#C0392B', color: '#C0392B' } : {}}
              >
                {label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="flex items-center gap-2">
        <button onClick={onOpenNotif}
          className="relative p-2 rounded-full text-gray-500 hover:bg-gray-100 transition-colors"
          aria-label="Notificaciones">
          <Bell size={22} />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 w-4 h-4 text-white text-[10px] font-bold rounded-full flex items-center justify-center"
              style={{ backgroundColor: '#C0392B' }}>
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>

        <div className="relative">
          <button onClick={() => setProfileOpen(!profileOpen)}
            className="p-1.5 rounded-full text-gray-500 hover:bg-gray-100 transition-colors"
            aria-label="Perfil">
            <UserCircle size={26} />
          </button>
          {profileOpen && <ProfileDropdown onClose={() => setProfileOpen(false)} />}
        </div>
      </div>
    </header>
  );
};

export default AppTopNav;
