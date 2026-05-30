import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Bell, UserCircle } from 'lucide-react';
import { ProfileDropdown } from './ProfileDropdown';
import { useAuthStore } from '../../store/authStore';
import { normalizeRol } from '../../config/roles';
import logoUFPS from '../../assets/Logo-vertical.png';

interface NavItem {
  to: string;
  label: string;
}

const NAV_POR_ROL: Record<string, NavItem[]> = {
  DOCENTE: [
    { to: '/materias',    label: 'Materias'    },
    { to: '/sugerencias', label: 'Sugerencias' },
  ],
  // Jefe de Plan - doc: Inicio · Materias · Postulados · Reportes · Sugerencias
  JEFE_DE_PLAN: [
    { to: '/director/inicio',        label: 'Inicio'      },
    { to: '/director/materias',      label: 'Materias'    },
    { to: '/director/postulaciones', label: 'Postulados'  },
    { to: '/director/reportes',      label: 'Reportes'    },
    { to: '/sugerencias',            label: 'Sugerencias' },
  ],
  PSICOLOGO: [
    { to: '/dashboard',       label: 'Dashboard'   },
    { to: '/psicologo/citas', label: 'Citas'       },
    { to: '/psicologo/casos', label: 'Mis casos'   },
    { to: '/sugerencias',     label: 'Sugerencias' },
  ],
  MEDICO: [
    { to: '/medico',                  label: 'Dashboard'        },
    { to: '/medico/postulados',       label: 'Postulados'       },
    { to: '/citas',                   label: 'Citas'            },
    { to: '/medico/casos',            label: 'Mis casos'        },
    { to: '/medico/historia-clinica', label: 'Historia clínica' },
    { to: '/sugerencias',             label: 'Sugerencias'      },
  ],
  // Vicerrector - Dashboard · Facultades · Postulados · Usuarios · Citas · Actividades · Sugerencias
  VICERRECTOR: [
    { to: '/vicerrector/dashboard', label: 'Dashboard'   },
    { to: '/facultades',            label: 'Facultades'  },
    { to: '/postulados',            label: 'Postulados'  },
    { to: '/admin/usuarios',        label: 'Usuarios'    },
    { to: '/citas',                 label: 'Citas'       },
    { to: '/actividades',           label: 'Actividades' },
    { to: '/sugerencias',           label: 'Sugerencias' },
  ],
  ESTUDIANTE: [
    { to: '/estudiante',                    label: 'Mi estado'       },
    { to: '/estudiante/historia-clinica',   label: 'Hist. Médica'    },
    { to: '/estudiante/historia-psicologica', label: 'Hist. Psicológica' },
    { to: '/estudiante/historia-familiar',  label: 'Hist. Familiar'  },
  ],
};

const HOME_POR_ROL: Record<string, string> = {
  DOCENTE:      '/materias',
  JEFE_DE_PLAN: '/director/inicio',
  PSICOLOGO:    '/dashboard',
  MEDICO:       '/medico',
  VICERRECTOR:  '/vicerrector/dashboard',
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
    <header className="bg-white border-b border-gray-100 px-6 flex items-center justify-between shrink-0 h-14 relative shadow-none">
      <div className="flex items-center gap-6 h-full">
        <Link to={homeHref} className="flex items-center gap-2.5 shrink-0">
          <img src={logoUFPS} alt="UFPS" className="h-8 object-contain" />
          <span className="text-sm font-bold hidden sm:block" style={{ color: '#C0392B' }}>SAT</span>
        </Link>

        {navItems.length > 0 && (
          <span className="text-gray-200 text-xl font-thin select-none">|</span>
        )}

        <nav className="flex items-center h-full">
          {navItems.map(({ to, label }) => {
            const isActive = pathname === to || pathname.startsWith(to + '/');
            return (
              <Link
                key={to}
                to={to}
                className={`flex items-center h-full px-3 text-sm font-medium border-b-2 transition-colors ${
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

      <div className="flex items-center gap-1">
        {showNotifications && onOpenNotif && (
          <button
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
    </header>
  );
};

export default AppTopNav;
