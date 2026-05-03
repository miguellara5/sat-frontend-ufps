import { Outlet, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import { AppSidebar } from '../components/layout/AppSidebar';
import logoUFPS from '../assets/Logo-vertical.png';

// Mapa de rutas a títulos de página
const PAGE_TITLES: Record<string, string> = {
  '/dashboard':          'Dashboard',
  '/postulados':         'Postulados',
  '/admin/usuarios':     'Gestión de Usuarios',
  '/psicologo/casos':    'Mis Casos',
  '/perfil':             'Mi Perfil',
};

function getPageTitle(pathname: string): string {
  // Coincidencia exacta primero
  if (PAGE_TITLES[pathname]) return PAGE_TITLES[pathname];
  // Coincidencia por prefijo
  for (const [path, title] of Object.entries(PAGE_TITLES)) {
    if (pathname.startsWith(path) && path !== '/') return title;
  }
  return 'SAT UFPS';
}

const ROL_LABEL: Record<string, string> = {
  ADMIN:       'Administrador',
  VICERRECTOR: 'Vicerrector Académico',
  PSICOLOGO:   'Psicólogo/a',
  MEDICO:      'Médico/a',
  COORDINADOR: 'Coordinador/a',
};

const ROL_COLOR: Record<string, string> = {
  ADMIN:       'bg-red-100 text-red-700',
  VICERRECTOR: 'bg-indigo-100 text-indigo-700',
  PSICOLOGO:   'bg-teal-100 text-teal-700',
  MEDICO:      'bg-green-100 text-green-700',
  COORDINADOR: 'bg-slate-100 text-slate-700',
};

export const AdminLayout = () => {
  const refreshActivity = useAuthStore((state) => state.refreshActivity);
  const user = useAuthStore((state) => state.user);
  const { pathname } = useLocation();

  useEffect(() => {
    const events = ['click', 'keydown', 'mousemove'] as const;
    events.forEach((e) => window.addEventListener(e, refreshActivity));
    return () => events.forEach((e) => window.removeEventListener(e, refreshActivity));
  }, [refreshActivity]);

  const pageTitle = getPageTitle(pathname);
  const rolLabel = ROL_LABEL[user?.rol ?? ''] ?? user?.rol ?? '';
  const rolColor = ROL_COLOR[user?.rol ?? ''] ?? 'bg-gray-100 text-gray-600';

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <AppSidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-white border-b border-gray-100 px-6 h-14 flex items-center justify-between shrink-0 shadow-none">
          <div className="flex items-center gap-3">
            <img src={logoUFPS} alt="UFPS" className="h-7 object-contain opacity-70" />
            <span className="text-gray-300 text-lg font-thin select-none">/</span>
            <h2 className="text-sm font-bold text-gray-700">{pageTitle}</h2>
          </div>
          {user && (
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <p className="text-xs font-semibold text-gray-700 leading-tight">
                  {user.nombre ?? user.username}
                </p>
                <p className="text-[10px] text-gray-400">{user.email ?? user.username}</p>
              </div>
              <span className={`hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${rolColor}`}>
                {rolLabel}
              </span>
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold select-none shrink-0"
                style={{ backgroundColor: '#C0392B' }}
              >
                {(user.nombre ?? user.username)
                  .split(' ')
                  .slice(0, 2)
                  .map((w: string) => w[0]?.toUpperCase() ?? '')
                  .join('')}
              </div>
            </div>
          )}
        </header>

        {/* Contenido */}
        <main className="flex-1 overflow-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
