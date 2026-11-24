import { NavLink, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { authService } from '../../features/auth/services/authService';
import { normalizeRol } from '../../config/roles';
import {
  LogOut, LayoutDashboard, ClipboardList,
  Users, UserCircle, ShieldAlert, Stethoscope,
  FileText, Calendar, Clock, Brain, Home, GraduationCap, MessageSquare,
} from 'lucide-react';
import logoUFPS from '../../assets/Logo-vertical.png';

type NavItem = { to: string; label: string; icon: React.ElementType };

const NAV_POR_ROL: Record<string, NavItem[]> = {
  DOCENTE: [
    { to: '/materias',    label: 'Materias',    icon: GraduationCap },
    { to: '/reportes',    label: 'Reportes',    icon: FileText      },
    { to: '/sugerencias', label: 'Sugerencias', icon: MessageSquare },
    { to: '/perfil',      label: 'Mi perfil',   icon: UserCircle    },
  ],
  // Jefe de Plan - doc: Inicio · Materias · Postulados · Reportes · Sugerencias
  JEFE_DE_PLAN: [
    { to: '/director/inicio',        label: 'Inicio',       icon: LayoutDashboard },
    { to: '/director/materias',      label: 'Materias',     icon: GraduationCap   },
    { to: '/director/postulaciones', label: 'Postulados',   icon: ClipboardList   },
    { to: '/reportes',               label: 'Reportes',     icon: FileText        },
    { to: '/sugerencias',            label: 'Sugerencias',  icon: MessageSquare   },
    { to: '/perfil',                 label: 'Mi perfil',    icon: UserCircle      },
  ],
  // Vicerrector - doc: Inicio · Postulados · Usuarios · Citas · Actividades · Sugerencias
  VICERRECTOR: [
    { to: '/facultades',            label: 'Inicio',       icon: LayoutDashboard },
    { to: '/postulados',            label: 'Postulados',   icon: ClipboardList   },
    { to: '/admin/usuarios',        label: 'Usuarios',     icon: Users           },
    { to: '/citas',                 label: 'Citas',        icon: Clock           },
    { to: '/actividades',           label: 'Actividades',  icon: Calendar        },
    { to: '/reportes',              label: 'Reportes',     icon: FileText        },
    { to: '/sugerencias',           label: 'Sugerencias',  icon: MessageSquare   },
    { to: '/perfil',                label: 'Mi perfil',    icon: UserCircle      },
  ],
  PSICOLOGO: [
    { to: '/dashboard',                      label: 'Dashboard',         icon: LayoutDashboard },
    { to: '/psicologo/citas',                label: 'Citas',             icon: Calendar        },
    { to: '/psicologo/casos',                label: 'Mis casos',         icon: Stethoscope     },
    { to: '/reportes',                       label: 'Reportes',          icon: FileText        },
    { to: '/psicologo/historia-psicologica', label: 'Hist. Psicológica', icon: Brain           },
    { to: '/psicologo/historia-familiar',    label: 'Hist. Familiar',    icon: Home            },
    { to: '/sugerencias',                    label: 'Sugerencias',       icon: MessageSquare   },
    { to: '/perfil',                         label: 'Mi perfil',         icon: UserCircle      },
  ],
  MEDICO: [
    { to: '/medico',                  label: 'Dashboard',      icon: LayoutDashboard },
    { to: '/medico/postulados',       label: 'Postulados',     icon: ClipboardList   },
    { to: '/medico/citas',            label: 'Citas',          icon: Clock           },
    { to: '/medico/casos',            label: 'Mis casos',      icon: Stethoscope     },
    { to: '/reportes',                label: 'Reportes',       icon: FileText        },
    { to: '/medico/historia-clinica', label: 'Hist. clínica',  icon: FileText        },
    { to: '/sugerencias',             label: 'Sugerencias',    icon: MessageSquare   },
    { to: '/perfil',                  label: 'Mi perfil',      icon: UserCircle      },
  ],
  ESTUDIANTE: [
    { to: '/estudiante', label: 'Mi estado', icon: ShieldAlert },
    { to: '/perfil',     label: 'Mi perfil', icon: UserCircle  },
  ],
};

const DEFAULT_NAV: NavItem[] = [
  { to: '/dashboard', label: 'Dashboard', icon: ShieldAlert },
  { to: '/perfil',    label: 'Mi perfil', icon: UserCircle  },
];

const ROL_LABEL: Record<string, string> = {
  JEFE_DE_PLAN: 'Jefe de Plan',
  PSICOLOGO:    'Psicólogo/a',
  MEDICO:       'Médico/a',
  ESTUDIANTE:   'Estudiante',
  VICERRECTOR:  'Vicerrector/a',
};

export const AppSidebar = () => {
  const user     = useAuthStore((state) => state.user);
  const navigate = useNavigate();
  const rolNorm  = normalizeRol(user?.rol);

  const handleLogout = async () => {
    await authService.logout();
    navigate('/login');
  };

  const navItems = NAV_POR_ROL[rolNorm] ?? DEFAULT_NAV;

  const initials = (user?.nombre ?? user?.username ?? '')
    .split(' ')
    .slice(0, 2)
    .map((w: string) => w[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <aside className="w-64 bg-white border-r border-gray-100 text-gray-800 flex flex-col shrink-0 shadow-sm">
      <div className="px-5 py-4 flex items-center gap-3 border-b border-gray-100">
        <img src={logoUFPS} alt="UFPS" className="h-10 object-contain" />
        <div>
          <p className="text-xs font-bold text-gray-800 leading-tight">Sistema de</p>
          <p className="text-xs font-bold leading-tight" style={{ color: '#C0392B' }}>Alertas Tempranas</p>
          <p className="text-[9px] text-gray-400 mt-0.5 font-medium tracking-wide uppercase">SAT · UFPS</p>
        </div>
      </div>

      {user && (
        <div className="px-4 py-3 border-b border-gray-100 flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0 select-none"
            style={{ backgroundColor: '#C0392B' }}
          >
            {initials || <UserCircle size={18} />}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-gray-800 truncate leading-tight">
              {user.nombre ?? user.username}
            </p>
            <p className="text-[10px] text-gray-400 truncate mt-0.5">
              {ROL_LABEL[rolNorm] ?? rolNorm}
            </p>
          </div>
        </div>
      )}

      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/dashboard' || to === '/director/inicio'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                isActive
                  ? 'text-white font-semibold shadow-sm'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`
            }
            style={({ isActive }) =>
              isActive ? { backgroundColor: '#C0392B' } : {}
            }
          >
            <Icon size={17} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="p-3 border-t border-gray-100">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-500 hover:bg-red-50 hover:text-red-600 transition-all"
        >
          <LogOut size={17} />
          Cerrar Sesión
        </button>
      </div>
    </aside>
  );
};

export default AppSidebar;
