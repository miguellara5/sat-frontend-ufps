import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  FolderOpen,
  UserCircle,
  BookOpen,
  History,
  AlertTriangle,
  Gift,
  CalendarDays,
  Users,
  FileText,
} from 'lucide-react';

interface StudentNavItem {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
}

const STUDENT_NAV_ITEMS: StudentNavItem[] = [
  { to: '/estudiante', label: 'Mi estado', icon: LayoutDashboard },
  { to: '/estudiante/expediente', label: 'Expediente', icon: FolderOpen },
  { to: '/estudiante/datos-personales', label: 'Mis datos', icon: UserCircle },
  { to: '/estudiante/perfil-academico', label: 'Materias', icon: BookOpen },
  { to: '/estudiante/permanencia', label: 'Permanencia', icon: History },
  { to: '/estudiante/riesgos', label: 'Riesgos', icon: AlertTriangle },
  { to: '/estudiante/beneficios', label: 'Beneficios', icon: Gift },
  { to: '/estudiante/actividades', label: 'Actividades', icon: CalendarDays },
  { to: '/estudiante/reuniones', label: 'Reuniones', icon: Users },
  { to: '/estudiante/bitacora', label: 'Bitácora', icon: FileText },
];

export const EstudianteNavBar = () => {
  const { pathname } = useLocation();

  return (
    <nav
      aria-label="Secciones del portal estudiantil"
      className="bg-white rounded-2xl border border-gray-100 shadow-sm p-2"
    >
      <div className="flex flex-wrap items-center gap-1.5">
        {STUDENT_NAV_ITEMS.map(({ to, label, icon: Icon }) => {
          const isActive = pathname === to;
          return (
            <Link
              key={to}
              to={to}
              aria-current={isActive ? 'page' : undefined}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                isActive
                  ? 'bg-red-50 text-red-700 border border-red-200'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-800 border border-transparent'
              }`}
              style={isActive ? { color: '#C0392B' } : undefined}
            >
              <Icon size={14} className="shrink-0" />
              <span>{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

export default EstudianteNavBar;
