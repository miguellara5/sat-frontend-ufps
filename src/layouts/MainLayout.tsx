import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { useEffect } from 'react';
import type { UserRole } from '../store/authStore';

interface NavItem {
  to: string;
  icon: string;
  label: string;
  roles?: UserRole[];
}

const NAV_ITEMS: NavItem[] = [
  // Todos los roles con sesión activa
  { to: '/dashboard', icon: 'dashboard', label: 'Dashboard' },

  // Bienestar + Admin + Docente (ver estudiantes)
  {
    to: '/estudiantes',
    icon: 'school',
    label: 'Estudiantes',
    roles: ['ADMIN', 'VICERRECTOR', 'PSICOLOGO', 'MEDICO', 'TUTOR', 'COORDINADOR', 'DOCENTE'],
  },

  // Alertas globales AC012 – Bienestar + Admin
  {
    to: '/alertas',
    icon: 'warning',
    label: 'Alertas AC012',
    roles: ['ADMIN', 'VICERRECTOR', 'PSICOLOGO', 'MEDICO', 'TUTOR', 'COORDINADOR'],
  },

  // Bitácora de seguimiento – Bienestar + Docente
  {
    to: '/seguimiento',
    icon: 'history_edu',
    label: 'Seguimiento',
    roles: ['ADMIN', 'VICERRECTOR', 'PSICOLOGO', 'MEDICO', 'TUTOR', 'COORDINADOR', 'DOCENTE'],
  },

  // Docente: sus materias
  {
    to: '/docente/materias',
    icon: 'menu_book',
    label: 'Mis Materias',
    roles: ['DOCENTE'],
  },

  // Director / Coordinador
  {
    to: '/director',
    icon: 'home',
    label: 'Inicio Plan',
    roles: ['ADMIN', 'VICERRECTOR', 'COORDINADOR'],
  },
  {
    to: '/director/materias',
    icon: 'menu_book',
    label: 'Plan de Estudios',
    roles: ['ADMIN', 'VICERRECTOR', 'COORDINADOR'],
  },
  {
    to: '/director/postulaciones',
    icon: 'assignment',
    label: 'Postulaciones',
    roles: ['ADMIN', 'VICERRECTOR', 'COORDINADOR'],
  },
  {
    to: '/director/reportes',
    icon: 'assessment',
    label: 'Reportes',
    roles: ['ADMIN', 'VICERRECTOR', 'COORDINADOR'],
  },

  // Estudiante
  {
    to: '/mis-alertas',
    icon: 'notification_important',
    label: 'Mis Alertas',
    roles: ['ESTUDIANTE'],
  },
  {
    to: '/mis-cursos',
    icon: 'school',
    label: 'Mis Cursos',
    roles: ['ESTUDIANTE'],
  },

  // Perfil – todos
  { to: '/perfil', icon: 'manage_accounts', label: 'Mi Perfil' },
];

export const MainLayout = () => {
  const user            = useAuthStore((state) => state.user);
  const logout          = useAuthStore((state) => state.logout);
  const refreshActivity = useAuthStore((state) => state.refreshActivity);
  const navigate        = useNavigate();

  useEffect(() => {
    const handleActivity = () => refreshActivity();
    window.addEventListener('click', handleActivity);
    window.addEventListener('keydown', handleActivity);
    return () => {
      window.removeEventListener('click', handleActivity);
      window.removeEventListener('keydown', handleActivity);
    };
  }, [refreshActivity]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const visibleNav = NAV_ITEMS.filter((item) => {
    if (!item.roles) return true;
    return item.roles.some((r) => user?.roles?.includes(r));
  });

  return (
    <div className="flex h-screen bg-surface font-body">
      {/* Sidebar */}
      <aside className="w-64 min-h-screen bg-surface-container-lowest flex flex-col shadow-ambient">
        {/* Logo */}
        <div className="px-6 py-8 border-b border-surface-container">
          <div className="flex items-center gap-3 mb-1">
            <div className="p-2 rounded-xl gradient-primary">
              <span className="material-symbols-outlined text-white text-xl">warning</span>
            </div>
            <div>
              <h1 className="font-headline font-extrabold text-base text-primary leading-tight">SAT</h1>
              <p className="font-body text-xs text-on-surface-variant">Alertas Tempranas</p>
            </div>
          </div>
          <p className="font-body text-xs text-on-surface-variant mt-2">UFPS</p>
        </div>

        {/* Navegación */}
        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          {visibleNav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl font-body text-sm transition-colors ${
                  isActive
                    ? 'bg-surface-container text-primary font-semibold'
                    : 'text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface'
                }`
              }
            >
              <span className="material-symbols-outlined text-xl">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Usuario + Logout */}
        <div className="px-4 py-6 border-t border-surface-container">
          <div className="flex items-center gap-3 mb-4 px-2">
            <div className="w-9 h-9 rounded-full bg-surface-container-highest flex items-center justify-center">
              <span className="material-symbols-outlined text-on-surface-variant text-lg">person</span>
            </div>
            <div className="min-w-0">
              <p className="font-body text-sm font-semibold text-on-surface truncate">{user?.nombre ?? user?.username ?? user?.sub}</p>
              <p className="font-body text-xs text-on-surface-variant truncate">
                {user?.roles?.join(', ')}
              </p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl font-body text-sm text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors"
          >
            <span className="material-symbols-outlined text-xl">logout</span>
            Cerrar sesión
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto bg-surface">
        <div className="p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default MainLayout;
