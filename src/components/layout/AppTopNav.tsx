import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Bell, Menu, UserCircle, X } from 'lucide-react';
import { ProfileDropdown } from './ProfileDropdown';
import { useAuthStore } from '../../store/authStore';
import { normalizeRol } from '../../config/roles';
import { NAV_POR_ROL } from '../../config/navByRole';
import logoUFPS from '../../assets/Logo-vertical.png';

const HOME_POR_ROL: Record<string, string> = {
  DOCENTE:      '/materias',
  JEFE_DE_PLAN: '/director/inicio',
  PSICOLOGO:    '/dashboard',
  MEDICO:       '/medico',
  VICERRECTOR:  '/facultades',
  ESTUDIANTE:   '/estudiante',
};

interface AppTopNavProps {
  onOpenNotif?: () => void;
  unreadCount?: number;
  showNotifications?: boolean;
}

export const AppTopNav = ({
  onOpenNotif,
  unreadCount = 0,
  showNotifications = true,
}: AppTopNavProps) => {
  const { pathname } = useLocation();
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const rolNorm = normalizeRol(useAuthStore((s) => s.user?.rol));
  const user = useAuthStore((s) => s.user);

  const navItems = NAV_POR_ROL[rolNorm] ?? [];
  const homeHref = HOME_POR_ROL[rolNorm] ?? '/materias';

  const initials = (user?.nombre ?? user?.username ?? '')
    .split(' ')
    .slice(0, 2)
    .map((w: string) => w[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <header className="bg-white border-b border-gray-100 px-3 sm:px-6 flex items-center justify-between shrink-0 h-14 relative shadow-none w-full max-w-full">
      <div className="flex items-center gap-3 md:gap-6 h-full min-w-0">
        <Link to={homeHref} data-tour="home-logo" className="flex items-center gap-2.5 shrink-0">
          <img src={logoUFPS} alt="UFPS" className="h-8 object-contain" />
          <span className="text-sm font-bold hidden sm:block" style={{ color: '#C0392B' }}>SAT</span>
        </Link>

        {navItems.length > 0 && (
          <span className="hidden md:inline text-gray-200 text-xl font-thin select-none">|</span>
        )}

        <nav className="hidden md:flex items-center h-full min-w-0">
          {navItems.map(({ to, label, exact, matchPaths }) => {
            const isActive = matchPaths
              ? matchPaths.some((p) => pathname === p || pathname.startsWith(p + '/'))
              : exact
                ? pathname === to
                : pathname === to || pathname.startsWith(to + '/');
            return (
              <Link
                key={to}
                to={to}
                data-tour={`nav-${to}`}
                aria-current={isActive ? 'page' : undefined}
                className={`flex items-center h-full px-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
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

      <div className="flex items-center gap-1 shrink-0">
        {navItems.length > 0 && (
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        )}

        {showNotifications && onOpenNotif && (
          <button
            data-tour="notifications"
            onClick={onOpenNotif}
            className="relative p-2 rounded-full text-gray-500 hover:bg-gray-100 transition-colors"
            aria-label="Notificaciones"
          >
            <Bell size={20} />
            {unreadCount > 0 && (
              <span
                className="absolute top-1 right-1 w-4 h-4 text-white text-[10px] font-bold rounded-full flex items-center justify-center"
                style={{ backgroundColor: '#C0392B' }}
              >
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>
        )}

        <div className="relative">
          <button
            data-tour="profile-menu"
            onClick={() => setProfileOpen(!profileOpen)}
            className="flex items-center gap-2 p-1.5 rounded-xl text-gray-500 hover:bg-gray-100 transition-colors"
            aria-label="Perfil"
          >
            {initials ? (
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold select-none"
                style={{ backgroundColor: '#C0392B' }}
              >
                {initials}
              </div>
            ) : (
              <UserCircle size={26} />
            )}
            {user?.nombre && (
              <span className="text-xs font-semibold text-gray-700 hidden md:block max-w-[120px] truncate">
                {user.nombre.split(' ')[0]}
              </span>
            )}
          </button>
          {profileOpen && <ProfileDropdown onClose={() => setProfileOpen(false)} />}
        </div>
      </div>

      {mobileMenuOpen && navItems.length > 0 && (
        <nav
          aria-label="Navegación móvil"
          className="md:hidden absolute left-0 right-0 top-14 bg-white border-b border-gray-200 shadow-lg z-40 px-4 py-2 flex flex-col gap-1"
        >
          {navItems.map(({ to, label, exact, matchPaths }) => {
            const isActive = matchPaths
              ? matchPaths.some((p) => pathname === p || pathname.startsWith(p + '/'))
              : exact
                ? pathname === to
                : pathname === to || pathname.startsWith(to + '/');
            return (
              <Link
                key={to}
                to={to}
                onClick={() => setMobileMenuOpen(false)}
                aria-current={isActive ? 'page' : undefined}
                className={`px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-red-50 text-red-700 font-semibold'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
                style={isActive ? { color: '#C0392B' } : undefined}
              >
                {label}
              </Link>
            );
          })}
        </nav>
      )}
    </header>
  );
};

export default AppTopNav;
