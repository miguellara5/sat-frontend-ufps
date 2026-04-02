import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Bell, UserCircle } from 'lucide-react';
import { ProfileDropdown } from './ProfileDropdown';

interface NavItem {
  to: string;
  label: string;
}

const docenteNav: NavItem[] = [
  { to: '/materias', label: 'Materias' },
];

interface AppTopNavProps {
  onOpenNotif: () => void;
  unreadCount?: number;
}

export const AppTopNav = ({ onOpenNotif, unreadCount = 0 }: AppTopNavProps) => {
  const { pathname } = useLocation();
  const [profileOpen, setProfileOpen] = useState(false);

  return (
    <header className="bg-white border-b border-gray-100 px-8 py-0 flex items-center justify-between shrink-0 h-14 relative">
      {/* Left: Brand + nav links */}
      <div className="flex items-center gap-8">
        <Link
          to="/materias"
          className="text-lg font-bold tracking-tight"
          style={{ color: '#C0392B' }}
        >
          SAT UFPS
        </Link>

        <nav className="flex items-center gap-1">
          {docenteNav.map(({ to, label }) => {
            const isActive = pathname.startsWith(to);
            return (
              <Link
                key={to}
                to={to}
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

      {/* Right: notifications + profile */}
      <div className="flex items-center gap-2">
        {/* Notification bell */}
        <button
          onClick={onOpenNotif}
          className="relative p-2 rounded-full text-gray-500 hover:bg-gray-100 transition-colors"
          aria-label="Notificaciones"
        >
          <Bell size={22} />
          {unreadCount > 0 && (
            <span
              className="absolute top-1 right-1 w-4 h-4 text-white text-[10px] font-bold rounded-full flex items-center justify-center"
              style={{ backgroundColor: '#C0392B' }}
            >
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>

        {/* Profile */}
        <div className="relative">
          <button
            onClick={() => setProfileOpen(!profileOpen)}
            className="p-1.5 rounded-full text-gray-500 hover:bg-gray-100 transition-colors"
            aria-label="Perfil"
          >
            <UserCircle size={26} />
          </button>
          {profileOpen && <ProfileDropdown onClose={() => setProfileOpen(false)} />}
        </div>
      </div>
    </header>
  );
};

export default AppTopNav;
