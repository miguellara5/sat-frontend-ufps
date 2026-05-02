import { NavLink, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import {
  LogOut, LayoutDashboard, ClipboardList,
  Users, UserCircle, ShieldAlert, Stethoscope,
} from 'lucide-react';
import logoUFPS from '../../assets/Logo-vertical.png';

type NavItem = { to: string; label: string; icon: React.ElementType };

const NAV_POR_ROL: Record<string, NavItem[]> = {
  ADMIN: [
    { to: '/dashboard',     label: 'Dashboard',   icon: LayoutDashboard },
    { to: '/postulados',    label: 'Postulados',   icon: ClipboardList   },
    { to: '/admin/usuarios',label: 'Usuarios',     icon: Users           },
    { to: '/perfil',        label: 'Mi perfil',    icon: UserCircle      },
  ],
  VICERRECTOR: [
    { to: '/dashboard',  label: 'Dashboard',   icon: LayoutDashboard },
    { to: '/postulados', label: 'Postulados',   icon: ClipboardList   },
    { to: '/perfil',     label: 'Mi perfil',    icon: UserCircle      },
  ],
  PSICOLOGO: [
    { to: '/dashboard',     label: 'Dashboard',  icon: LayoutDashboard },
    { to: '/psicologo/casos', label: 'Mis casos',  icon: Stethoscope     },
    { to: '/perfil',        label: 'Mi perfil',  icon: UserCircle      },
  ],
  MEDICO: [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/perfil',    label: 'Mi perfil',  icon: UserCircle      },
  ],
  COORDINADOR: [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/postulados',label: 'Postulados', icon: ClipboardList   },
    { to: '/perfil',    label: 'Mi perfil',  icon: UserCircle      },
  ],
};

const DEFAULT_NAV: NavItem[] = [
  { to: '/dashboard', label: 'Dashboard', icon: ShieldAlert  },
  { to: '/perfil',    label: 'Mi perfil',  icon: UserCircle   },
];

export const AppSidebar = () => {
  const logout   = useAuthStore((state) => state.logout);
  const user     = useAuthStore((state) => state.user);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = NAV_POR_ROL[user?.rol ?? ''] ?? DEFAULT_NAV;

  return (
    <aside className="w-64 bg-slate-800 text-white flex flex-col shrink-0">
      {/* Logo */}
      <div className="p-5 flex items-center gap-3 border-b border-slate-700">
        <img src={logoUFPS} alt="UFPS" className="h-10 object-contain" />
        <span className="text-xs font-bold leading-tight text-slate-200">
          Sistema de<br />Alertas Tempranas
        </span>
      </div>

      {/* Info del usuario */}
      {user && (
        <div className="px-4 py-3 border-b border-slate-700/60">
          <p className="text-xs text-slate-400 truncate">{user.nombre ?? user.username}</p>
          <span className="inline-block mt-0.5 text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-600/30 text-red-300">
            {user.rol}
          </span>
        </div>
      )}

      {/* Navegación */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                isActive
                  ? 'bg-red-600 text-white font-semibold'
                  : 'text-slate-300 hover:bg-slate-700 hover:text-white'
              }`
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Cerrar sesión */}
      <div className="p-4 border-t border-slate-700">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-slate-700 text-red-400 text-sm transition-colors"
        >
          <LogOut size={18} />
          Cerrar Sesión
        </button>
      </div>
    </aside>
  );
};

export default AppSidebar;
