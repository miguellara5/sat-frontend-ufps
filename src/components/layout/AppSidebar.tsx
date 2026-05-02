import { NavLink, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import {
  LogOut, LayoutDashboard, ClipboardList, Building2,
  Users, Activity, UserCircle,
} from 'lucide-react';
import logoUFPS from '../../assets/Logo-vertical.png';

const NAV_ITEMS = [
  { to: '/dashboard',   label: 'Dashboard',   icon: LayoutDashboard },
  { to: '/postulados',  label: 'Postulados',   icon: ClipboardList },
  { to: '/facultades',  label: 'Facultades',   icon: Building2 },
  { to: '/usuarios',    label: 'Usuarios',     icon: Users },
  { to: '/actividades', label: 'Actividades',  icon: Activity },
  { to: '/perfil',      label: 'Mi perfil',    icon: UserCircle },
];

export const AppSidebar = () => {
  const logout   = useAuthStore((state) => state.logout);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className="w-64 bg-slate-800 text-white flex flex-col shrink-0">
      {/* Logo */}
      <div className="p-5 flex items-center gap-3 border-b border-slate-700">
        <img src={logoUFPS} alt="UFPS" className="h-10 object-contain" />
        <span className="text-xs font-bold leading-tight text-slate-200">
          Sistema de<br />Alertas Tempranas
        </span>
      </div>

      {/* Navegación */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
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
